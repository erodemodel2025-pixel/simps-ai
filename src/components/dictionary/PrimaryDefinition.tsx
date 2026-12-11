import React from 'react';

interface PrimaryDefinitionProps {
  definition: string;
  clarificationNote?: string;
}

function cleanPrimaryGloss(raw: string): string {
  const trimmed = raw.trim().replace(/^\d+\.\s*/, '');
  const numberedSplit = trimmed.split(/\s+2\.\s+/);
  return numberedSplit[0].trim();
}

export const PrimaryDefinition: React.FC<PrimaryDefinitionProps> = ({
  definition,
  clarificationNote,
}) => {
  const concise = cleanPrimaryGloss(definition);

  return (
    <div className="space-y-1.5">
      <p className="max-w-[65ch] text-lg sm:text-xl font-medium text-[var(--text-primary)] leading-snug">
        {concise}
      </p>
      {clarificationNote && (
        <p className="text-xs text-[var(--text-muted)] max-w-[65ch]">{clarificationNote}</p>
      )}
    </div>
  );
};
