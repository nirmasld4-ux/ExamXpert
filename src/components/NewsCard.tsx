import { CurrentAffairs } from "../types";
import { Calendar, Bookmark, Share2 } from "lucide-react";

interface NewsCardProps {
  news: CurrentAffairs;
}

export default function NewsCard({ news }: NewsCardProps) {
  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 flex flex-col gap-3">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
          <Calendar size={14} />
          {new Date(news.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
        </div>
        <div className="flex gap-2">
          <button className="p-1.5 text-slate-400 hover:text-blue-600 transition-colors">
            <Bookmark size={18} />
          </button>
          <button className="p-1.5 text-slate-400 hover:text-blue-600 transition-colors">
            <Share2 size={18} />
          </button>
        </div>
      </div>

      <h3 className="text-lg font-bold text-slate-800 leading-snug">{news.title}</h3>
      
      <p className="text-slate-600 text-sm line-clamp-3 leading-relaxed">
        {news.content}
      </p>

      <div className="mt-2 flex items-center justify-between">
        <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-lg">
          {news.category}
        </span>
        <button className="text-sm font-bold text-blue-700 hover:underline">
          Read More
        </button>
      </div>
    </div>
  );
}
