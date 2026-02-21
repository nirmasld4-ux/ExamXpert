import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("examprep.db");

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS exams (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    duration_minutes INTEGER NOT NULL,
    total_marks INTEGER NOT NULL,
    negative_marking REAL DEFAULT 0.25,
    type TEXT CHECK(type IN ('mock', 'previous_year')) DEFAULT 'mock'
  );

  CREATE TABLE IF NOT EXISTS questions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    exam_id INTEGER,
    subject TEXT NOT NULL,
    question_text TEXT NOT NULL,
    option_a TEXT NOT NULL,
    option_b TEXT NOT NULL,
    option_c TEXT NOT NULL,
    option_d TEXT NOT NULL,
    correct_option TEXT NOT NULL,
    explanation TEXT,
    difficulty TEXT DEFAULT 'medium',
    FOREIGN KEY(exam_id) REFERENCES exams(id)
  );

  CREATE TABLE IF NOT EXISTS current_affairs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    date TEXT NOT NULL,
    category TEXT DEFAULT 'General',
    is_quiz INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS user_attempts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT NOT NULL,
    exam_id INTEGER,
    score REAL,
    total_questions INTEGER,
    correct_answers INTEGER,
    wrong_answers INTEGER,
    time_taken_seconds INTEGER,
    attempt_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(exam_id) REFERENCES exams(id)
  );

  CREATE TABLE IF NOT EXISTS bookmarks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT NOT NULL,
    item_type TEXT NOT NULL, -- 'question', 'news'
    item_id INTEGER NOT NULL
  );
`);

// Seed Data if empty
const examCount = db.prepare("SELECT COUNT(*) as count FROM exams").get() as { count: number };
if (examCount.count === 0) {
  const insertExam = db.prepare("INSERT INTO exams (title, category, duration_minutes, total_marks, type) VALUES (?, ?, ?, ?, ?)");
  const exam1 = insertExam.run("SSC CGL 2024 Tier 1 Mock", "SSC", 60, 200, "mock");
  const exam2 = insertExam.run("IBPS PO Prelims 2024", "Banking", 60, 100, "mock");
  const exam3 = insertExam.run("RRB NTPC Previous Year 2021", "Railways", 90, 100, "previous_year");

  const insertQuestion = db.prepare("INSERT INTO questions (exam_id, subject, question_text, option_a, option_b, option_c, option_d, correct_option, explanation) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)");
  
  // Sample questions for SSC
  insertQuestion.run(exam1.lastInsertRowid, "Quantitative Aptitude", "If x + 1/x = 5, then x^2 + 1/x^2 is:", "23", "25", "27", "21", "A", "x^2 + 1/x^2 = (x + 1/x)^2 - 2 = 5^2 - 2 = 23");
  insertQuestion.run(exam1.lastInsertRowid, "Reasoning", "Find the missing number: 2, 6, 12, 20, ?", "30", "28", "32", "24", "A", "The pattern is n^2 + n: 1^2+1, 2^2+2, 3^2+3, 4^2+4, 5^2+5=30");
  insertQuestion.run(exam1.lastInsertRowid, "English", "Select the synonym of 'ABANDON'", "Keep", "Forsake", "Support", "Adopt", "B", "Abandon means to leave or desert; Forsake is a synonym.");
  insertQuestion.run(exam1.lastInsertRowid, "General Awareness", "Who was the first woman Prime Minister of India?", "Pratibha Patil", "Sarojini Naidu", "Indira Gandhi", "Sushma Swaraj", "C", "Indira Gandhi served as the first female PM of India.");

  // Sample Current Affairs
  const insertCA = db.prepare("INSERT INTO current_affairs (title, content, date, category) VALUES (?, ?, ?, ?)");
  insertCA.run("India's GDP Growth Forecast", "The IMF has raised India's GDP growth forecast for FY25 to 7%. This is due to strong domestic demand and investment.", "2024-05-20", "Economy");
  insertCA.run("New Space Mission Announced", "ISRO announced a new mission to explore Venus by 2028. The mission aims to study the atmosphere and surface of the planet.", "2024-05-19", "Science & Tech");
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get("/api/exams", (req, res) => {
    const type = req.query.type || 'mock';
    const exams = db.prepare("SELECT * FROM exams WHERE type = ?").all(type);
    res.json(exams);
  });

  app.get("/api/exams/:id", (req, res) => {
    const exam = db.prepare("SELECT * FROM exams WHERE id = ?").get(req.params.id);
    const questions = db.prepare("SELECT * FROM questions WHERE exam_id = ?").all(req.params.id);
    res.json({ ...exam, questions });
  });

  app.get("/api/current-affairs", (req, res) => {
    const news = db.prepare("SELECT * FROM current_affairs ORDER BY date DESC").all();
    res.json(news);
  });

  app.post("/api/attempts", (req, res) => {
    const { user_id, exam_id, score, total_questions, correct_answers, wrong_answers, time_taken_seconds } = req.body;
    const info = db.prepare(`
      INSERT INTO user_attempts (user_id, exam_id, score, total_questions, correct_answers, wrong_answers, time_taken_seconds)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(user_id, exam_id, score, total_questions, correct_answers, wrong_answers, time_taken_seconds);
    res.json({ id: info.lastInsertRowid });
  });

  app.get("/api/user/:userId/stats", (req, res) => {
    const stats = db.prepare(`
      SELECT 
        COUNT(*) as total_attempts,
        AVG(score) as avg_score,
        SUM(correct_answers) as total_correct,
        SUM(wrong_answers) as total_wrong
      FROM user_attempts
      WHERE user_id = ?
    `).get(req.params.userId);
    
    const recentAttempts = db.prepare(`
      SELECT a.*, e.title as exam_title
      FROM user_attempts a
      JOIN exams e ON a.exam_id = e.id
      WHERE a.user_id = ?
      ORDER BY attempt_date DESC
      LIMIT 10
    `).all(req.params.userId);

    res.json({ stats, recentAttempts });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
