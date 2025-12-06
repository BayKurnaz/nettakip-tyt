import React from 'react';
import { ExamResult } from '../types';
import { Trash2, Calendar, ArrowUp, ArrowDown } from 'lucide-react';

interface HistoryProps {
  exams: ExamResult[];
  onDelete: (id: string) => void;
  onReorder: (exams: ExamResult[]) => void;
}

const History: React.FC<HistoryProps> = ({ exams, onDelete, onReorder }) => {
  
  const moveItem = (index: number, direction: 'up' | 'down') => {
    const newExams = [...exams];
    if (direction === 'up') {
      if (index === 0) return;
      [newExams[index], newExams[index - 1]] = [newExams[index - 1], newExams[index]];
    } else {
      if (index === newExams.length - 1) return;
      [newExams[index], newExams[index + 1]] = [newExams[index + 1], newExams[index]];
    }
    onReorder(newExams);
  };

  return (
    <div className="space-y-6 pb-10">
      <div className="flex justify-between items-end">
        <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Deneme Geçmişi</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Sıralamayı değiştirmek için okları kullanabilirsiniz.</p>
        </div>
      </div>
      
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 dark:bg-slate-900/50 text-gray-500 dark:text-gray-400 font-medium">
              <tr>
                <th className="px-4 py-4 w-16 text-center">Sıra</th>
                <th className="px-6 py-4">Tarih / İsim</th>
                <th className="px-6 py-4">Toplam Net</th>
                <th className="px-6 py-4 hidden md:table-cell">Türkçe</th>
                <th className="px-6 py-4 hidden md:table-cell">Matematik</th>
                <th className="px-6 py-4 hidden md:table-cell">Fen</th>
                <th className="px-6 py-4 hidden md:table-cell">Sosyal</th>
                <th className="px-6 py-4 text-right">İşlem</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
              {exams.map((exam, index) => (
                <tr key={exam.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/50 transition-colors group">
                  <td className="px-4 py-4">
                    <div className="flex flex-col items-center gap-1 opacity-40 group-hover:opacity-100 transition-opacity">
                        <button 
                            onClick={() => moveItem(index, 'up')}
                            disabled={index === 0}
                            className="p-1 hover:bg-gray-200 dark:hover:bg-slate-600 rounded disabled:opacity-20"
                        >
                            <ArrowUp size={14} />
                        </button>
                        <button 
                            onClick={() => moveItem(index, 'down')}
                            disabled={index === exams.length - 1}
                            className="p-1 hover:bg-gray-200 dark:hover:bg-slate-600 rounded disabled:opacity-20"
                        >
                            <ArrowDown size={14} />
                        </button>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <span className="font-semibold text-gray-900 dark:text-white">{exam.name}</span>
                      <span className="text-xs text-gray-400 flex items-center gap-1">
                        <Calendar size={12} /> {exam.date}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[var(--color-primary)] text-white">
                      {exam.totalNet.toFixed(2)}
                    </span>
                  </td>
                  <td className="px-6 py-4 hidden md:table-cell text-gray-600 dark:text-gray-300">{exam.scores.turkish.net}</td>
                  <td className="px-6 py-4 hidden md:table-cell text-gray-600 dark:text-gray-300">{exam.scores.math.net}</td>
                  <td className="px-6 py-4 hidden md:table-cell text-gray-600 dark:text-gray-300">{exam.scores.science.net}</td>
                  <td className="px-6 py-4 hidden md:table-cell text-gray-600 dark:text-gray-300">{exam.scores.social.net}</td>
                  <td className="px-6 py-4 text-right">
                    <button 
                      onClick={() => onDelete(exam.id)}
                      className="text-red-400 hover:text-red-600 p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                      title="Sil"
                    >
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))}
              {exams.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-gray-400">
                    Henüz kayıtlı deneme bulunmuyor.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default History;