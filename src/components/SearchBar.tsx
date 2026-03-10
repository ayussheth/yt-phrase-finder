'use client';
import { useRef, useEffect } from 'react';

interface Props {
  value: string;
  onChange: (v: string) => void;
  disabled: boolean;
  resultCount: number;
}

export default function SearchBar({ value, onChange, disabled, resultCount }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!disabled && inputRef.current) {
      inputRef.current.focus();
    }
  }, [disabled]);

  return (
    <div className="relative w-full">
      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-[#666]">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="11" cy="11" r="8" />
          <path d="M21 21l-4.35-4.35" />
        </svg>
      </div>
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={disabled ? 'Load transcripts first...' : 'Search for a phrase across all videos...'}
        disabled={disabled}
        className="w-full bg-[#1a1a1a] border border-[#333] rounded-xl pl-12 pr-4 py-4 text-white placeholder-[#555] text-base focus:outline-none focus:border-red-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      />
      {value && !disabled && (
        <div className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-[#888]">
          {resultCount > 0 ? `${resultCount} results` : 'No results'}
        </div>
      )}
    </div>
  );
}
