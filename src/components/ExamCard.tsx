import { Exam } from "../types";
import { Clock, FileText, ChevronRight } from "lucide-react";

interface ExamCardProps {
  exam: Exam;
  onStart: (exam: Exam) => void;
}

export default function ExamCard({ exam, onStart }: ExamCardProps) {
  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 hover:shadow-md transition-shadow flex flex-col gap-4">
      <div className="flex justify-between items-start">
        <div className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
          {exam.category}
        </div>
        <div className="text-slate-400">
          <FileText size={20} />
        </div>
      </div>
      
      <div>
        <h3 className="text-lg font-bold text-slate-800 leading-tight mb-1">{exam.title}</h3>
        <p className="text-sm text-slate-500">Full Length Mock Test</p>
      </div>

      <div className="flex items-center gap-4 text-sm text-slate-600">
        <div className="flex items-center gap-1.5">
          <Clock size={16} className="text-slate-400" />
          <span>{exam.duration_minutes} Mins</span>
        </div>
        <div className="flex items-center gap-1.5">
          <FileText size={16} className="text-slate-400" />
          <span>{exam.total_marks} Marks</span>
        </div>
      </div>

      <button
        onClick={() => onStart(exam)}
        className="mt-2 w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-2 group"
      >
        Start Test
        <ChevronRight size={18} className="group-hover:translate-x-0.5 transition-transform" />
      </button>
    </div>
  );
}
