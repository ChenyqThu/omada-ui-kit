import React from 'react';
import { useReducedMotion } from './useReducedMotion';

export interface LiveShimmerTextProps {
  text: string;
  active?: boolean;
  className?: string;
}

export const LiveShimmerText: React.FC<LiveShimmerTextProps> = ({
  text,
  active = true,
  className = '',
}) => {
  const reduced = useReducedMotion();

  if (!active || reduced) {
    return (
      <span
        className={`text-[12px] font-medium text-[var(--omada-text-secondary)] ${className}`.trim()}
      >
        {text}
      </span>
    );
  }

  return (
    <span
      className={`omada-ai-shimmer-text text-[12px] font-medium ${className}`.trim()}
      style={{
        backgroundImage:
          'linear-gradient(90deg, var(--omada-text-secondary) 0%, var(--omada-brand-text) 45%, var(--omada-text-secondary) 90%)',
        backgroundSize: '200% 100%',
        WebkitBackgroundClip: 'text',
        backgroundClip: 'text',
        color: 'transparent',
        animation: 'omada-ai-shimmer 1.8s linear infinite',
      }}
    >
      {text}
    </span>
  );
};
