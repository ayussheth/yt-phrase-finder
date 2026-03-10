'use client';
import { useState } from 'react';

interface Props {
  onLoad: (urls: string[]) => void;
  loading: boolean;
}

export default function VideoInput({ onLoad, loading }: Props) {
  const [value, setValue] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const urls = value
      .split(/[\n,]+/)
      .map(u => u.trim())
      .filter(u => u.length > 0);
    if (urls.length > 0) onLoad(urls);
  };

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <div className="relative">
        <textarea
          value={value}
          onChange={e => setValue(e.target.value)}
          placeholder="Paste YouTube video URLs here (one per line or comma-separated)&#10;e.g. https://youtube.com/watch?v=dQw4w9WgXcQ"
          className="w-full h-28 bg-[#1a1a1a] border border-[#333] rounded-xl px-4 py-3 text-sm text-white placeholder-[#666] resize-none focus:outline-none focus:border-red-600 transition-colors font-mono"
          disabled={loading}
        />
        <button
          type="submit"
          disabled={loading || !value.trim()}
          className="absolute bottom-3 right-3 bg-red-600 hover:bg-red-700 disabled:bg-[#333] disabled:text-[#666] disabled:cursor-not-allowed text-white text-sm font-medium px-4 py-1.5 rounded-lg transition-colors"
        >
          {loading ? 'Loading...' : 'Load Transcripts'}
        </button>
      </div>
    </form>
  );
}
