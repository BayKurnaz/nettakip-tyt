import React, { useState, useEffect } from 'react';
import { TodoItem, ExamResult } from '../types';
import { getTodos, saveTodos } from '../services/storageService';
import { Plus, CheckCircle2, Circle, Trash2, BookOpen, Brain, Calculator, Globe, ListTodo, ClipboardList } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { 
  ResponsiveContainer, 
  ComposedChart, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  Line,
  Cell
} from 'recharts';

interface StudyPlanProps {
  exams?: ExamResult[];
}

const StudyPlan: React.FC<StudyPlanProps> = ({ exams = [] }) => {
  const [todos, setTodos] = useState<TodoItem[]>([]);
  const [newTodo, setNewTodo] = useState('');
  const [category, setCategory] = useState<TodoItem['category']>('general');

  useEffect(() => {
    setTodos(getTodos());
  }, []);

  const handleAddTodo = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newTodo.trim()) return;

    const newItem: TodoItem = {
      id: uuidv4(),
      text: newTodo,
      completed: false,
      category,
    };

    const updated = [newItem, ...todos];
    setTodos(updated);
    saveTodos(updated);
    setNewTodo('');
  };

  const toggleTodo = (id: string) => {
    const updated = todos.map(t => 
      t.id === id ? { ...t, completed: !t.completed } : t
    );
    setTodos(updated);
    saveTodos(updated);
  };

  const deleteTodo = (id: string) => {
    const updated = todos.filter(t => t.id !== id);
    setTodos(updated);
    saveTodos(updated);
  };

  const completedCount = todos.filter(t => t.completed).length;
  const progress = todos.length > 0 ? (completedCount / todos.length) * 100 : 0;

  // --- Data Preparation for Charts ---
  const latestExam = exams.length > 0 ? exams[exams.length - 1] : null;

  const stats = {
    math: { tasks: 0, completed: 0, net: latestExam?.scores.math.net || 0, label: 'Matematik' },
    science: { tasks: 0, completed: 0, net: latestExam?.scores.science.net || 0, label: 'Fen' },
    turkish: { tasks: 0, completed: 0, net: latestExam?.scores.turkish.net || 0, label: 'Türkçe' },
    social: { tasks: 0, completed: 0, net: latestExam?.scores.social.net || 0, label: 'Sosyal' },
    general: { tasks: 0, completed: 0, net: 0, label: 'Genel' }
  };

  todos.forEach(t => {
    if (stats[t.category]) {
      stats[t.category].tasks += 1;
      if (t.completed) stats[t.category].completed += 1;
    }
  });

  // Data for Correlation Chart (Tasks vs Net)
  // Filtering out 'General' for net correlation as it has no net score
  const chartData = [
    stats.turkish,
    stats.math,
    stats.science,
    stats.social
  ];

  // Data for Task Status Chart
  const statusData = Object.values(stats).filter(s => s.tasks > 0);

  const getCategoryIcon = (cat: string) => {
    switch (cat) {
      case 'math': return <Calculator size={16} className="text-violet-500" />;
      case 'science': return <Brain size={16} className="text-green-500" />;
      case 'turkish': return <BookOpen size={16} className="text-blue-500" />;
      case 'social': return <Globe size={16} className="text-orange-500" />;
      default: return <div className="w-4 h-4 rounded-full bg-gray-400" />;
    }
  };

  const getCategoryLabel = (cat: string) => {
    switch (cat) {
      case 'math': return 'Matematik';
      case 'science': return 'Fen';
      case 'turkish': return 'Türkçe';
      case 'social': return 'Sosyal';
      default: return 'Genel';
    }
  };

  return (
    <div className="space-y-6 h-full flex flex-col pb-20">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <ClipboardList className="text-[var(--color-primary)]" /> Çalışma Programı
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">Hedeflerini planla, netlerini artır.</p>
        </div>
      </div>

      {/* --- Visual Analysis Section --- */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Chart 1: Task Volume vs Net Score Correlation */}
        <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 overflow-hidden">
            <h3 className="text-sm font-bold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
                <span className="w-1 h-4 bg-orange-500 rounded-full"></span>
                Görev Yoğunluğu & Net İlişkisi
            </h3>
            {/* Added relative and 99% width */}
            <div className="h-60 w-full relative text-xs">
                <ResponsiveContainer width="99%" height="100%">
                    <ComposedChart data={chartData} margin={{ top: 10, right: 10, bottom: 0, left: -20 }}>
                        <CartesianGrid stroke="#e5e7eb" strokeDasharray="3 3" vertical={false} opacity={0.5} />
                        <XAxis dataKey="label" scale="point" padding={{ left: 20, right: 20 }} tickLine={false} axisLine={false} />
                        <YAxis yAxisId="left" orientation="left" stroke="#8884d8" tickLine={false} axisLine={false} domain={[0, 'auto']} />
                        <YAxis yAxisId="right" orientation="right" stroke="#f97316" tickLine={false} axisLine={false} domain={[0, 'auto']} />
                        <Tooltip contentStyle={{ backgroundColor: 'var(--color-surface)', borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }} />
                        <Legend wrapperStyle={{ fontSize: '10px' }} />
                        <Bar yAxisId="left" dataKey="tasks" name="Görev Sayısı" barSize={20} fill="#8884d8" radius={[4, 4, 0, 0]}>
                           {chartData.map((entry, index) => (
                             <Cell key={`cell-${index}`} fillOpacity={0.7} />
                           ))}
                        </Bar>
                        <Line yAxisId="right" type="monotone" dataKey="net" name="Son Net" stroke="#f97316" strokeWidth={3} dot={{r:4}} />
                    </ComposedChart>
                </ResponsiveContainer>
            </div>
        </div>

        {/* Chart 2: Task Completion Status */}
        <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 overflow-hidden">
             <h3 className="text-sm font-bold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
                <span className="w-1 h-4 bg-emerald-500 rounded-full"></span>
                Ders Bazlı Tamamlanma Durumu
            </h3>
            {/* Added relative and 99% width */}
            <div className="h-60 w-full relative text-xs">
                {statusData.length > 0 ? (
                    <ResponsiveContainer width="99%" height="100%">
                        <BarChart data={statusData} layout="vertical" margin={{ top: 0, right: 20, bottom: 0, left: 0 }}>
                            <CartesianGrid stroke="#e5e7eb" strokeDasharray="3 3" horizontal={true} vertical={false} opacity={0.5} />
                            <XAxis type="number" hide />
                            <YAxis dataKey="label" type="category" width={70} tickLine={false} axisLine={false} tick={{fontSize: 10}} />
                            <Tooltip contentStyle={{ backgroundColor: 'var(--color-surface)', borderRadius: '8px', border: 'none' }} cursor={{fill: 'transparent'}} />
                            <Legend wrapperStyle={{ fontSize: '10px' }} />
                            <Bar dataKey="completed" name="Tamamlanan" stackId="a" fill="#10b981" barSize={16} radius={[0, 0, 0, 0]} />
                            <Bar dataKey="tasks" name="Toplam Plan" stackId="a" fill="#e2e8f0" barSize={16} radius={[0, 4, 4, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                ) : (
                    <div className="flex items-center justify-center h-full text-gray-400">Veri yok</div>
                )}
            </div>
        </div>
      </div>

      {/* Progress Bar (Enhanced) */}
      <div className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700">
        <div className="flex justify-between items-center mb-2">
            <span className="text-xs font-bold uppercase text-gray-500 dark:text-gray-400">Genel İlerleme</span>
            <span className="text-sm font-bold text-[var(--color-primary)]">{completedCount} / {todos.length} Görev</span>
        </div>
        <div className="w-full h-3 bg-gray-100 dark:bg-slate-900 rounded-full overflow-hidden">
            <div 
                className="h-full bg-gradient-to-r from-[var(--color-primary)] to-purple-500 transition-all duration-700 ease-out relative"
                style={{ width: `${progress}%` }}
            >
                {progress > 5 && <div className="absolute right-0 top-0 bottom-0 w-1 bg-white/30" />}
            </div>
        </div>
      </div>

      {/* Input Area */}
      <form onSubmit={handleAddTodo} className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 flex flex-col md:flex-row gap-3">
        <div className="flex-1">
            <input
                type="text"
                value={newTodo}
                onChange={(e) => setNewTodo(e.target.value)}
                placeholder="Örn: 20 Paragraf çöz, Fonksiyonlar tekrar et..."
                className="w-full h-full bg-transparent outline-none text-gray-900 dark:text-white placeholder-gray-400"
            />
        </div>
        <div className="flex items-center gap-2">
            <select 
                value={category}
                onChange={(e) => setCategory(e.target.value as any)}
                className="bg-gray-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-lg px-3 py-2 text-sm text-gray-700 dark:text-gray-200 outline-none focus:border-[var(--color-primary)]"
            >
                <option value="general">Genel</option>
                <option value="turkish">Türkçe</option>
                <option value="math">Matematik</option>
                <option value="science">Fen</option>
                <option value="social">Sosyal</option>
            </select>
            <button 
                type="submit"
                disabled={!newTodo.trim()}
                className="bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-white px-4 py-2 rounded-lg flex items-center gap-2 disabled:opacity-50 transition-colors"
            >
                <Plus size={18} />
                <span className="hidden md:inline">Ekle</span>
            </button>
        </div>
      </form>

      {/* List */}
      <div className="flex-1 space-y-2">
        {todos.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-32 text-gray-400">
                <ListTodo size={40} className="mb-2 opacity-20" />
                <p className="text-sm">Henüz plan eklenmedi.</p>
            </div>
        ) : (
            todos.map(todo => (
                <div 
                    key={todo.id}
                    className={`group flex items-center justify-between p-4 rounded-xl border transition-all duration-200 ${
                        todo.completed 
                            ? 'bg-gray-50 dark:bg-slate-800/50 border-gray-100 dark:border-slate-800 opacity-60' 
                            : 'bg-white dark:bg-slate-800 border-gray-100 dark:border-slate-700 shadow-sm hover:shadow-md'
                    }`}
                >
                    <div className="flex items-center gap-4 flex-1">
                        <button 
                            onClick={() => toggleTodo(todo.id)}
                            className={`shrink-0 transition-colors ${
                                todo.completed ? 'text-green-500' : 'text-gray-300 hover:text-[var(--color-primary)]'
                            }`}
                        >
                            {todo.completed ? <CheckCircle2 size={24} /> : <Circle size={24} />}
                        </button>
                        <div className="flex flex-col">
                            <span className={`text-sm md:text-base transition-all ${
                                todo.completed ? 'line-through text-gray-400' : 'text-gray-800 dark:text-gray-100'
                            }`}>
                                {todo.text}
                            </span>
                            <div className="flex items-center gap-1 mt-1">
                                {getCategoryIcon(todo.category)}
                                <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">
                                    {getCategoryLabel(todo.category)}
                                </span>
                            </div>
                        </div>
                    </div>
                    <button 
                        onClick={() => deleteTodo(todo.id)}
                        className="opacity-0 group-hover:opacity-100 p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all"
                    >
                        <Trash2 size={18} />
                    </button>
                </div>
            ))
        )}
      </div>
    </div>
  );
};

export default StudyPlan;