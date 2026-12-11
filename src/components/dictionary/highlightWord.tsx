import React from 'react';

export function highlightTargetWord(sentence: string, targetWord: string): React.ReactNode {
  const cleanTarget = targetWord.trim().toLowerCase();
  if (!cleanTarget) return sentence;

  const escaped = cleanTarget.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pattern = new RegExp(`(\\b${escaped}(?:s|es|ed|d|ing|ly|er|est)?\\b)`, 'gi');
  const parts = sentence.split(pattern);
  if (parts.length <= 1) return sentence;

  return parts.map((part, idx) => {
    if (part.toLowerCase().startsWith(cleanTarget)) {
      return (
        <span
          key={idx}
          className="font-semibold text-[var(--accent-primary)] underline decoration-[var(--accent-primary)]/45 underline-offset-4"
        >
          {part}
        </span>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}
