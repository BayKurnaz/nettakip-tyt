import React, { useState, useEffect } from 'react';
import { ThemeProvider } from './components/ThemeContext';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import AddExam from './pages/AddExam';
import AIChat from './pages/AIChat';
import History from './pages/History';
import Analytics from './pages/Analytics';
import StudyPlan from './pages/StudyPlan';
import { ExamResult } from './types';
import { getExams, saveExam, deleteExam, saveExamsList } from './services/storageService';

const AppContent: React.FC = () => {
  const [page, setPage] = useState('dashboard');
  const [exams, setExams] = useState<ExamResult[]>([]);

  useEffect(() => {
    setExams(getExams());
  }, []);

  const handleSaveExam = (exam: ExamResult) => {
    saveExam(exam);
    setExams(getExams());
    setPage('dashboard');
  };

  const handleDeleteExam = (id: string) => {
    if (confirm('Bu denemeyi silmek istediğine emin misin?')) {
      deleteExam(id);
      setExams(getExams());
    }
  };

  const handleReorder = (newExams: ExamResult[]) => {
    saveExamsList(newExams);
    setExams(newExams);
  };

  const renderPage = () => {
    switch (page) {
      case 'dashboard':
        return <Dashboard exams={exams} onNavigate={setPage} />;
      case 'add-exam':
        return <AddExam onSave={handleSaveExam} onCancel={() => setPage('dashboard')} />;
      case 'ai-coach':
        return <AIChat exams={exams} />;
      case 'history':
        return <History exams={exams} onDelete={handleDeleteExam} onReorder={handleReorder} />;
      case 'analytics':
        return <Analytics exams={exams} />;
      case 'study-plan':
        return <StudyPlan exams={exams} />;
      default:
        return <Dashboard exams={exams} onNavigate={setPage} />;
    }
  };

  return (
    <Layout currentPage={page} onNavigate={setPage}>
      {renderPage()}
    </Layout>
  );
};

const App: React.FC = () => {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
};

export default App;