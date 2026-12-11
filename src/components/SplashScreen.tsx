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
      transition={{ duration: 0.22 }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[var(--bg-canvas)] px-6 text-center text-[var(--text-primary)] overflow-hidden"
      role="status"
      aria-label="Loading SIMPS AI"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute h-72 w-72 rounded-full opacity-20 blur-3xl"
        style={{ background: 'radial-gradient(circle, #6D28D9 0%, #FF5A5F 50%, transparent 75%)' }}
      />
      <motion.div
        initial={{ scale: 0.94, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
        className="relative flex flex-col items-center"
      >
        <SimpsMark className="w-16 h-16 mb-4" animated />
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--text-primary)]">
          SIMPS <span className="text-[var(--accent-primary)]">AI</span>
        </h1>
        <p className="mt-1.5 font-editorial italic text-lg text-[#FF5A5F]">
          There is a word for that.
        </p>
        <p className="mt-4 text-xs text-[var(--text-muted)]">
          Created &amp; Developed by{' '}
          <span className="font-bold text-[var(--text-primary)]">SHARAN V</span>
        </p>
        <button
          type="button"
          onClick={onComplete}
          className="mt-4 text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors underline underline-offset-4"
        >
          Enter Academy
        </button>
      </motion.div>
    </motion.div>
  );
};
