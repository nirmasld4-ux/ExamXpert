export interface Exam {
  id: number;
  title: string;
  category: string;
  duration_minutes: number;
  total_marks: number;
  negative_marking: number;
  type: 'mock' | 'previous_year';
}

export interface Question {
  id: number;
  exam_id: number;
  subject: string;
  question_text: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_option: string;
  explanation: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

export interface CurrentAffairs {
  id: number;
  title: string;
  content: string;
  date: string;
  category: string;
  is_quiz: number;
}

export interface UserAttempt {
  id: number;
  user_id: string;
  exam_id: number;
  score: number;
  total_questions: number;
  correct_answers: number;
  wrong_answers: number;
  time_taken_seconds: number;
  attempt_date: string;
  exam_title?: string;
}

export interface UserStats {
  total_attempts: number;
  avg_score: number;
  total_correct: number;
  total_wrong: number;
}
