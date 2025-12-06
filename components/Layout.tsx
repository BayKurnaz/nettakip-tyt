import React, { useState, useEffect } from 'react';
import { useTheme } from './ThemeContext';
import { 
  LayoutDashboard, 
  PlusCircle, 
  History, 
  LineChart, 
  Bot, 
  Settings, 
  Menu, 
  X,
  Sun,
  Moon,
  ClipboardList,
  Quote
} from 'lucide-react';
import { COLOR_THEMES } from '../constants';
import { ThemeColor } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  currentPage: string;
  onNavigate: (page: string) => void;
}

const QUOTES = [
  { text: "En uzun yolculuklar bile tek bir adımla başlar.", author: "Lao Tzu" },
  { text: "Başarı, her gün tekrarlanan küçük çabaların toplamıdır.", author: "Robert Collier" },
  { text: "Gelecek, rüyalarının güzelliğine inananlarındır.", author: "Eleanor Roosevelt" },
  { text: "Yüzünü güneşe çevirirsen gölgeler arkanda kalır.", author: "Yeni Zelanda Atasözü" },
  { text: "Taşı delen suyun gücü değil, damlaların sürekliliğidir.", author: "Latin Atasözü" },
  { text: "Bilginin efendisi olmak için çalışmanın kölesi olmalısın.", author: "Balzac" },
  { text: "Hiçbir şey zor değildir, yeter ki onu küçük parçalara ayırmayı bil.", author: "Henry Ford" },
  { text: "Dünle beraber gitti cancağızım, ne kadar söz varsa düne ait. Şimdi yeni şeyler söylemek lazım.", author: "Mevlana" },
  { text: "Zafer, zafer benimdir diyebilenindir.", author: "Mustafa Kemal Atatürk" },
  { text: "Ağaç ne kadar yüksek olursa olsun, yaprakları yere düşer.", author: "Çin Atasözü" },
  { text: "Eğitim, dünyayı değiştirmek için kullanabileceğiniz en güçlü silahtır.", author: "Nelson Mandela" },
  { text: "Hata yapmaktan korkma, denememekten kork.", author: "Anonim" },
  { text: "Yavaş gitmekten korkma, yerinde saymaktan kork.", author: "Çin Atasözü" },
  { text: "Düşmek değil, kalkmamak yenilgidir.", author: "Mary Pickford" },
  { text: "İlim Çin'de de olsa gidip alınız.", author: "Hz. Muhammed (S.A.V)" },
  { text: "Emek olmadan yemek olmaz.", author: "Türk Atasözü" },
  { text: "Çalışan demir pas tutmaz.", author: "Türk Atasözü" },
  { text: "Nereye gideceğini bilmiyorsan, hangi yoldan gittiğinin bir önemi yoktur.", author: "Lewis Carroll" },
  { text: "Büyük başarılar, sabırla geçen zamanın meyvesidir.", author: "Anonim" },
  { text: "Bir mıh bir nalı, bir nal bir atı, bir at bir yiğidi, bir yiğit bir vatanı kurtarır.", author: "Cengiz Han" }
];

