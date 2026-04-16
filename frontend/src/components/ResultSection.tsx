'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RefreshCcw, Share2, Download, CheckCircle2, XCircle, ChevronDown, ChevronUp } from 'lucide-react';

interface AttemptResult {
  score: number;
  total: number;
  percentage: number;
  results: {
    question_index: number;
    question: string;
    user_answer: string;
    correct_answer: string;
    is_correct: boolean;
    explanation: string;
  }[];
}

interface ResultSectionProps {
  attemptData: AttemptResult;
  onRetake: () => void;
}

export default function ResultSection({ attemptData, onRetake }: ResultSectionProps) {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

  const radius = 60;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (attemptData.percentage / 100) * circumference;

  return (
    <div className="w-full max-w-4xl mx-auto pb-20 pt-8">
      
      {/* Top Banner & Score */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-panel rounded-[2rem] p-8 md:p-12 mb-8 flex flex-col md:flex-row items-center justify-between gap-10"
      >
        <div className="flex-1 text-center md:text-left space-y-4">
          <span className="bg-[var(--color-success)]/10 border border-[var(--color-success)]/30 text-[var(--color-success)] px-4 py-1.5 rounded-full text-sm font-bold tracking-widest uppercase">
            {attemptData.percentage >= 80 ? 'Excellent Performance!' : attemptData.percentage >= 60 ? 'Good Job!' : 'Keep Practicing'}
          </span>
          <h2 className="text-4xl md:text-5xl font-black font-[var(--font-space)] mt-4">
            Quiz Completed
          </h2>
          <p className="text-[var(--color-on-surface-variant)] text-lg">
            You successfully finished the assessment.
          </p>
          
          <div className="flex flex-wrap gap-4 pt-4 justify-center md:justify-start">
            <button onClick={onRetake} className="btn-primary flex items-center gap-2">
              <RefreshCcw className="w-4 h-4" /> Retake Quiz
            </button>
            <button className="btn-ghost flex items-center gap-2">
              <Share2 className="w-4 h-4" /> Share
            </button>
          </div>
        </div>

        {/* Circular Progress */}
        <div className="relative w-48 h-48 flex items-center justify-center shrink-0">
          <svg className="transform -rotate-90 w-full h-full drop-shadow-[0_0_15px_rgba(186,158,255,0.4)]">
            <circle
              cx="96"
              cy="96"
              r={radius}
              stroke="var(--color-surface-highest)"
              strokeWidth="12"
              fill="transparent"
            />
            <motion.circle
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset }}
              transition={{ duration: 1.5, ease: "easeOut" }}
              cx="96"
              cy="96"
              r={radius}
              stroke="url(#gradient)"
              strokeWidth="12"
              fill="transparent"
              strokeDasharray={circumference}
              strokeLinecap="round"
            />
            <defs>
              <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="var(--color-primary)" />
                <stop offset="100%" stopColor="var(--color-tertiary)" />
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute flex flex-col items-center">
            <span className="text-4xl font-black font-[var(--font-space)] text-gradient">{attemptData.percentage}%</span>
            <span className="text-sm font-bold text-[var(--color-on-surface-variant)]">{attemptData.score} / {attemptData.total}</span>
          </div>
        </div>
      </motion.div>

      {/* Review Section */}
      <h3 className="text-2xl font-[var(--font-space)] font-bold mb-6 text-gradient inline-block">Review Answers</h3>
      
      <div className="space-y-4">
        {attemptData.results.map((res, idx) => (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            key={idx}
            className={`glass-panel rounded-2xl overflow-hidden border-t-2 ${res.is_correct ? 'border-t-[var(--color-success)]' : 'border-t-[var(--color-error)]'}`}
          >
            <div 
              className="p-6 cursor-pointer hover:bg-[var(--color-surface-bright)]/30 transition-colors flex items-start gap-4"
              onClick={() => setExpandedIndex(expandedIndex === idx ? null : idx)}
            >
              <div className="mt-1 flex-shrink-0">
                {res.is_correct ? (
                  <CheckCircle2 className="w-6 h-6 text-[var(--color-success)] drop-shadow-[0_0_8px_rgba(34,197,94,0.6)]" />
                ) : (
                  <XCircle className="w-6 h-6 text-[var(--color-error)] drop-shadow-[0_0_8px_rgba(255,110,132,0.6)]" />
                )}
              </div>
              <div className="flex-1">
                <span className="text-xs font-bold text-[var(--color-outline-variant)] uppercase tracking-wider mb-2 block">Question {idx + 1}</span>
                <p className="font-[var(--font-manrope)] text-lg leading-relaxed text-white">{res.question}</p>
              </div>
              <div className="text-[var(--color-outline)] ml-4">
                {expandedIndex === idx ? <ChevronUp /> : <ChevronDown />}
              </div>
            </div>

            <AnimatePresence>
              {expandedIndex === idx && (
                <motion.div 
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="bg-[var(--color-surface-lowest)]/50 border-t border-[var(--color-outline-variant)]/30 p-6 pl-16 space-y-4"
                >
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="bg-[var(--color-surface-high)] rounded-xl p-4 border border-[var(--color-outline-variant)]/20">
                      <p className="text-xs font-bold text-[var(--color-on-surface-variant)] uppercase tracking-widest mb-2">Your Answer</p>
                      <p className={`font-medium ${res.is_correct ? 'text-[var(--color-success)]' : 'text-[var(--color-error)]'}`}>
                        {res.user_answer || <span className="italic opacity-60">No answer provided</span>}
                      </p>
                    </div>
                    {/* Only show correct answer block if they got it wrong, or if it's a short answer (to see the model answer) */}
                    {(!res.is_correct || res.user_answer.length > 50) && (
                      <div className="bg-[rgba(34,197,94,0.05)] rounded-xl p-4 border border-[var(--color-success)]/20">
                        <p className="text-xs font-bold text-[var(--color-success)] uppercase tracking-widest mb-2 opacity-80">Correct Answer</p>
                        <p className="font-medium text-white">{res.correct_answer}</p>
                      </div>
                    )}
                  </div>
                  
                  {res.explanation && (
                    <div className="mt-4 p-4 rounded-xl border border-[var(--color-primary)]/20 bg-[rgba(186,158,255,0.02)]">
                      <p className="text-sm text-[var(--color-primary)] font-bold mb-1">Explanation</p>
                      <p className="text-sm text-white/80">{res.explanation}</p>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        ))}
      </div>

    </div>
  );
}
