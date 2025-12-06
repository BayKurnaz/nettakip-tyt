import React, { useState, useEffect, useRef } from 'react';
import { ExamResult, ChatMessage } from '../types';
import { initializeChat, sendMessageToAI } from '../services/geminiService';
import { Send, Bot, User, Sparkles, Loader2, AlertTriangle, BarChart2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface AIChatProps {
  exams: ExamResult[];
}

const AIChat: React.FC<AIChatProps> = ({ exams }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    if (!initialized && exams.length > 0) {
      const startChat = async () => {
        try {
          await initializeChat(exams);
          setMessages([
            {
              role: 'model',
              text: "Merhaba! Ben senin yapay zeka sınav koçunum. Deneme sonuçlarını inceledim. Gelişimini konuşmak, eksiklerini belirlemek veya motivasyon için hazırım.\n\n**Şunları yapabilirim:**\n- Son denemeni detaylı analiz etmek\n- Eksik konularını belirlemek\n- Haftalık çalışma tavsiyesi vermek",
              timestamp: Date.now()
            }
          ]);
          setInitialized(true);
        } catch (err) {
          console.error(err);
          setError("AI bağlantısı kurulamadı. API Key eksik olabilir.");
        }
      };
      startChat();
    }
  }, [exams, initialized]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async (textToSend: string = input) => {
    if (!textToSend.trim() || loading) return;

    const userMsg: ChatMessage = { role: 'user', text: textToSend, timestamp: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);
    setError(null);

    try {
      const responseText = await sendMessageToAI(textToSend);
      const aiMsg: ChatMessage = { role: 'model', text: responseText || "Bir hata oluştu, cevap alamadım.", timestamp: Date.now() };
      setMessages(prev => [...prev, aiMsg]);
    } catch (err) {
      setError("Mesaj gönderilemedi. Lütfen tekrar deneyin.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const SuggestionChip = ({ text, onClick }: { text: string, onClick?: () => void }) => (
    <button
      onClick={onClick || (() => setInput(text))}
      className="text-xs md:text-sm bg-white dark:bg-slate-700 border border-gray-200 dark:border-slate-600 hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] text-gray-600 dark:text-gray-300 px-4 py-2 rounded-xl transition-all whitespace-nowrap shadow-sm"
    >
      {text}
    </button>
  );

  if (exams.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-center p-6">
        <div className="w-20 h-20 bg-gray-100 dark:bg-slate-800 rounded-full flex items-center justify-center mb-4 animate-bounce">
          <Bot size={40} className="text-gray-400" />
        </div>
        <h3 className="text-xl font-bold text-gray-800 dark:text-white">Veri Bulunamadı</h3>
        <p className="text-gray-500 dark:text-gray-400 max-w-sm mt-2">
          Yapay zeka analizi yapabilmek için önce en az bir deneme sonucu eklemelisin.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 overflow-hidden relative">

      {/* Header */}
      <div className="p-4 border-b border-gray-100 dark:border-slate-700 flex items-center justify-between bg-gray-50/50 dark:bg-slate-800/50 backdrop-blur-sm z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-[var(--color-primary)] to-purple-500 flex items-center justify-center text-white shadow-lg shadow-purple-500/20">
            <Sparkles size={20} />
          </div>
          <div>
            <h2 className="font-bold text-gray-900 dark:text-white">AI Performans Koçu</h2>
            <p className="text-xs text-green-500 flex items-center gap-1 font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
              Aktif
            </p>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6 scroll-smooth bg-gray-50/30 dark:bg-slate-900/30" ref={scrollRef}>
        {error && (
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900 text-red-600 dark:text-red-400 p-3 rounded-xl flex items-center gap-2 text-sm">
            <AlertTriangle size={16} /> {error}
          </div>
        )}

        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex items-start gap-3 animate-fade-in ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
          >
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-sm ${
                msg.role === 'user'
                  ? 'bg-[var(--color-primary)] text-white'
                  : 'bg-white dark:bg-slate-700 text-[var(--color-primary)] border border-gray-100 dark:border-slate-600'
              }`}
            >
              {msg.role === 'user' ? <User size={16} /> : <Bot size={18} />}
            </div>

            {/* 🔧 FIXED: ReactMarkdown wrapper eklendi */}
            <div
              className={`max-w-[85%] rounded-2xl px-5 py-3 text-sm leading-relaxed shadow-sm ${
                msg.role === 'user'
                  ? 'bg-[var(--color-primary)] text-white rounded-tr-none shadow-[var(--color-primary)]/20'
                  : 'bg-white dark:bg-slate-700 text-gray-800 dark:text-gray-100 rounded-tl-none border border-gray-100 dark:border-slate-600'
              }`}
            >
              <div className="prose dark:prose-invert max-w-none prose-sm prose-p:my-2 prose-ul:my-1 prose-li:my-0 prose-headings:text-[var(--color-primary)] prose-strong:text-[var(--color-primary)]">
                <ReactMarkdown>
                  {msg.text}
                </ReactMarkdown>
              </div>
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-3 text-gray-400 text-sm ml-12 animate-pulse">
            <div className="flex space-x-1">
              <div className="w-2 h-2 bg-gray-300 dark:bg-slate-600 rounded-full animate-bounce"></div>
              <div className="w-2 h-2 bg-gray-300 dark:bg-sate-600 rounded-full animate-bounce"></div>
              <div className="w-2 h-2 bg-gray-300 dark:bg-slate-600 rounded-full animate-bounce"></div>
            </div>
            <span className="text-xs font-medium opacity-70">Analiz ediliyor...</span>
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="p-4 bg-white dark:bg-slate-800 border-t border-gray-100 dark:border-slate-700 shadow-[0_-5px_20px_-10px_rgba(0,0,0,0.05)]">
        <div className="flex gap-2 mb-4 overflow-x-auto pb-1 scrollbar-hide">
          <button
            onClick={() =>
              handleSend(
                "Son denememi (Tarih: " +
                  exams[exams.length - 1].date +
                  ") detaylı analiz et. Hangi derslerde düşüş veya artış var? Beni sertçe eleştir ama motive de et."
              )
            }
            className="flex items-center gap-2 text-xs md:text-sm bg-purple-50 dark:bg-purple-900/20 border border-purple-100 dark:border-purple-800 text-purple-700 dark:text-purple-300 px-4 py-2 rounded-xl hover:bg-purple-100 dark:hover:bg-purple-900/40 transition-all whitespace-nowrap"
          >
            <BarChart2 size={16} /> Son Denemeyi Analiz Et
          </button>

          <SuggestionChip text="Fizik netlerimi nasıl artırırım?" />
          <SuggestionChip text="Motivasyonum düştü, ne yapmalıyım?" />
        </div>

        <div className="flex gap-3 relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Koçuna bir soru sor..."
            className="flex-1 bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-2xl px-5 py-4 text-gray-900 dark:text-white focus:ring-2 focus:ring-[var(--color-primary)] outline-none transition-shadow"
          />

          <button
            onClick={() => handleSend()}
            disabled={loading || !input.trim()}
            className="bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] disabled:opacity-50 disabled:cursor-not-allowed text-white w-14 rounded-2xl flex items-center justify-center transition-all shadow-lg hover:shadow-[var(--color-primary)]/30 transform active:scale-95"
          >
            <Send size={22} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default AIChat;
