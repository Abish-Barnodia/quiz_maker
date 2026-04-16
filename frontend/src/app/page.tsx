'use client';

import React, { useState } from 'react';
import { Bot, LibraryBig } from 'lucide-react';
import UploadSection, { QuizConfig } from '@/components/UploadSection';
import QuizSection from '@/components/QuizSection';
import ResultSection from '@/components/ResultSection';
import Loader from '@/components/Loader';
import { uploadPDF, processPDF, runOCR, generateQuiz, submitQuizAttempt } from '@/lib/api';

type AppState = 'UPLOAD' | 'PROCESSING' | 'QUIZ' | 'RESULT';

export default function Home() {
  const [appState, setAppState] = useState<AppState>('UPLOAD');
  const [statusText, setStatusText] = useState('Initializing...');
  
  const [currentQuiz, setCurrentQuiz] = useState<any>(null);
  const [attemptData, setAttemptData] = useState<any>(null);

  const startProcessing = async (file: File, config: QuizConfig) => {
    try {
      setAppState('PROCESSING');
      
      setStatusText('Uploading secure document...');
      const uploadRes = await uploadPDF(file);
      const fileId = uploadRes.file_id;

      setStatusText('Extracting text and structure...');
      await processPDF(fileId);

      setStatusText('Running Vision AI on diagrams...');
      await runOCR(fileId);

      setStatusText('Generating intelligent questions...');
      const quizRes = await generateQuiz(
        fileId, 
        config.numQuestions, 
        config.difficulty, 
        config.types
      );

      setCurrentQuiz({
        ...quizRes,
        questions: quizRes.questions || []
      });
      
      setAppState('QUIZ');
    } catch (error: any) {
      console.error(error);
      alert('An error occurred during processing: ' + (error.response?.data?.detail || error.message));
      setAppState('UPLOAD');
    }
  };

  const handeQuizSubmit = async (answers: Record<string, string>) => {
    try {
      setAppState('PROCESSING');
      setStatusText('Analyzing performance...');
      
      if (!currentQuiz?.quiz_id) {
        throw new Error("Missing Quiz ID");
      }

      const res = await submitQuizAttempt(currentQuiz.quiz_id, answers);
      setAttemptData(res);
      setAppState('RESULT');
    } catch (error: any) {
      console.error(error);
      alert('Failed to submit quiz.');
      setAppState('QUIZ');
    }
  };

  const resetApp = () => {
    setAppState('UPLOAD');
    setCurrentQuiz(null);
    setAttemptData(null);
  };

  return (
    <main className="min-h-screen relative overflow-hidden bg-[var(--color-surface)]">
      {/* Background Ambient Glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-[var(--color-primary)]/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-[var(--color-tertiary)]/10 blur-[120px] pointer-events-none" />

      {/* Top Navigation Frame */}
      <nav className="w-full border-b border-[var(--color-outline-variant)]/30 backdrop-blur-md bg-[var(--color-surface)]/80 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div 
            className="flex items-center gap-3 cursor-pointer"
            onClick={resetApp}
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[var(--color-primary)] to-[var(--color-primary-dim)] flex items-center justify-center shadow-[0_0_15px_rgba(186,158,255,0.4)]">
              <Bot className="w-6 h-6 text-[#0d0d18]" />
            </div>
            <span className="font-[var(--font-space)] font-bold text-xl tracking-wide">QuizGen<span className="text-[var(--color-primary)]">AI</span></span>
          </div>

          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-[var(--color-on-surface-variant)]">
            <button onClick={resetApp} className="hover:text-white transition-colors">Home</button>
            <button className="hover:text-white transition-colors">My Quizzes</button>
            <button className="hover:text-white transition-colors">History</button>
          </div>

          <div className="flex items-center gap-4">
            <button className="w-10 h-10 rounded-full bg-[var(--color-surface-high)] border border-[var(--color-outline-variant)]/40 flex items-center justify-center hover:border-[var(--color-primary)]/50 transition-colors">
              <LibraryBig className="w-5 h-5 text-[var(--color-primary)]" />
            </button>
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 border-2 border-[var(--color-surface)] shadow-[0_0_0_1px_rgba(186,158,255,0.3)]"></div>
          </div>
        </div>
      </nav>

      <div className="p-6 md:p-12 relative z-10">
        {appState === 'UPLOAD' && <UploadSection onStartProcess={startProcessing} />}
        {appState === 'PROCESSING' && <Loader statusText={statusText} />}
        {appState === 'QUIZ' && currentQuiz && <QuizSection quiz={currentQuiz} onSubmit={handeQuizSubmit} />}
        {appState === 'RESULT' && attemptData && <ResultSection attemptData={attemptData} onRetake={resetApp} />}
      </div>
    </main>
  );
}
