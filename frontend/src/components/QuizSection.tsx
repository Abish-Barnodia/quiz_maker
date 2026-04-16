'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Clock, ChevronLeft, ChevronRight, CheckCircle2 } from 'lucide-react';

interface Question {
  type: string;
  question: string;
  options: string[];
  answer: string;
}

interface QuizData {
  quiz_id: string;
  title: string;
  questions: Question[];
  difficulty: string;
}

interface QuizSectionProps {
  quiz: QuizData;
  onSubmit: (answers: Record<string, string>) => void;
}

export default function QuizSection({ quiz, onSubmit }: QuizSectionProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  
  // Format MM:SS for a fake timer, or just show --:--
  const activeQuestion = quiz.questions[currentIndex];
  
  const handleOptionSelect = (option: string) => {
    setAnswers(prev => ({ ...prev, [currentIndex.toString()]: option }));
  };

  const isAnswered = (idx: number) => {
    return answers[idx.toString()] !== undefined && answers[idx.toString()].trim() !== '';
  };

  return (
    <div className="w-full max-w-7xl mx-auto flex flex-col md:flex-row gap-8 pb-20">
      
      {/* Left Sidebar - Navigator */}
      <motion.div 
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="w-full md:w-80 glass-panel rounded-3xl p-6 h-fit sticky top-8 flex-shrink-0"
      >
        <div className="flex items-center justify-between mb-8">
          <div>
            <h3 className="font-[var(--font-space)] font-bold text-lg leading-tight blur-none text-gradient px-1">Navigator</h3>
            <p className="text-xs text-[var(--color-on-surface-variant)] mt-1 px-1">{quiz.questions.length} Questions</p>
          </div>
          <div className="bg-[var(--color-surface-highest)]/80 text-[var(--color-primary)] px-3 py-1.5 rounded-full text-xs font-bold border border-[var(--color-outline-variant)]/30 flex items-center gap-1.5 shadow-[0_0_15px_rgba(186,158,255,0.15)]">
            <Clock className="w-3.5 h-3.5" /> 45:00
          </div>
        </div>

        <div className="grid grid-cols-5 gap-3">
          {quiz.questions.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentIndex(idx)}
              className={`
                w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300
                ${currentIndex === idx 
                  ? 'bg-[var(--color-primary)] text-[#0d0d18] shadow-[0_0_15px_rgba(186,158,255,0.6)] scale-110' 
                  : isAnswered(idx)
                    ? 'bg-[var(--color-surface-highest)] border-2 border-[var(--color-success)] text-[var(--color-success)]' 
                    : 'bg-[var(--color-surface-low)] border border-[var(--color-outline-variant)]/40 text-[var(--color-on-surface-variant)] hover:border-[var(--color-primary)]/50'
                }
              `}
            >
              {idx + 1}
            </button>
          ))}
        </div>
        
        <div className="mt-8 pt-6 border-t border-[var(--color-outline-variant)]/30 flex justify-center">
          <button 
            onClick={() => onSubmit(answers)}
            className="btn-ghost w-full hover:bg-[var(--color-primary)] hover:text-black hover:border-transparent"
          >
            Submit Exam
          </button>
        </div>
      </motion.div>

      {/* Main Area */}
      <motion.div 
        key={currentIndex}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex-1 space-y-6"
      >
        <div className="flex items-center justify-between">
          <div className="flex gap-3 items-center">
            <span className="text-[var(--color-primary)] font-bold text-sm tracking-widest uppercase">QUESTION {currentIndex + 1}</span>
            <span className="bg-[var(--color-surface-highest)] border border-[var(--color-outline-variant)]/30 text-[var(--color-on-surface-variant)] text-xs px-2 py-0.5 rounded-full capitalize">
              {activeQuestion.type.replace('_', ' ')}
            </span>
          </div>
          <span className="bg-[var(--color-primary)]/10 text-[var(--color-primary-dim)] text-xs font-bold px-2.5 py-1 rounded capitalize">
            {quiz.difficulty}
          </span>
        </div>

        <div className="glass-panel rounded-3xl p-8 md:p-10 min-h-[400px] flex flex-col">
          <h2 className="text-2xl md:text-3xl font-[var(--font-space)] leading-normal mb-8">
            {activeQuestion.question}
          </h2>

          <div className="mt-auto space-y-4">
            {activeQuestion.type === 'short_answer' ? (
              <textarea 
                value={answers[currentIndex.toString()] || ''}
                onChange={e => handleOptionSelect(e.target.value)}
                placeholder="Type your answer here..."
                className="w-full bg-[var(--color-surface-lowest)] border border-[var(--color-outline-variant)] rounded-2xl p-6 min-h-[150px] text-lg focus:outline-none focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)]/50 transition-all text-white placeholder-[var(--color-on-surface-variant)]/50 resize-none"
              />
            ) : (
              <div className="grid gap-4 w-full">
                {activeQuestion.options.map((opt, i) => {
                  const selected = answers[currentIndex.toString()] === opt;
                  return (
                    <button
                      key={i}
                      onClick={() => handleOptionSelect(opt)}
                      className={`
                        w-full text-left p-6 rounded-2xl border transition-all duration-300 flex items-center gap-4 group
                        ${selected 
                          ? 'bg-[var(--color-primary)]/10 border-[var(--color-primary)] shadow-[0_0_20px_rgba(186,158,255,0.15)]' 
                          : 'bg-[var(--color-surface-highest)]/40 border-[var(--color-outline-variant)]/40 hover:border-[var(--color-primary)]/50 hover:bg-[var(--color-surface-highest)]'
                        }
                      `}
                    >
                      <div className={`
                        w-6 h-6 rounded-full flex-shrink-0 border flex items-center justify-center transition-colors
                        ${selected ? 'border-[var(--color-primary)]' : 'border-[var(--color-outline-variant)] group-hover:border-[var(--color-primary)]/50'}
                      `}>
                        {selected && <div className="w-3 h-3 bg-[var(--color-primary)] rounded-full shadow-[0_0_8px_rgba(186,158,255,0.8)]" />}
                      </div>
                      <span className={`text-lg font-[var(--font-manrope)] ${selected ? 'text-white' : 'text-[var(--color-on-surface-variant)] group-hover:text-white'}`}>
                        {opt}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Bottom Nav */}
        <div className="flex justify-between items-center mt-6">
          <button 
            disabled={currentIndex === 0}
            onClick={() => setCurrentIndex(c => c - 1)}
            className="btn-ghost flex items-center gap-2 disabled:opacity-20"
          >
            <ChevronLeft className="w-5 h-5" /> Previous
          </button>
          
          <button 
            onClick={() => {
              if (currentIndex === quiz.questions.length - 1) {
                onSubmit(answers);
              } else {
                setCurrentIndex(c => c + 1);
              }
            }}
            className="btn-primary flex items-center gap-2"
          >
            {currentIndex === quiz.questions.length - 1 ? 'Finish' : 'Next'} <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </motion.div>
    </div>
  );
}
