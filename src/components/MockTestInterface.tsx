import React, { useState, useEffect } from "react";
import { Exam, Question } from "../types";
import { Clock, ChevronLeft, ChevronRight, Flag, CheckCircle2, Circle, AlertCircle } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface MockTestInterfaceProps {
  exam: Exam & { questions: Question[] };
  onFinish: (results: any) => void;
  onExit: () => void;
}

export default function MockTestInterface({ exam, onFinish, onExit }: MockTestInterfaceProps) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [markedForReview, setMarkedForReview] = useState<Set<number>>(new Set());
  const [timeLeft, setTimeLeft] = useState(exam.duration_minutes * 60);
  const [isConfirmingSubmit, setIsConfirmingSubmit] = useState(false);

  useEffect(() => {
    if (timeLeft <= 0) {
      handleSubmit();
      return;
    }
    const timer = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
    return () => clearInterval(timer);
  }, [timeLeft]);

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h > 0 ? h + ':' : ''}${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const currentQuestion = exam.questions[currentIdx];

  const handleOptionSelect = (option: string) => {
    setAnswers(prev => ({ ...prev, [currentQuestion.id]: option }));
  };

  const toggleMarkForReview = () => {
    setMarkedForReview(prev => {
      const next = new Set(prev);
      if (next.has(currentIdx)) next.delete(currentIdx);
      else next.add(currentIdx);
      return next;
    });
  };

  const handleSubmit = () => {
    let score = 0;
    let correct = 0;
    let wrong = 0;

    exam.questions.forEach(q => {
      const answer = answers[q.id];
      if (answer) {
        if (answer === q.correct_option) {
          correct++;
          score += 2; // Assuming 2 marks per question
        } else {
          wrong++;
          score -= exam.negative_marking;
        }
      }
    });

    onFinish({
      exam_id: exam.id,
      score,
      total_questions: exam.questions.length,
      correct_answers: correct,
      wrong_answers: wrong,
      time_taken_seconds: exam.duration_minutes * 60 - timeLeft,
      answers
    });
  };

  return (
    <div className="fixed inset-0 bg-slate-50 z-[100] flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-4 h-16 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <button onClick={onExit} className="p-2 hover:bg-slate-100 rounded-full">
            <ChevronLeft />
          </button>
          <h2 className="font-bold text-slate-800 hidden sm:block">{exam.title}</h2>
        </div>

        <div className="flex items-center gap-4">
          <div className={`flex items-center gap-2 px-4 py-2 rounded-xl font-mono font-bold text-lg ${timeLeft < 300 ? 'bg-red-50 text-red-600 animate-pulse' : 'bg-slate-100 text-slate-700'}`}>
            <Clock size={20} />
            {formatTime(timeLeft)}
          </div>
          <button
            onClick={() => setIsConfirmingSubmit(true)}
            className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-xl font-bold transition-all"
          >
            Submit
          </button>
        </div>
      </header>

      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        {/* Question Area */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8">
          <div className="max-w-3xl mx-auto">
            <div className="flex items-center justify-between mb-6">
              <span className="text-sm font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded-lg">
                Question {currentIdx + 1} of {exam.questions.length}
              </span>
              <span className="text-xs font-medium text-slate-400 uppercase tracking-widest">
                {currentQuestion.subject}
              </span>
            </div>

            <h3 className="text-xl font-semibold text-slate-800 mb-8 leading-relaxed">
              {currentQuestion.question_text}
            </h3>

            <div className="space-y-4">
              {['A', 'B', 'C', 'D'].map((opt) => {
                const optionKey = `option_${opt.toLowerCase()}` as keyof Question;
                const isSelected = answers[currentQuestion.id] === opt;
                return (
                  <button
                    key={opt}
                    onClick={() => handleOptionSelect(opt)}
                    className={`w-full text-left p-5 rounded-2xl border-2 transition-all flex items-center gap-4 ${
                      isSelected 
                        ? 'border-blue-600 bg-blue-50 text-blue-700 shadow-md' 
                        : 'border-slate-100 bg-white text-slate-600 hover:border-slate-200'
                    }`}
                  >
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold border-2 ${
                      isSelected ? 'bg-blue-600 border-blue-600 text-white' : 'border-slate-200 text-slate-400'
                    }`}>
                      {opt}
                    </div>
                    <span className="flex-1 font-medium">{currentQuestion[optionKey] as string}</span>
                    {isSelected && <CheckCircle2 size={20} className="text-blue-600" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Sidebar / Palette */}
        <div className="w-full md:w-80 bg-white border-l border-slate-200 flex flex-col">
          <div className="p-4 border-b border-slate-100">
            <h4 className="font-bold text-slate-700 mb-4">Question Palette</h4>
            <div className="grid grid-cols-5 gap-2">
              {exam.questions.map((q, i) => {
                const isAnswered = !!answers[q.id];
                const isMarked = markedForReview.has(i);
                const isCurrent = currentIdx === i;

                return (
                  <button
                    key={q.id}
                    onClick={() => setCurrentIdx(i)}
                    className={`w-10 h-10 rounded-lg text-xs font-bold flex items-center justify-center transition-all ${
                      isCurrent ? 'ring-2 ring-blue-600 ring-offset-2' : ''
                    } ${
                      isMarked ? 'bg-purple-600 text-white' :
                      isAnswered ? 'bg-green-500 text-white' :
                      'bg-slate-100 text-slate-400 hover:bg-slate-200'
                    }`}
                  >
                    {i + 1}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="p-4 flex-1 overflow-y-auto">
            <div className="space-y-3">
              <div className="flex items-center gap-3 text-sm font-medium text-slate-600">
                <div className="w-4 h-4 rounded bg-green-500" />
                <span>Answered</span>
              </div>
              <div className="flex items-center gap-3 text-sm font-medium text-slate-600">
                <div className="w-4 h-4 rounded bg-purple-600" />
                <span>Marked for Review</span>
              </div>
              <div className="flex items-center gap-3 text-sm font-medium text-slate-600">
                <div className="w-4 h-4 rounded bg-slate-100" />
                <span>Not Visited</span>
              </div>
            </div>
          </div>

          <div className="p-4 border-t border-slate-100 grid grid-cols-2 gap-3">
            <button
              onClick={toggleMarkForReview}
              className="flex items-center justify-center gap-2 p-3 rounded-xl border-2 border-purple-100 text-purple-700 font-bold text-sm hover:bg-purple-50 transition-colors"
            >
              <Flag size={16} />
              Mark
            </button>
            <button
              onClick={() => setAnswers(prev => {
                const next = { ...prev };
                delete next[currentQuestion.id];
                return next;
              })}
              className="flex items-center justify-center gap-2 p-3 rounded-xl border-2 border-slate-100 text-slate-500 font-bold text-sm hover:bg-slate-50 transition-colors"
            >
              Clear
            </button>
          </div>
        </div>
      </div>

      {/* Footer Controls */}
      <footer className="bg-white border-t border-slate-200 p-4 flex items-center justify-between">
        <button
          disabled={currentIdx === 0}
          onClick={() => setCurrentIdx(prev => prev - 1)}
          className="flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-slate-600 hover:bg-slate-100 disabled:opacity-50 transition-all"
        >
          <ChevronLeft /> Previous
        </button>
        <button
          disabled={currentIdx === exam.questions.length - 1}
          onClick={() => setCurrentIdx(prev => prev + 1)}
          className="flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 text-white font-bold hover:bg-blue-700 disabled:opacity-50 transition-all"
        >
          Next <ChevronRight />
        </button>
      </footer>

      {/* Submit Confirmation Modal */}
      <AnimatePresence>
        {isConfirmingSubmit && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] bg-black/50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl text-center"
            >
              <div className="w-20 h-20 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-6">
                <AlertCircle size={40} />
              </div>
              <h3 className="text-2xl font-bold text-slate-800 mb-2">Submit Test?</h3>
              <p className="text-slate-500 mb-8">
                You have answered {Object.keys(answers).length} out of {exam.questions.length} questions. Are you sure you want to finish?
              </p>
              <div className="flex flex-col gap-3">
                <button
                  onClick={handleSubmit}
                  className="w-full bg-blue-600 text-white font-bold py-4 rounded-2xl hover:bg-blue-700 transition-all"
                >
                  Yes, Submit Now
                </button>
                <button
                  onClick={() => setIsConfirmingSubmit(false)}
                  className="w-full bg-slate-100 text-slate-600 font-bold py-4 rounded-2xl hover:bg-slate-200 transition-all"
                >
                  Go Back
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
