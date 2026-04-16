'use client';

import React from 'react';
import { motion } from 'framer-motion';

interface LoaderProps {
  statusText: string;
}

export default function Loader({ statusText }: LoaderProps) {
  return (
    <div className="w-full flex justify-center py-32">
      <div className="glass-panel rounded-3xl p-12 max-w-md w-full flex flex-col items-center text-center">
        
        <div className="relative w-32 h-32 mb-8">
          {/* Inner pulsating circle */}
          <motion.div 
            animate={{ 
              scale: [1, 1.2, 1],
              opacity: [0.5, 1, 0.5]
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut"
            }}
            className="absolute inset-0 m-auto w-12 h-12 bg-[var(--color-primary)] rounded-full blur-[2px] shadow-[0_0_30px_rgba(186,158,255,1)]"
          />
          
          {/* Outer rotating ring */}
          <motion.div
            animate={{ rotate: 360 }}
            transition={{
              duration: 8,
              repeat: Infinity,
              ease: "linear"
            }}
            className="absolute inset-0 w-full h-full border border-dashed border-[var(--color-primary)]/40 rounded-full"
          />
          
          {/* Secondary rotating ring reverse */}
          <motion.div
            animate={{ rotate: -360 }}
            transition={{
              duration: 12,
              repeat: Infinity,
              ease: "linear"
            }}
            className="absolute inset-4 w-24 h-24 border border-dashed border-[var(--color-tertiary)]/30 rounded-full"
          />
        </div>

        <motion.h3 
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
          className="text-2xl font-black font-[var(--font-space)] text-gradient mb-2"
        >
          Analyzing
        </motion.h3>
        
        <p className="text-[var(--color-on-surface-variant)] text-lg animate-pulse">
          {statusText}
        </p>
      </div>
    </div>
  );
}
