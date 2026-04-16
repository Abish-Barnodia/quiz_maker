'use client';

import React, { useState, useRef } from 'react';
import { UploadCloud, FileType, CheckCircle2, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';

interface UploadSectionProps {
  onStartProcess: (file: File, config: QuizConfig) => void;
}

export interface QuizConfig {
  numQuestions: number;
  difficulty: string;
  types: string[];
}

export default function UploadSection({ onStartProcess }: UploadSectionProps) {
  const [file, setFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [config, setConfig] = useState<QuizConfig>({
    numQuestions: 15,
    difficulty: 'medium',
    types: ['mcq', 'true_false', 'short_answer']
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      if (droppedFile.type === 'application/pdf') {
        setFile(droppedFile);
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const toggleType = (type: string) => {
    setConfig(prev => {
      const types = prev.types.includes(type) 
        ? prev.types.filter(t => t !== type)
        : [...prev.types, type];
      return { ...prev, types: types.length ? types : ['mcq'] };
    });
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-12 pb-20">
      <div className="text-center space-y-4 pt-10">
        <motion.h1 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-5xl md:text-6xl font-black font-[var(--font-space)] tracking-tight"
        >
          <span className="text-gradient">PDF to Quiz Generator</span>
        </motion.h1>
        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="text-[var(--color-on-surface-variant)] text-lg md:text-xl max-w-2xl mx-auto font-[var(--font-manrope)]"
        >
          Upload any PDF and instantly generate AI-powered quiz questions from both text and diagrams.
        </motion.p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Col: Upload Zone */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-7 glass-panel rounded-3xl p-8"
        >
          <div 
            className={`
              relative border-2 border-dashed rounded-2xl p-12 text-center transition-all duration-300
              flex flex-col items-center justify-center min-h-[300px] cursor-pointer
              ${dragActive ? 'border-[var(--color-primary)] bg-[rgba(186,158,255,0.05)]' : 'border-[var(--color-outline-variant)] bg-[var(--color-surface-lowest)]/50'}
              ${file ? 'border-[var(--color-success)] bg-[rgba(34,197,94,0.05)]' : ''}
            `}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            onClick={() => !file && fileInputRef.current?.click()}
          >
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept="application/pdf"
              onChange={handleFileChange}
            />

            {!file ? (
              <>
                <div className="w-20 h-20 rounded-full bg-[var(--color-surface-high)] flex items-center justify-center mb-6 shadow-[0_0_20px_rgba(186,158,255,0.15)]">
                  <UploadCloud className="w-10 h-10 text-[var(--color-primary)]" />
                </div>
                <h3 className="text-2xl font-bold font-[var(--font-space)] mb-2">Drop your PDF here</h3>
                <p className="text-[var(--color-on-surface-variant)] mb-4">or click to browse from your computer</p>
                <div className="flex items-center gap-2 text-xs text-[var(--color-outline)] bg-[var(--color-surface-lowest)] px-3 py-1.5 rounded-full">
                  <FileType className="w-3 h-3" /> Supported format: PDF up to 50MB
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center w-full">
                <div className="w-20 h-20 rounded-full bg-[var(--color-success)]/20 flex items-center justify-center mb-6 border border-[var(--color-success)]/30">
                  <CheckCircle2 className="w-10 h-10 text-[var(--color-success)]" />
                </div>
                <h3 className="text-xl font-bold mb-2 text-center max-w-[80%] truncate">{file.name}</h3>
                <p className="text-[var(--color-on-surface-variant)] mb-6">
                  {(file.size / (1024 * 1024)).toFixed(2)} MB • Ready to process
                </p>
                <button 
                  onClick={(e) => { e.stopPropagation(); setFile(null); }}
                  className="btn-ghost flex items-center gap-2 px-4 py-2 text-sm"
                >
                  <AlertCircle className="w-4 h-4" /> Remove File
                </button>
              </div>
            )}
          </div>
        </motion.div>

        {/* Right Col: Options Panel */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="lg:col-span-5 glass-panel rounded-3xl p-6 lg:p-8 space-y-8"
        >
          <div>
            <h3 className="font-[var(--font-space)] text-xl font-semibold mb-6 flex items-center gap-2">
               Quiz Configuration
            </h3>

            {/* Difficulty Segmented Control */}
            <div className="space-y-3 mb-8">
              <label className="text-sm font-medium text-[var(--color-on-surface-variant)] uppercase tracking-wider">Difficulty</label>
              <div className="flex bg-[var(--color-surface-highest)] p-1 rounded-2xl border border-[var(--color-outline-variant)]/30">
                {['easy', 'medium', 'hard'].map((level) => (
                  <button
                    key={level}
                    onClick={() => setConfig({...config, difficulty: level})}
                    className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 capitalize
                      ${config.difficulty === level 
                        ? 'bg-[var(--color-surface-bright)] text-white shadow-[0_4px_12px_rgba(0,0,0,0.5)] border border-[var(--color-outline-variant)]/50' 
                        : 'text-[var(--color-on-surface-variant)] hover:text-white'
                      }
                    `}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>

            {/* Number of Questions Slider */}
            <div className="space-y-4 mb-8">
              <div className="flex justify-between items-center">
                <label className="text-sm font-medium text-[var(--color-on-surface-variant)] uppercase tracking-wider">Length</label>
                <span className="text-[var(--color-primary)] font-bold font-[var(--font-space)] bg-[var(--color-primary)]/10 px-3 py-1 rounded-full text-sm">
                  {config.numQuestions} Questions
                </span>
              </div>
              <input 
                type="range" 
                min="5" 
                max="30" 
                step="5"
                value={config.numQuestions}
                onChange={(e) => setConfig({...config, numQuestions: parseInt(e.target.value)})}
                className="w-full h-2 bg-[var(--color-surface-highest)] rounded-full appearance-none cursor-pointer border border-[var(--color-outline-variant)]/20 accent-[var(--color-primary)]"
              />
            </div>

            {/* Question Types */}
            <div className="space-y-3 mb-8">
              <label className="text-sm font-medium text-[var(--color-on-surface-variant)] uppercase tracking-wider">Types Generated</label>
              <div className="space-y-2">
                {[
                  { id: 'mcq', label: 'Multiple Choice' },
                  { id: 'true_false', label: 'True / False' },
                  { id: 'short_answer', label: 'Short Answer' }
                ].map(type => (
                  <label key={type.id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-[var(--color-surface-bright)]/50 cursor-pointer transition-colors border border-transparent hover:border-[var(--color-outline-variant)]/20">
                    <div className={`
                      w-5 h-5 rounded flex items-center justify-center transition-all duration-300
                      ${config.types.includes(type.id) ? 'bg-[var(--color-primary)] shadow-[0_0_10px_rgba(186,158,255,0.4)]' : 'border border-[var(--color-outline-variant)]'}
                    `}>
                      {config.types.includes(type.id) && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
                    </div>
                    <span className="text-sm font-medium">{type.label}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          <button 
            disabled={!file}
            onClick={() => file && onStartProcess(file, config)}
            className="w-full btn-primary text-lg h-14 flex items-center justify-center gap-2 disabled:opacity-50"
          >
            Generate Quiz
          </button>
        </motion.div>
      </div>
    </div>
  );
}
