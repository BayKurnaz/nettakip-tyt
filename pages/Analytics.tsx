import React from 'react';
import { ExamResult } from '../types';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell,
  LineChart,
  Line,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar
} from 'recharts';

interface AnalyticsProps {
  exams: ExamResult[];
}

const ChartCard = ({ title, children, index }: { title: string, children?: React.ReactNode, index: number }) => (
  <div 
    className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 hover:border-[var(--color-primary)] transition-all duration-300 hover:shadow-lg hover:-translate-y-1 animate-slide-in opacity-0 overflow-hidden"
    style={{ 
        animationDelay: `${index * 150}ms`,
        animationFillMode: 'forwards'
    }}
  >
    <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-6 flex items-center gap-2">
      <span className="w-1 h-6 bg-[var(--color-primary)] rounded-full"></span>
      {title}
    </h3>
    {/* Fixed container size and relative positioning for Recharts */}
    <div className="h-72 w-full relative">
      {children}
    </div>
  </div>
);

const Analytics: React.FC<AnalyticsProps> = ({ exams }) => {
  if (exams.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-[50vh] text-center animate-fade-in">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Henüz Veri Yok</h2>
        <p className="text-gray-500 dark:text-gray-400">Analiz grafikleri için lütfen en az bir deneme sonucu ekleyin.</p>
      </div>
    );
  }

  const latest = exams[exams.length - 1];

  // 1. Data for Subject Breakdown Bar Chart
  const subjectDataFixed = [
    { name: 'Türkçe', net: latest.scores.turkish.net, full: 40 },
    { name: 'Matematik', net: latest.scores.math.net, full: 40 },
    { name: 'Sosyal', net: latest.scores.social.net, full: 20 },
    { name: 'Fen', net: latest.scores.science.net, full: 20 },
  ];

  // 2. Data for Pie Chart
  const pieData = [
    { name: 'Doğru', value: latest.totalCorrect, color: '#10b981' },
    { name: 'Yanlış', value: latest.totalIncorrect, color: '#ef4444' },
    { name: 'Boş', value: 120 - (latest.totalCorrect + latest.totalIncorrect), color: '#94a3b8' }, 
  ];

  // 3. Data for Trend Line Chart (Historical Progress per Subject)
  const trendData = exams.map(e => ({
    name: e.date.substring(5), // Show MM-DD
    Türkçe: e.scores.turkish.net,
    Matematik: e.scores.math.net,
    Fen: e.scores.science.net,
    Sosyal: e.scores.social.net
  }));

  // 4. Data for Radar Chart (Comparison with Average)
  const calculateAverage = (selector: (e: ExamResult) => number) => {
    const sum = exams.reduce((acc, curr) => acc + selector(curr), 0);
    return Number((sum / exams.length).toFixed(2));
  };

  const radarData = [
    { subject: 'Türkçe', A: latest.scores.turkish.net, B: calculateAverage(e => e.scores.turkish.net), fullMark: 40 },
    { subject: 'Matematik', A: latest.scores.math.net, B: calculateAverage(e => e.scores.math.net), fullMark: 40 },
    { subject: 'Fen', A: latest.scores.science.net, B: calculateAverage(e => e.scores.science.net), fullMark: 20 },
    { subject: 'Sosyal', A: latest.scores.social.net, B: calculateAverage(e => e.scores.social.net), fullMark: 20 },
  ];

  // Detailed Sub-subject data
  const scienceData = [
    { name: 'Fizik', net: latest.scores.science.subSubjects?.Physics.net || 0 },
    { name: 'Kimya', net: latest.scores.science.subSubjects?.Chemistry.net || 0 },
    { name: 'Biyoloji', net: latest.scores.science.subSubjects?.Biology.net || 0 },
  ];

  const socialData = [
    { name: 'Tarih', net: latest.scores.social.subSubjects?.History.net || 0 },
    { name: 'Coğrafya', net: latest.scores.social.subSubjects?.Geography.net || 0 },
    { name: 'Felsefe', net: latest.scores.social.subSubjects?.Philosophy.net || 0 },
    { name: 'Din K.', net: latest.scores.social.subSubjects?.Religion.net || 0 },
  ];

  return (
    <div className="space-y-8 pb-10">
      <div className="animate-fade-in">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Detaylı Performans Analizi</h2>
        <p className="text-gray-500 dark:text-gray-400 text-sm">Deneme sonuçlarınızın kapsamlı görselleştirmesi</p>
      </div>
      
      {/* Row 1: Trends & Radar */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard title="Ders Bazlı Gelişim Trendi" index={0}>
          <ResponsiveContainer width="99%" height="100%">
            <LineChart data={trendData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.2} vertical={false} />
              <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip 
                 contentStyle={{ backgroundColor: 'var(--color-surface)', borderRadius: '8px', border: '1px solid #333' }}
              />
              <Legend wrapperStyle={{ paddingTop: '20px' }} />
              <Line 
                type="monotone" 
                dataKey="Türkçe" 
                stroke="#3b82f6" 
                strokeWidth={3} 
                dot={{r: 4}} 
                activeDot={{r: 6}} 
                animationDuration={2000}
                animationEasing="ease-out"
              />
              <Line 
                type="monotone" 
                dataKey="Matematik" 
                stroke="#8b5cf6" 
                strokeWidth={3} 
                dot={{r: 4}} 
                activeDot={{r: 6}} 
                animationDuration={2200}
                animationEasing="ease-out"
              />
              <Line 
                type="monotone" 
                dataKey="Fen" 
                stroke="#10b981" 
                strokeWidth={2} 
                dot={false} 
                strokeDasharray="5 5" 
                animationDuration={2400}
                animationEasing="ease-out"
              />
              <Line 
                type="monotone" 
                dataKey="Sosyal" 
                stroke="#f97316" 
                strokeWidth={2} 
                dot={false} 
                strokeDasharray="5 5" 
                animationDuration={2600}
                animationEasing="ease-out"
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Yetkinlik Radarı (Son Deneme vs Ortalama)" index={1}>
          <ResponsiveContainer width="99%" height="100%">
            <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
              <PolarGrid opacity={0.4} />
              <PolarAngleAxis dataKey="subject" tick={{ fill: '#888888', fontSize: 12 }} />
              <PolarRadiusAxis angle={30} domain={[0, 'auto']} tick={false} axisLine={false} />
              <Radar
                name="Son Deneme"
                dataKey="A"
                stroke="var(--color-primary)"
                strokeWidth={3}
                fill="var(--color-primary)"
                fillOpacity={0.4}
                animationDuration={1500}
                animationEasing="ease-out"
              />
              <Radar
                name="Genel Ortalama"
                dataKey="B"
                stroke="#94a3b8"
                strokeWidth={2}
                fill="#94a3b8"
                fillOpacity={0.1}
                strokeDasharray="4 4"
                animationDuration={1500}
                animationEasing="ease-out"
              />
              <Legend />
              <Tooltip 
                contentStyle={{ backgroundColor: 'var(--color-surface)', borderRadius: '8px', border: 'none' }}
              />
            </RadarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Row 2: Breakdown & Pie */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard title="Son Deneme Net Dağılımı" index={2}>
          <ResponsiveContainer width="99%" height="100%">
            <BarChart data={subjectDataFixed} layout="vertical" margin={{ left: 0, right: 30 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} opacity={0.3} />
              <XAxis type="number" hide />
              <YAxis dataKey="name" type="category" width={80} stroke="#888888" fontSize={12} tickLine={false} axisLine={false}/>
              <Tooltip 
                cursor={{fill: 'transparent'}}
                contentStyle={{ backgroundColor: 'var(--color-surface)', borderRadius: '8px', border: 'none' }}
              />
              <Bar 
                dataKey="net" 
                fill="var(--color-primary)" 
                radius={[0, 4, 4, 0]} 
                barSize={24} 
                animationDuration={1500}
                animationEasing="ease-out"
              >
                 {subjectDataFixed.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index % 2 === 0 ? 'var(--color-primary)' : 'var(--color-primary-hover)'} />
                 ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Genel Soru Dağılımı" index={3}>
          <ResponsiveContainer width="99%" height="100%">
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={90}
                paddingAngle={5}
                dataKey="value"
                stroke="none"
                animationDuration={1500}
                animationEasing="ease-out"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip 
                 contentStyle={{ backgroundColor: 'var(--color-surface)', borderRadius: '8px', border: 'none' }}
              />
              <Legend verticalAlign="middle" align="right" layout="vertical" iconType="circle" />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Row 3: Sub Subjects */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard title="Fen Bilimleri Detayı" index={4}>
          <ResponsiveContainer width="99%" height="100%">
            <BarChart data={scienceData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.3} />
              <XAxis dataKey="name" stroke="#888888" tickLine={false} axisLine={false} />
              <YAxis hide />
              <Tooltip cursor={{fill: 'transparent'}} contentStyle={{ backgroundColor: 'var(--color-surface)', borderRadius: '8px', border: 'none' }}/>
              <Bar 
                dataKey="net" 
                fill="#8b5cf6" 
                radius={[6, 6, 0, 0]} 
                barSize={40} 
                animationDuration={1500}
                animationEasing="ease-out"
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Sosyal Bilimler Detayı" index={5}>
          <ResponsiveContainer width="99%" height="100%">
            <BarChart data={socialData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.3} />
              <XAxis dataKey="name" stroke="#888888" tickLine={false} axisLine={false} />
              <YAxis hide />
              <Tooltip cursor={{fill: 'transparent'}} contentStyle={{ backgroundColor: 'var(--color-surface)', borderRadius: '8px', border: 'none' }}/>
              <Bar 
                dataKey="net" 
                fill="#f97316" 
                radius={[6, 6, 0, 0]} 
                barSize={40} 
                animationDuration={1500}
                animationEasing="ease-out"
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </div>
  );
};

export default Analytics;