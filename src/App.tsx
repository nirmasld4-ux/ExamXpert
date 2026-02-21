import React, { useState, useEffect } from "react";
import Layout from "./components/Layout";
import ExamCard from "./components/ExamCard";
import NewsCard from "./components/NewsCard";
import MockTestInterface from "./components/MockTestInterface";
import ResultScreen from "./components/ResultScreen";
import { api } from "./services/api";
import { Exam, CurrentAffairs, UserAttempt, UserStats, Question } from "./types";
import { motion, AnimatePresence } from "motion/react";
import { Search, Filter, TrendingUp, Award, Zap, Calendar } from "lucide-react";

const USER_ID = "user_123"; // Mock user ID

export default function App() {
  const [activeTab, setActiveTab] = useState("home");
  const [exams, setExams] = useState<Exam[]>([]);
  const [news, setNews] = useState<CurrentAffairs[]>([]);
  const [stats, setStats] = useState<UserStats | null>(null);
  const [recentAttempts, setRecentAttempts] = useState<UserAttempt[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [activeExam, setActiveExam] = useState<(Exam & { questions: Question[] }) | null>(null);
  const [lastResult, setLastResult] = useState<(UserAttempt & { answers: Record<number, string> }) | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [examData, newsData, userData] = await Promise.all([
        api.getExams(),
        api.getCurrentAffairs(),
        api.getUserStats(USER_ID)
      ]);
      setExams(examData);
      setNews(newsData);
      setStats(userData.stats);
      setRecentAttempts(userData.recentAttempts);
    } catch (error) {
      console.error("Failed to load data", error);
    } finally {
      setLoading(false);
    }
  };

  const startExam = async (exam: Exam) => {
    const details = await api.getExamDetails(exam.id);
    setActiveExam(details);
  };

  const handleFinishTest = async (results: any) => {
    const response = await api.submitAttempt({
      user_id: USER_ID,
      ...results
    });
    setLastResult({ ...results, id: response.id, user_id: USER_ID, attempt_date: new Date().toISOString() });
    setActiveExam(null);
    loadData(); // Refresh stats
  };

  if (activeExam) {
    return (
      <MockTestInterface 
        exam={activeExam} 
        onFinish={handleFinishTest} 
        onExit={() => setActiveExam(null)} 
      />
    );
  }

  if (lastResult && activeExam === null) {
    // Find the exam object for the result screen
    const exam = exams.find(e => e.id === lastResult.exam_id);
    // In a real app, we'd fetch full details including questions if needed for review
    // For now, we'll mock the questions part if not found
    if (exam) {
      return (
        <ResultScreen 
          exam={{ ...exam, questions: [] }} // Simplified for result display
          result={lastResult} 
          onClose={() => setLastResult(null)}
          onRetry={() => {
            setLastResult(null);
            startExam(exam);
          }}
        />
      );
    }
  }

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab}>
      <AnimatePresence mode="wait">
        {activeTab === "home" && (
          <motion.div
            key="home"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-8"
          >
            {/* Hero / Stats Section */}
            <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-2 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-3xl p-8 text-white shadow-xl flex flex-col justify-between">
                <div>
                  <h2 className="text-3xl font-bold mb-2">Welcome back, Aspirant!</h2>
                  <p className="text-blue-100 opacity-80 mb-6">Your consistency is key to success. You've completed {stats?.total_attempts || 0} mock tests so far.</p>
                </div>
                <div className="flex gap-4">
                  <div className="bg-white/20 backdrop-blur-md px-4 py-3 rounded-2xl flex items-center gap-3">
                    <Zap className="text-yellow-400" size={24} />
                    <div>
                      <div className="text-xs opacity-70">Current Streak</div>
                      <div className="font-bold">5 Days</div>
                    </div>
                  </div>
                  <div className="bg-white/20 backdrop-blur-md px-4 py-3 rounded-2xl flex items-center gap-3">
                    <Award className="text-emerald-400" size={24} />
                    <div>
                      <div className="text-xs opacity-70">All India Rank</div>
                      <div className="font-bold">#1,240</div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 flex flex-col justify-between">
                <h3 className="font-bold text-slate-800 flex items-center gap-2 mb-4">
                  <TrendingUp className="text-blue-600" size={20} />
                  Performance
                </h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-slate-500">Avg. Score</span>
                    <span className="font-bold text-slate-800">{stats?.avg_score?.toFixed(1) || 0}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-slate-500">Accuracy</span>
                    <span className="font-bold text-emerald-600">78%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-slate-500">Tests Taken</span>
                    <span className="font-bold text-slate-800">{stats?.total_attempts || 0}</span>
                  </div>
                </div>
                <button 
                  onClick={() => setActiveTab("analysis")}
                  className="mt-6 w-full py-3 rounded-xl bg-blue-50 text-blue-700 font-bold text-sm hover:bg-blue-100 transition-colors"
                >
                  View Full Report
                </button>
              </div>
            </section>

            {/* Featured Mock Tests */}
            <section>
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-slate-800">Recommended Mock Tests</h3>
                <button onClick={() => setActiveTab("mocks")} className="text-blue-600 font-bold text-sm hover:underline">View All</button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {exams.slice(0, 3).map(exam => (
                  <ExamCard key={exam.id} exam={exam} onStart={startExam} />
                ))}
              </div>
            </section>

            {/* Daily Current Affairs */}
            <section>
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-slate-800">Daily Current Affairs</h3>
                <button onClick={() => setActiveTab("ca")} className="text-blue-600 font-bold text-sm hover:underline">Read More</button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {news.slice(0, 2).map(item => (
                  <NewsCard key={item.id} news={item} />
                ))}
              </div>
            </section>
          </motion.div>
        )}

        {activeTab === "mocks" && (
          <motion.div
            key="mocks"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <h2 className="text-2xl font-bold text-slate-800">Mock Test Series</h2>
              <div className="flex gap-2">
                <div className="relative flex-1 md:w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <input 
                    type="text" 
                    placeholder="Search exams..." 
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                  />
                </div>
                <button className="p-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50">
                  <Filter size={20} />
                </button>
              </div>
            </div>

            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
              {['All', 'SSC', 'Banking', 'Railways', 'UPSC', 'State PSC'].map(cat => (
                <button key={cat} className="px-5 py-2 rounded-full bg-white border border-slate-200 text-sm font-medium text-slate-600 hover:border-blue-500 hover:text-blue-600 whitespace-nowrap transition-all">
                  {cat}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {exams.map(exam => (
                <ExamCard key={exam.id} exam={exam} onStart={startExam} />
              ))}
            </div>
          </motion.div>
        )}

        {activeTab === "ca" && (
          <motion.div
            key="ca"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-slate-800">Current Affairs Hub</h2>
              <div className="flex items-center gap-2 text-sm font-bold text-blue-600 bg-blue-50 px-4 py-2 rounded-xl">
                <Calendar size={18} />
                {new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-6">
                {news.map(item => (
                  <NewsCard key={item.id} news={item} />
                ))}
              </div>
              <div className="space-y-6">
                <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
                  <h4 className="font-bold text-slate-800 mb-4">Monthly Compilations</h4>
                  <div className="space-y-3">
                    {['May 2024', 'April 2024', 'March 2024'].map(month => (
                      <button key={month} className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 transition-colors group">
                        <span className="text-sm font-medium text-slate-600">{month} PDF</span>
                        <Zap size={16} className="text-slate-300 group-hover:text-blue-600" />
                      </button>
                    ))}
                  </div>
                </div>
                <div className="bg-blue-600 rounded-3xl p-6 text-white shadow-lg shadow-blue-600/20">
                  <h4 className="font-bold mb-2">Daily Quiz</h4>
                  <p className="text-sm text-blue-100 mb-4 opacity-80">Test your knowledge on today's current affairs.</p>
                  <button className="w-full py-3 rounded-xl bg-white text-blue-600 font-bold text-sm hover:bg-blue-50 transition-colors">
                    Start Quiz
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === "analysis" && (
          <motion.div
            key="analysis"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-8"
          >
            <h2 className="text-2xl font-bold text-slate-800">Performance Analytics</h2>
            
            <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
              <h3 className="text-lg font-bold text-slate-800 mb-6">Recent Test History</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-slate-100">
                      <th className="pb-4 font-bold text-slate-400 text-xs uppercase tracking-wider">Exam Name</th>
                      <th className="pb-4 font-bold text-slate-400 text-xs uppercase tracking-wider">Date</th>
                      <th className="pb-4 font-bold text-slate-400 text-xs uppercase tracking-wider">Score</th>
                      <th className="pb-4 font-bold text-slate-400 text-xs uppercase tracking-wider">Accuracy</th>
                      <th className="pb-4 font-bold text-slate-400 text-xs uppercase tracking-wider">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {recentAttempts.map(attempt => (
                      <tr key={attempt.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="py-4 font-bold text-slate-700">{attempt.exam_title}</td>
                        <td className="py-4 text-sm text-slate-500">
                          {new Date(attempt.attempt_date).toLocaleDateString()}
                        </td>
                        <td className="py-4 font-bold text-blue-600">{attempt.score.toFixed(1)}</td>
                        <td className="py-4">
                          <span className="px-2 py-1 rounded-lg bg-emerald-50 text-emerald-600 text-xs font-bold">
                            {Math.round((attempt.correct_answers / (attempt.correct_answers + attempt.wrong_answers)) * 100)}%
                          </span>
                        </td>
                        <td className="py-4">
                          <button className="text-blue-600 hover:underline text-sm font-bold">Review</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Layout>
  );
}
