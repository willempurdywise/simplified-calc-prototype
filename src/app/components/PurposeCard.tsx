import React, { ReactNode } from 'react';

interface PurposeCardProps {
  icon: ReactNode;
  text: string;
  onClick?: () => void;
  className?: string;
}

export default function PurposeCard({
  icon,
  text,
  onClick,
  className = ''
}: PurposeCardProps) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-4 px-4 py-4 bg-[rgba(22,51,0,0.02)] border-[1.5px] border-wise-border-neutral border-dashed rounded-2xl transition-all hover:bg-wise-background-neutral hover:border-solid ${className}`}
    >
      <div className="flex-shrink-0 w-12 h-12 rounded-full bg-[rgba(22,51,0,0.08)] flex items-center justify-center">
        {icon}
      </div>
      <p className="flex-1 text-left text-[16px] font-semibold text-wise-content-primary leading-[1.5] tracking-[-0.176px]">
        {text}
      </p>
    </button>
  );
}
