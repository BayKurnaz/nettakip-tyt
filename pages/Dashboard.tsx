import React, { useState, useEffect } from 'react';
import { ExamResult } from '../types';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip 
} from 'recharts';
import { TrendingUp, TrendingDown, Target, Brain, LineChart, Clock, Trophy, Edit2, Check, AlertCircle } from 'lucide-react';
import { getUserGoal, saveUserGoal, getExamDate, saveExamDate } from '../services/storageService';

interface DashboardProps {
  exams: ExamResult[];
  onNavigate: (page: string) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ exams, onNavigate }) => {
  const [goal, setGoal] = useState(0);
  const [isEditingGoal, setIsEditingGoal] = useState(false);
  const [examDate, setExamDate] = useState('2026-06-20');
  const [isEditingDate, setIsEditingDate] = useState(false);

  useEffect(() => {
    setGoal(getUserGoal());
    setExamDate(getExamDate());
  }, []);

  const handleSaveGoal = () => {
    saveUserGoal(goal);
    setIsEditingGoal(false);
  };

  const handleSaveDate = () => {
    saveExamDate(examDate);
    setIsEditingDate(false);
  };

  const latestExam = exams[exams.length - 1];
  const previousExam = exams.length > 1 ? exams[exams.length - 2] : null;

  const calculateDiff = (curr: number, prev: number) => {
    const diff = curr - prev;
    return {
      value: Math.abs(diff).toFixed(2),
      direction: diff >= 0 ? 'up' : 'down',
      percent: prev > 0 ? ((diff / prev) * 100).toFixed(1) : '100'
    };
  };

  const netDiff = previousExam 
    ? calculateDiff(latestExam.totalNet, previousExam.totalNet)
    : { value: '0', direction: 'up', percent: '0' };

  // Calculate days left
  const calculateDaysLeft = () => {
    const today = new Date();
    const target = new Date(examDate);
    const diffTime = target.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
  };

  const daysLeft = calculateDaysLeft();

  // Prepare chart data (last 5 exams)
  const chartData = exams.slice(-5).map(e => ({
    name: e.date,
    net: e.totalNet,
    turkce: e.scores.turkish.net,
    mat: e.scores.math.net
  }));

  const StatCard = ({ title, value, subtext, icon: Icon, trend, colorClass }: any) => (
    <div className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 hover:shadow-md transition-shadow relative overflow-hidden group">
      <div className={`absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity ${colorClass || 'text-[var(--color-primary)]'}`}>
        <Icon size={64} />
      </div>
      <div className="relative z-10">
        <div className="flex justify-between items-start">
            <div>
            <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">{title}</p>
            <h3 className="text-2xl font-bold mt-1 text-gray-900 dark:text-white">{value}</h3>
            </div>
            <div className={`p-2 rounded-lg ${colorClass ? 'bg-current bg-opacity-10 text-current' : 'bg-gray-50 dark:bg-slate-700 text-[var(--color-primary)]'}`}>
            <Icon size={20} className={colorClass} />
            </div>
        </div>
        {subtext && (
            <div className="mt-2 flex items-center text-xs">
            {trend && (
                <span className={`flex items-center font-medium mr-2 ${trend === 'up' ? 'text-green-500' : 'text-red-500'}`}>
                {trend === 'up' ? <TrendingUp size={14} className="mr-1" /> : <TrendingDown size={14} className="mr-1" />}
                {subtext.percent}%
                </span>
            )}
            <span className="text-gray-400">{trend ? 'değişim' : subtext}</span>
            </div>
        )}
      </div>
    </div>
  );

  if (exams.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-[50vh] text-center space-y-4">
        <div className="w-24 h-24 bg-gray-100 dark:bg-slate-800 rounded-full flex items-center justify-center">
          <Brain size={48} className="text-gray-400" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-1">Henüz Deneme Girilmedi</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 max-w-sm mx-auto">
            İlerlemeni takip etmek için ilk deneme sınavı sonucunu ekle.
          </p>
        </div>
        <button 
          onClick={() => onNavigate('add-exam')}
          className="px-5 py-2.5 bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-white rounded-lg font-medium shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-1 text-sm"
        >
          İlk Denemeyi Ekle
        </button>
      </div>
    );
  }

  const distanceToGoal = (goal - latestExam.totalNet).toFixed(2);
  const isGoalReached = goal > 0 && parseFloat(distanceToGoal) <= 0;
  const isGoalSet = goal > 0;

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center mb-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Genel Bakış</h2>
          <p className="text-xs text-gray-500 dark:text-gray-400">Son güncelleme: {latestExam.date}</p>
        </div>
        <button 
          onClick={() => onNavigate('add-exam')}
          className="px-3 py-1.5 bg-[var(--color-primary)] text-white rounded-md hover:bg-[var(--color-primary-hover)] transition-colors text-xs font-medium"
        >
          + Yeni Deneme
        </button>
      </div>

      {/* Top Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          title="Toplam Net" 
          value={latestExam.totalNet.toFixed(2)} 
          subtext={netDiff}
          trend={netDiff.direction}
          icon={LineChart}
        />
        
        {/* Goal Card with Edit */}
        <div className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 hover:shadow-md transition-shadow relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-3 opacity-10 text-orange-500">
                <Target size={64} />
            </div>
            <div className="relative z-10">
                <div className="flex justify-between items-start">
                    <div>
                        <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">Net Hedefi</p>
                        <div className="flex items-center gap-2 mt-1 h-8">
                            {isEditingGoal ? (
                                <div className="flex items-center gap-1">
                                    <input 
                                        type="number" 
                                        className="w-16 bg-gray-100 dark:bg-slate-900 border border-gray-300 dark:border-slate-600 rounded px-1 py-0.5 text-lg font-bold"
                                        value={goal === 0 ? '' : goal}
                                        placeholder="0"
                                        onChange={(e) => setGoal(parseFloat(e.target.value) || 0)}
                                        autoFocus
                                    />
                                    <button onClick={handleSaveGoal} className="text-green-500 hover:bg-green-100 dark:hover:bg-green-900/30 p-1 rounded">
                                        <Check size={16} />
                                    </button>
                                </div>
                            ) : (
                                <div className="flex items-center gap-2 group/edit cursor-pointer" onClick={() => setIsEditingGoal(true)}>
                                    {goal > 0 ? (
                                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{goal}</h3>
                                    ) : (
                                        <h3 className="text-lg font-bold text-gray-400 flex items-center gap-1">
                                           Hedef Gir <Edit2 size={12} />
                                        </h3>
                                    )}
                                    {goal > 0 && (
                                      <button 
                                          className="opacity-0 group-hover/edit:opacity-100 text-gray-400 hover:text-[var(--color-primary)] transition-opacity"
                                      >
                                          <Edit2 size={14} />
                                      </button>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                    <div className="p-2 rounded-lg bg-orange-50 dark:bg-orange-900/20 text-orange-500">
                        <Target size={20} />
                    </div>
                </div>
                <div className="mt-2 text-xs text-gray-400">
                   {!isGoalSet ? (
                      <span className="flex items-center gap-1 text-orange-500/80">
                         <AlertCircle size={12} /> Hedef belirlemedin
                      </span>
                   ) : isGoalReached ? (
                       <span className="text-green-500 font-bold">Hedefe ulaşıldı! 🎉</span> 
                   ) : (
                       <span>Hedefe <span className="text-orange-500 font-bold">{distanceToGoal}</span> net kaldı</span>
                   )}
                </div>
            </div>
        </div>

        {/* Countdown Card with Edit */}
         <div className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 hover:shadow-md transition-shadow relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-3 opacity-10 text-blue-500">
                <Clock size={64} />
            </div>
            <div className="relative z-10">
                <div className="flex justify-between items-start">
                    <div>
                        <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">TYT 2026 Kalan</p>
                        <div className="flex items-center gap-2 mt-1 h-8">
                             {isEditingDate ? (
                                <div className="flex items-center gap-1">
                                    <input 
                                        type="date" 
                                        className="w-24 bg-gray-100 dark:bg-slate-900 border border-gray-300 dark:border-slate-600 rounded px-1 py-0.5 text-xs font-bold"
                                        value={examDate}
                                        onChange={(e) => setExamDate(e.target.value)}
                                    />
                                    <button onClick={handleSaveDate} className="text-green-500 hover:bg-green-100 dark:hover:bg-green-900/30 p-1 rounded">
                                        <Check size={16} />
                                    </button>
                                </div>
                             ) : (
                                <div className="flex items-center gap-2 group/edit">
                                     <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{daysLeft} <span className="text-sm font-normal text-gray-400">gün</span></h3>
                                     <button 
                                        onClick={() => setIsEditingDate(true)} 
                                        className="opacity-0 group-hover/edit:opacity-100 text-gray-400 hover:text-[var(--color-primary)] transition-opacity"
                                    >
                                        <Edit2 size={14} />
                                    </button>
                                </div>
                             )}
                        </div>
                    </div>
                    <div className="p-2 rounded-lg bg-blue-50 dark:bg-blue-900/20 text-blue-500">
                        <Clock size={20} />
                    </div>
                </div>
                <div className="mt-2 text-xs text-gray-400">
                    Sınav Tarihi: {examDate}
                </div>
            </div>
        </div>

        <StatCard 
          title="Genel Ortalama" 
          value={(exams.reduce((acc, curr) => acc + curr.totalNet, 0) / exams.length).toFixed(2)} 
          subtext="Tüm Zamanlar"
          icon={Trophy}
          colorClass="text-yellow-500"
        />
      </div>

      {/* Main Chart */}
      <div className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 overflow-hidden">
        <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-4">Net Gelişim Grafiği</h3>
        <div className="h-64 w-full relative">
          <ResponsiveContainer width="99%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorNet" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--color-primary)" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <XAxis 
                dataKey="name" 
                stroke="#94a3b8" 
                fontSize={10} 
                tickLine={false} 
                axisLine={false} 
              />
              <YAxis 
                stroke="#94a3b8" 
                fontSize={10} 
                tickLine={false} 
                axisLine={false} 
                domain={[0, 'auto']}
              />
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" opacity={0.5} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'var(--color-surface)', 
                  border: 'none', 
                  borderRadius: '8px', 
                  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                  fontSize: '12px'
                }}
              />
              <Area 
                type="monotone" 
                dataKey="net" 
                stroke="var(--color-primary)" 
                strokeWidth={2}
                fillOpacity={1} 
                fill="url(#colorNet)" 
                animationDuration={1500}
              />
              {/* Goal Line - Only show if goal is set (>0) */}
              {isGoalSet && (
                <Area
                    type="monotone"
                    dataKey={() => goal}
                    stroke="#f97316"
                    strokeWidth={1}
                    strokeDasharray="5 5"
                    fill="none"
                    activeDot={false}
                />
              )}
              <Area 
                type="monotone" 
                dataKey="mat" 
                stroke="#8b5cf6" 
                strokeWidth={2}
                fill="none" 
                strokeDasharray="5 5"
                opacity={0.5}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;