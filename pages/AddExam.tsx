import React, { useState, useEffect } from 'react';
import { ExamResult, DetailedSubjectScore, SubjectScore } from '../types';
import { EMPTY_EXAM } from '../constants';
import { Save, Calculator } from 'lucide-react';

interface AddExamProps {
  onSave: (exam: ExamResult) => void;
  onCancel: () => void;
}

// Helper to calculate net (Moved outside to be accessible by CompactInput)
const calculateNet = (correct: number, incorrect: number) => {
  return Number((correct - incorrect / 4).toFixed(2));
};

// Moved outside to prevent re-creation on every render which causes focus loss
const CompactInput = ({ label, correct, incorrect, onChange }: any) => (
  <div className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-slate-700/50 last:border-0 hover:bg-gray-50 dark:hover:bg-slate-700/30 px-2 rounded transition-colors">
    <span className="text-xs font-semibold text-gray-700 dark:text-gray-300 w-20 truncate" title={label}>{label}</span>
    <div className="flex items-center gap-2">
      <div className="relative">
        <input
          type="number"
          min="0"
          placeholder="D"
          className="w-10 h-7 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded text-center text-xs font-medium text-green-700 dark:text-green-400 focus:ring-1 focus:ring-green-500 outline-none"
          value={correct || ''}
          onChange={(e) => onChange('correct', e.target.value)}
        />
      </div>
      <div className="relative">
        <input
          type="number"
          min="0"
          placeholder="Y"
          className="w-10 h-7 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded text-center text-xs font-medium text-red-700 dark:text-red-400 focus:ring-1 focus:ring-red-500 outline-none"
          value={incorrect || ''}
          onChange={(e) => onChange('incorrect', e.target.value)}
        />
      </div>
      <div className="w-10 text-right">
        <span className="text-xs font-bold text-[var(--color-primary)]">
          {calculateNet(correct, incorrect).toFixed(2)}
        </span>
      </div>
    </div>
  </div>
);