const Layout: React.FC<LayoutProps> = ({ children, currentPage, onNavigate }) => {
  const { isDark, toggleDark, colorTheme, setColorTheme } = useTheme();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [randomQuote, setRandomQuote] = useState(QUOTES[0]);

  // Update quote on mount and page change
  useEffect(() => {
    const randomIndex = Math.floor(Math.random() * QUOTES.length);
    setRandomQuote(QUOTES[randomIndex]);
  }, [currentPage]);

  const NavItem = ({ page, icon: Icon, label }: { page: string; icon: any; label: string }) => (
    <button
      onClick={() => {
        onNavigate(page);
        setIsSidebarOpen(false);
      }}
      className={`flex items-center space-x-3 w-full p-2.5 rounded-lg transition-all duration-200 text-sm ${
        currentPage === page
          ? 'bg-[var(--color-primary)] text-white shadow-md'
          : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-800'
      }`}
    >
      <Icon size={18} />
      <span className="font-medium">{label}</span>
    </button>
  );

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900 transition-colors duration-300 flex overflow-hidden">
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`fixed lg:static inset-y-0 left-0 z-50 w-60 bg-white dark:bg-slate-800 border-r border-gray-200 dark:border-slate-700 transform ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 transition-transform duration-300 flex flex-col shadow-lg lg:shadow-none`}>
        <div className="p-4 flex items-center justify-between border-b border-gray-100 dark:border-slate-700/50">
          <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-[var(--color-primary)] to-purple-500">
            NetTakip TYT
          </h1>
          <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden text-gray-500">
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          <NavItem page="dashboard" icon={LayoutDashboard} label="Özet Paneli" />
          <NavItem page="add-exam" icon={PlusCircle} label="Deneme Ekle" />
          <NavItem page="study-plan" icon={ClipboardList} label="Çalışma Programı" />
          <NavItem page="history" icon={History} label="Geçmiş" />
          <NavItem page="analytics" icon={LineChart} label="Detaylı Analiz" />
          <NavItem page="ai-coach" icon={Bot} label="AI Koçum" />
        </nav>

        <div className="p-4 border-t border-gray-200 dark:border-slate-700 space-y-3 bg-gray-50/50 dark:bg-slate-800/50">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-gray-500 dark:text-gray-400">Tema</span>
            <button
              onClick={toggleDark}
              className="p-1.5 rounded-full hover:bg-gray-200 dark:hover:bg-slate-600 transition-colors text-[var(--color-primary)]"
            >
              {isDark ? <Sun size={18} /> : <Moon size={18} />}
            </button>
          </div>
          
          <div>
            <span className="text-[10px] font-medium text-gray-400 dark:text-gray-500 block mb-2 uppercase tracking-wider">Renk Paleti</span>
            <div className="flex justify-between gap-1">
              {(Object.keys(COLOR_THEMES) as ThemeColor[]).map((color) => (
                <button
                  key={color}
                  onClick={() => setColorTheme(color)}
                  className={`w-5 h-5 rounded-full transition-transform hover:scale-110 border-[1.5px] ${
                    colorTheme === color ? 'border-gray-900 dark:border-white scale-110' : 'border-transparent'
                  }`}
                  style={{ backgroundColor: COLOR_THEMES[color].primary }}
                  aria-label={`Select ${color} theme`}
                />
              ))}
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden relative">
        {/* Mobile Header */}
        <header className="lg:hidden h-14 bg-white dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700 flex items-center px-4 justify-between z-30 shrink-0">
          <button onClick={() => setIsSidebarOpen(true)} className="text-gray-600 dark:text-gray-300">
            <Menu size={20} />
          </button>
          <span className="font-bold text-gray-800 dark:text-white text-sm">NetTakip TYT</span>
          <div className="w-5" /> {/* Spacer */}
        </header>

        <div className="flex-1 overflow-y-auto scroll-smooth">
          <div className="p-3 lg:p-5 pb-20 max-w-7xl mx-auto w-full animate-fade-in flex flex-col min-h-full">
            <div className="flex-1">
              {children}
            </div>

            {/* Motivational Quote Footer */}
            <div className="mt-12 pt-8 border-t border-gray-200 dark:border-slate-700/50 flex flex-col items-center text-center opacity-80 hover:opacity-100 transition-opacity select-none group">
              <Quote size={20} className="text-[var(--color-primary)] mb-2 opacity-50 group-hover:scale-110 transition-transform" />
              <p className="text-sm font-serif italic text-gray-700 dark:text-gray-300 max-w-2xl leading-relaxed">
                "{randomQuote.text}"
              </p>
              <span className="text-xs font-bold text-gray-500 dark:text-gray-500 mt-2 uppercase tracking-widest">
                — {randomQuote.author}
              </span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Layout;