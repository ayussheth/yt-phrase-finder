'use client';
import { VideoTranscript } from '@/lib/types';

interface Props {
  video: VideoTranscript;
  onRemove: () => void;
}

export default function VideoChip({ video, onRemove }: Props) {
  const hasError = !!video.error;
  return (
    <div className={`flex items-center gap-2 text-xs rounded-lg px-2 py-1.5 border ${
      hasError
        ? 'bg-yellow-900/20 border-yellow-800/50 text-yellow-400'
        : 'bg-[#1a1a1a] border-[#2a2a2a] text-[#ccc]'
    }`}>
      {!hasError && (
        <img src={video.thumbnail} alt="" className="w-6 h-4 object-cover rounded" />
      )}
      {hasError && (
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="flex-shrink-0">
          <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
        </svg>
      )}
      <span className="max-w-[150px] truncate">{hasError ? `No captions` : video.title}</span>
      <button onClick={onRemove} className="text-[#555] hover:text-red-400 transition-colors ml-1 flex-shrink-0">
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
        </svg>
      </button>
    </div>
  );
}
