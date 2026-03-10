import React from 'react';
import { Search } from 'lucide-react';

interface SearchInputProps {
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
}

export default function SearchInput({
  value = '',
  onChange,
  placeholder = 'Search for a country / region',
  className = '',
  disabled = false
}: SearchInputProps) {
  return (
    <div className={`relative ${className}`}>
      <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-wise-content-tertiary pointer-events-none" />
      <input
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        disabled={disabled}
        className="w-full pl-12 pr-4 py-3 bg-wise-background-elevated border border-wise-border-neutral rounded-full text-wise-content-primary text-[16px] leading-[1.5] tracking-[-0.176px] placeholder:text-wise-content-tertiary focus:outline-none focus:ring-2 focus:ring-wise-interactive-primary disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      />
    </div>
  );
}
