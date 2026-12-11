import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import { SimpsMark } from './SimpsLogo';

interface SplashScreenProps {
  onComplete: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onComplete }) => {
  useEffect(() => {
    const timer = window.setTimeout(onComplete, 700);
    return () => window.clearTimeout(timer);
  }, [onComplete]);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#FFFDF7] dark:bg-[#0F1221] px-6 text-center text-[#141933] dark:text-slate-100"
      role="status"
      aria-label="Loading SIMPS AI"
    >
      <motion.div
        initial={{ scale: 0.94, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
        className="flex flex-col items-center"
      >
        <SimpsMark className="w-16 h-16 mb-4" animated />
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#141933] dark:text-white">
          SIMPS <span className="text-[#6D28D9] dark:text-[#A78BFA]">AI</span>
        </h1>
        <p className="mt-2 text-sm font-medium text-slate-600 dark:text-slate-300">
          There is a word for that.
        </p>
        <p className="mt-5 text-xs text-slate-500 dark:text-slate-400">
          Created &amp; Developed by{' '}
          <span className="font-bold text-[#6D28D9] dark:text-[#A78BFA]">SHARAN V</span>
        </p>
        <button
          type="button"
          onClick={onComplete}
          className="mt-4 text-xs text-slate-400 hover:text-[#141933] dark:hover:text-white transition-colors underline underline-offset-4"
        >
          Enter
        </button>
      </motion.div>
    </motion.div>
  );
};
