'use client';
import { useState } from 'react';
import { SearchResult } from '@/lib/types';
import { formatTimestamp, buildYouTubeUrl } from '@/lib/utils';

interface Props {
  result: SearchResult;
  isActive: boolean;
  onSelect: () => void;
  query: string;
}

function highlightText(text: string, query: string) {
  if (!query) return <span>{text}</span>;
  const lower = text.toLowerCase();
  const qLower = query.toLowerCase();
  const idx = lower.indexOf(qLower);
  if (idx === -1) return <span>{text}</span>;
  return (
    <>
      <span>{text.slice(0, idx)}</span>
      <mark className="bg-red-600/30 text-red-300 rounded px-0.5">{text.slice(idx, idx + query.length)}</mark>
      <span>{text.slice(idx + query.length)}</span>
    </>
  );
}

export default function VideoCard({ result, isActive, onSelect, query }: Props) {
  const [copied, setCopied] = useState(false);
  const ytUrl = buildYouTubeUrl(result.videoId, result.timestamp);
  const embedUrl = `https://www.youtube.com/embed/${result.videoId}?start=${Math.floor(result.timestamp)}&autoplay=1`;

  const copyUrl = async (e: React.MouseEvent) => {
    e.stopPropagation();
    await navigator.clipboard.writeText(ytUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className={`group bg-[#1a1a1a] border rounded-xl overflow-hidden transition-all cursor-pointer hover:border-red-600/50 ${
        isActive ? 'border-red-600 ring-1 ring-red-600/30' : 'border-[#2a2a2a]'
      }`}
      onClick={onSelect}
    >
      {isActive && (
        <div className="aspect-video w-full bg-black">
          <iframe
            src={embedUrl}
            className="w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      )}

      <div className="flex gap-3 p-3">
        {!isActive && (
          <div className="relative flex-shrink-0 w-28 h-16 rounded-lg overflow-hidden bg-[#111]">
            <img
              src={result.thumbnail}
              alt={result.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute bottom-1 right-1 bg-black/80 text-white text-[10px] font-mono px-1 rounded">
              {formatTimestamp(result.timestamp)}
            </div>
          </div>
        )}

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 mb-1">
            <p className="text-sm font-medium text-white truncate">{result.title}</p>
            {isActive && (
              <span className="flex-shrink-0 text-xs font-mono text-[#888] bg-[#111] px-2 py-0.5 rounded">
                {formatTimestamp(result.timestamp)}
              </span>
            )}
          </div>

          <p className="text-xs text-[#aaa] line-clamp-2 leading-relaxed">
            &ldquo;...{highlightText(result.context || result.text, query)}...&rdquo;
          </p>

          <div className="flex items-center gap-2 mt-2">
            <span className="text-[10px] text-[#666] bg-[#111] px-2 py-0.5 rounded-full font-mono">
              {formatTimestamp(result.timestamp)}
            </span>
            <button
              onClick={copyUrl}
              className="text-[10px] text-[#666] hover:text-red-400 transition-colors flex items-center gap-1"
            >
              {copied ? (
                <>
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                  Copied!
                </>
              ) : (
                <>
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg>
                  Copy link
                </>
              )}
            </button>
            <a
              href={ytUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={e => e.stopPropagation()}
              className="text-[10px] text-[#666] hover:text-red-400 transition-colors flex items-center gap-1 ml-auto"
            >
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
              YouTube
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
