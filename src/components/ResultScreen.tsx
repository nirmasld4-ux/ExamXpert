import { UserAttempt, Exam, Question } from "../types";
import { CheckCircle2, XCircle, Clock, Target, Trophy, ChevronRight, Home, RefreshCw } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";

interface ResultScreenProps {
  exam: Exam & { questions: Question[] };
  result: UserAttempt & { answers: Record<number, string> };
  onClose: () => void;
  onRetry: () => void;
}

export default function ResultScreen({ exam, result, onClose, onRetry }: ResultScreenProps) {
  const data = [
    { name: "Correct", value: result.correct_answers, color: "#10b981" },
    { name: "Wrong", value: result.wrong_answers, color: "#ef4444" },
    { name: "Unattempted", value: result.total_questions - (result.correct_answers + result.wrong_answers), color: "#94a3b8" },
  ];

  const accuracy = result.correct_answers + result.wrong_answers > 0 
    ? Math.round((result.correct_answers / (result.correct_answers + result.wrong_answers)) * 100)
    : 0;

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <div className="bg-blue-700 text-white pt-12 pb-24 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-white/20 rounded-full mb-6">
            <Trophy size={40} className="text-yellow-400" />
          </div>
          <h1 className="text-3xl font-bold mb-2">Test Completed!</h1>
          <p className="text-blue-100 opacity-80">{exam.title}</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 -mt-16">
        {/* Score Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-3xl p-6 shadow-xl shadow-blue-900/5 flex flex-col items-center text-center">
            <div className="text-slate-400 text-sm font-bold uppercase tracking-wider mb-2">Total Score</div>
            <div className="text-4xl font-black text-blue-700">{result.score.toFixed(2)}</div>
            <div className="text-slate-400 text-xs mt-1">out of {result.total_questions * 2}</div>
          </div>
          <div className="bg-white rounded-3xl p-6 shadow-xl shadow-blue-900/5 flex flex-col items-center text-center">
            <div className="text-slate-400 text-sm font-bold uppercase tracking-wider mb-2">Accuracy</div>
            <div className="text-4xl font-black text-emerald-600">{accuracy}%</div>
            <div className="text-slate-400 text-xs mt-1">Correct / Attempted</div>
          </div>
          <div className="bg-white rounded-3xl p-6 shadow-xl shadow-blue-900/5 flex flex-col items-center text-center">
            <div className="text-slate-400 text-sm font-bold uppercase tracking-wider mb-2">Time Taken</div>
            <div className="text-4xl font-black text-slate-700">
              {Math.floor(result.time_taken_seconds / 60)}m {result.time_taken_seconds % 60}s
            </div>
            <div className="text-slate-400 text-xs mt-1">Total Duration</div>
          </div>
        </div>

        {/* Detailed Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
            <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
              <Target className="text-blue-600" size={24} />
              Performance Breakdown
            </h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {data.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-3 gap-4 mt-4">
              {data.map(item => (
                <div key={item.name} className="flex flex-col items-center">
                  <div className="text-2xl font-bold" style={{ color: item.color }}>{item.value}</div>
                  <div className="text-xs text-slate-400 font-medium">{item.name}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
            <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
              <CheckCircle2 className="text-emerald-600" size={24} />
              Sectional Analysis
            </h3>
            <div className="space-y-6">
              {/* This would be dynamic based on subjects in real app */}
              {['Quantitative Aptitude', 'Reasoning', 'English', 'General Awareness'].map(subject => {
                const subQuestions = exam.questions.filter(q => q.subject === subject);
                const subCorrect = subQuestions.filter(q => result.answers[q.id] === q.correct_option).length;
                const percentage = subQuestions.length > 0 ? (subCorrect / subQuestions.length) * 100 : 0;
                
                return (
                  <div key={subject}>
                    <div className="flex justify-between text-sm font-bold mb-2">
                      <span className="text-slate-700">{subject}</span>
                      <span className="text-blue-600">{subCorrect}/{subQuestions.length}</span>
                    </div>
                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                      <div 
                        className="bg-blue-600 h-full rounded-full transition-all duration-1000" 
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-12 flex flex-col sm:flex-row gap-4">
          <button
            onClick={onRetry}
            className="flex-1 bg-white border-2 border-blue-600 text-blue-600 font-bold py-4 rounded-2xl flex items-center justify-center gap-2 hover:bg-blue-50 transition-all"
          >
            <RefreshCw size={20} />
            Re-attempt Test
          </button>
          <button
            onClick={onClose}
            className="flex-1 bg-blue-600 text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-2 hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20"
          >
            <Home size={20} />
            Back to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
}