const AddExam: React.FC<AddExamProps> = ({ onSave, onCancel }) => {
  const [exam, setExam] = useState<ExamResult>(JSON.parse(JSON.stringify(EMPTY_EXAM)));
  // Assumption for calculating "Empty" - Standard TYT distribution
  // This is purely for display in the footer, real data is what user enters
  const TOTAL_QUESTIONS = 120; 

  // Handler for basic subjects (Turkce, Mat)
  const handleBasicChange = (subject: 'turkish' | 'math', field: 'correct' | 'incorrect', value: string) => {
    const val = value === '' ? 0 : parseInt(value);
    setExam(prev => {
      const newScores = { ...prev.scores };
      const currentSub = { ...newScores[subject] };
      
      if (field === 'correct') currentSub.correct = val;
      if (field === 'incorrect') currentSub.incorrect = val;
      
      currentSub.net = calculateNet(currentSub.correct, currentSub.incorrect);
      
      newScores[subject] = currentSub;
      return { ...prev, scores: newScores };
    });
  };

  // Handler for sub-subjects (History, Physics etc)
  const handleSubChange = (
    parent: 'social' | 'science',
    subName: string,
    field: 'correct' | 'incorrect',
    value: string
  ) => {
    const val = value === '' ? 0 : parseInt(value);
    setExam(prev => {
      const newScores = { ...prev.scores };
      const parentScore = { ...newScores[parent] } as DetailedSubjectScore;
      
      if (parentScore.subSubjects && parentScore.subSubjects[subName]) {
        const subScore = { ...parentScore.subSubjects[subName] };
        if (field === 'correct') subScore.correct = val;
        if (field === 'incorrect') subScore.incorrect = val;
        subScore.net = calculateNet(subScore.correct, subScore.incorrect);
        
        parentScore.subSubjects[subName] = subScore;
        
        // Update parent totals
        let pCorrect = 0, pIncorrect = 0;
        Object.values(parentScore.subSubjects).forEach(s => {
          pCorrect += s.correct;
          pIncorrect += s.incorrect;
        });
        parentScore.correct = pCorrect;
        parentScore.incorrect = pIncorrect;
        parentScore.net = calculateNet(pCorrect, pIncorrect);
        
        newScores[parent] = parentScore;
      }
      return { ...prev, scores: newScores };
    });
  };

  // Recalculate totals whenever scores change
  useEffect(() => {
    const totalCorrect = 
      exam.scores.turkish.correct + 
      exam.scores.math.correct + 
      exam.scores.social.correct + 
      exam.scores.science.correct;
      
    const totalIncorrect = 
      exam.scores.turkish.incorrect + 
      exam.scores.math.incorrect + 
      exam.scores.social.incorrect + 
      exam.scores.science.incorrect;

    const totalNet = calculateNet(totalCorrect, totalIncorrect);

    setExam(prev => ({
      ...prev,
      totalCorrect,
      totalIncorrect,
      totalNet
    }));
  }, [exam.scores]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalExam = { 
        ...exam, 
        id: Date.now().toString(),
        totalEmpty: TOTAL_QUESTIONS - (exam.totalCorrect + exam.totalIncorrect) // Save calculated empty
    };
    onSave(finalExam);
  };

  return (
    <div className="h-full flex flex-col relative">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
          Yeni Deneme Girişi
        </h2>
        <div className="flex gap-2">
            <button
                type="button"
                onClick={onCancel}
                className="px-3 py-1.5 text-xs rounded-lg text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-slate-700 transition-colors"
            >
                İptal
            </button>
            <button
                onClick={handleSubmit}
                className="px-4 py-1.5 bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-white rounded-lg shadow-sm font-medium flex items-center gap-1 text-xs transition-all"
            >
                <Save size={14} /> Kaydet
            </button>
        </div>
      </div>

      <form className="flex-1 overflow-y-auto pb-24">
        {/* Meta Data - Compact Row */}
        <div className="bg-white dark:bg-slate-800 p-3 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 flex gap-4 mb-4">
          <div className="flex-1">
            <input
              type="text"
              required
              placeholder="Deneme Adı / Yayını Giriniz"
              className="w-full bg-transparent border-b border-gray-200 dark:border-slate-600 py-1 text-sm font-medium text-gray-900 dark:text-white focus:border-[var(--color-primary)] outline-none"
              value={exam.name}
              onChange={(e) => setExam({ ...exam, name: e.target.value })}
            />
          </div>
          <div className="w-32">
            <input
              type="date"
              required
              className="w-full bg-transparent border-b border-gray-200 dark:border-slate-600 py-1 text-sm text-gray-600 dark:text-gray-300 focus:border-[var(--color-primary)] outline-none"
              value={exam.date}
              onChange={(e) => setExam({ ...exam, date: e.target.value })}
            />
          </div>
        </div>

        {/* 3 Column Grid for Subjects - Fully Visible */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            
            {/* Col 1: Main Subjects */}
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 overflow-hidden">
                <div className="bg-gray-50 dark:bg-slate-700/50 px-3 py-2 border-b border-gray-100 dark:border-slate-700 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                    <h3 className="text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wide">Ana Dersler</h3>
                </div>
                <div className="p-2">
                    <CompactInput 
                        label="Türkçe" 
                        correct={exam.scores.turkish.correct} 
                        incorrect={exam.scores.turkish.incorrect}
                        onChange={(f: any, v: any) => handleBasicChange('turkish', f, v)}
                    />
                    <CompactInput 
                        label="Matematik" 
                        correct={exam.scores.math.correct} 
                        incorrect={exam.scores.math.incorrect}
                        onChange={(f: any, v: any) => handleBasicChange('math', f, v)}
                    />
                </div>
            </div>

            {/* Col 2: Social Sciences */}
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 overflow-hidden">
                <div className="bg-gray-50 dark:bg-slate-700/50 px-3 py-2 border-b border-gray-100 dark:border-slate-700 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-orange-500"></span>
                    <h3 className="text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wide">Sosyal Bilimler</h3>
                </div>
                <div className="p-2">
                    {Object.keys(exam.scores.social.subSubjects || {}).map(sub => (
                        <CompactInput
                        key={sub}
                        label={sub === 'History' ? 'Tarih' : sub === 'Geography' ? 'Coğrafya' : sub === 'Philosophy' ? 'Felsefe' : 'Din K.'}
                        correct={exam.scores.social.subSubjects?.[sub].correct}
                        incorrect={exam.scores.social.subSubjects?.[sub].incorrect}
                        onChange={(f: any, v: any) => handleSubChange('social', sub, f, v)}
                        />
                    ))}
                </div>
            </div>

            {/* Col 3: Science */}
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 overflow-hidden">
                <div className="bg-gray-50 dark:bg-slate-700/50 px-3 py-2 border-b border-gray-100 dark:border-slate-700 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-purple-500"></span>
                    <h3 className="text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wide">Fen Bilimleri</h3>
                </div>
                <div className="p-2">
                    {Object.keys(exam.scores.science.subSubjects || {}).map(sub => (
                        <CompactInput
                        key={sub}
                        label={sub === 'Physics' ? 'Fizik' : sub === 'Chemistry' ? 'Kimya' : 'Biyoloji'}
                        correct={exam.scores.science.subSubjects?.[sub].correct}
                        incorrect={exam.scores.science.subSubjects?.[sub].incorrect}
                        onChange={(f: any, v: any) => handleSubChange('science', sub, f, v)}
                        />
                    ))}
                </div>
            </div>
        </div>
      </form>

      {/* Slim Summary Footer - Corrected Positioning */}
      <div className="fixed bottom-4 right-0 left-0 lg:left-60 z-20 flex justify-center px-4 pointer-events-none">
        <div className="w-full max-w-4xl bg-[var(--color-primary)] text-white h-14 rounded-xl shadow-xl flex items-center justify-between px-4 backdrop-blur-md bg-opacity-95 pointer-events-auto">
            <div className="flex items-center gap-4">
                <div className="flex flex-col">
                    <span className="text-[10px] opacity-70 uppercase tracking-wider font-semibold">Toplam Net</span>
                    <span className="text-xl font-bold leading-none">{exam.totalNet.toFixed(2)}</span>
                </div>
            </div>
            
            <div className="flex items-center gap-4 text-xs">
                <div className="text-center px-2 border-r border-white/20">
                    <span className="block opacity-70 mb-0.5">Doğru</span>
                    <span className="font-bold text-sm">{exam.totalCorrect}</span>
                </div>
                <div className="text-center px-2 border-r border-white/20">
                    <span className="block opacity-70 mb-0.5">Yanlış</span>
                    <span className="font-bold text-sm">{exam.totalIncorrect}</span>
                </div>
                <div className="text-center px-2">
                    <span className="block opacity-70 mb-0.5">Boş</span>
                    {/* Assuming 120 Questions for Standard TYT visualization */}
                    <span className="font-bold text-sm">{TOTAL_QUESTIONS - (exam.totalCorrect + exam.totalIncorrect)}</span>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default AddExam;