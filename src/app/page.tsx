'use client';
import { useState, useCallback, useMemo, useEffect } from 'react';
import Fuse from 'fuse.js';
import { VideoTranscript, SearchResult, SearchHistory } from '@/lib/types';
import { extractVideoId } from '@/lib/utils';
import VideoInput from '@/components/VideoInput';
import SearchBar from '@/components/SearchBar';
import ProgressBar from '@/components/ProgressBar';
import VideoCard from '@/components/VideoCard';
import VideoChip from '@/components/VideoChip';
import SkeletonCard from '@/components/SkeletonCard';

export default function Home() {
  const [transcripts, setTranscripts] = useState<VideoTranscript[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadTotal, setLoadTotal] = useState(0);
  const [loadLoaded, setLoadLoaded] = useState(0);
  const [loadErrors, setLoadErrors] = useState(0);
  const [query, setQuery] = useState('');
  const [activeVideoId, setActiveVideoId] = useState<string | null>(null);
  const [activeTimestamp, setActiveTimestamp] = useState<number>(0);
  const [searchHistory, setSearchHistory] = useState<SearchHistory[]>([]);

  // Load search history from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem('yt-phrase-finder-history');
      if (saved) setSearchHistory(JSON.parse(saved));
    } catch {}
  }, []);

  const saveToHistory = useCallback((q: string) => {
    setSearchHistory(prev => {
      const filtered = prev.filter(h => h.query !== q);
      const updated = [{ query: q, timestamp: Date.now() }, ...filtered].slice(0, 10);
      localStorage.setItem('yt-phrase-finder-history', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const loadTranscripts = useCallback(async (urls: string[]) => {
    const videoIds = urls
      .map(u => extractVideoId(u))
      .filter((id): id is string => id !== null);

    // Remove duplicates and already-loaded
    const existingIds = new Set(transcripts.map(t => t.videoId));
    const newIds = [...new Set(videoIds)].filter(id => !existingIds.has(id));

    if (newIds.length === 0) return;

    setLoading(true);
    setLoadTotal(newIds.length);
    setLoadLoaded(0);
    setLoadErrors(0);

    const results: VideoTranscript[] = [];

    await Promise.all(
      newIds.map(async (videoId) => {
        try {
          const res = await fetch('/api/transcript', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ videoId }),
          });
          const data = await res.json();
          if (data.error) {
            results.push({ videoId, title: videoId, thumbnail: `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`, segments: [], error: data.error });
            setLoadErrors(e => e + 1);
          } else {
            results.push(data);
            setLoadLoaded(l => l + 1);
          }
        } catch {
          results.push({ videoId, title: videoId, thumbnail: `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`, segments: [], error: 'Network error' });
          setLoadErrors(e => e + 1);
        }
      })
    );

    setTranscripts(prev => [...prev, ...results]);
    setLoading(false);
  }, [transcripts]);

  // Client-side fuzzy search with Fuse.js
  const results = useMemo<SearchResult[]>(() => {
    if (!query.trim() || transcripts.length === 0) return [];

    const allItems: Array<{
      text: string;
      context: string;
      offset: number;
      videoId: string;
      title: string;
      thumbnail: string;
      segIndex: number;
    }> = [];

    for (const video of transcripts) {
      if (!video.segments?.length) continue;
      video.segments.forEach((seg, i) => {
        const contextSegs = video.segments.slice(Math.max(0, i - 1), Math.min(video.segments.length, i + 3));
        const context = contextSegs.map(s => s.text).join(' ');
        allItems.push({
          text: seg.text,
          context,
          offset: seg.offset,
          videoId: video.videoId,
          title: video.title,
          thumbnail: video.thumbnail,
          segIndex: i,
        });
      });
    }

    const fuse = new Fuse(allItems, {
      keys: ['text'],
      includeScore: true,
      threshold: 0.35,
      includeMatches: true,
      minMatchCharLength: 2,
    });

    const fuseResults = fuse.search(query);

    return fuseResults.slice(0, 50).map(r => {
      const timestamp = r.item.offset / 1000;
      const qLower = query.toLowerCase();
      const textLower = r.item.text.toLowerCase();
      const matchStart = textLower.indexOf(qLower);
      return {
        videoId: r.item.videoId,
        title: r.item.title,
        thumbnail: r.item.thumbnail,
        text: r.item.text,
        timestamp,
        context: r.item.context,
        matchStart: matchStart >= 0 ? matchStart : 0,
        matchEnd: matchStart >= 0 ? matchStart + query.length : r.item.text.length,
        score: r.score ?? 1,
      };
    });
  }, [query, transcripts]);

  // Save to history when query changes (debounced in effect)
  useEffect(() => {
    if (!query.trim() || results.length === 0) return;
    const t = setTimeout(() => saveToHistory(query.trim()), 1500);
    return () => clearTimeout(t);
  }, [query, results.length, saveToHistory]);

  const validTranscripts = transcripts.filter(t => !t.error);
  const totalSegments = validTranscripts.reduce((sum, t) => sum + (t.segments?.length || 0), 0);

  return (
    <main className="min-h-screen bg-[#0f0f0f] text-white">
      {/* Header */}
      <header className="border-b border-[#1f1f1f] px-4 py-3 flex items-center gap-3">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 bg-red-600 rounded-lg flex items-center justify-center">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="white">
              <polygon points="5 3 19 12 5 21 5 3"/>
            </svg>
          </div>
          <span className="font-bold text-base tracking-tight">PhraseFinder</span>
        </div>
        <span className="text-[#555] text-xs hidden sm:block">Search any phrase across YouTube video transcripts</span>
      </header>

      <div className="max-w-3xl mx-auto px-4 py-6 space-y-4">
        {/* URL Input */}
        <VideoInput onLoad={loadTranscripts} loading={loading} />

        {/* Progress */}
        {loading && (
          <ProgressBar total={loadTotal} loaded={loadLoaded} errors={loadErrors} />
        )}

        {/* Loaded video chips */}
        {transcripts.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {transcripts.map(v => (
              <VideoChip
                key={v.videoId}
                video={v}
                onRemove={() => setTranscripts(prev => prev.filter(t => t.videoId !== v.videoId))}
              />
            ))}
            {transcripts.length > 1 && (
              <button
                onClick={() => setTranscripts([])}
                className="text-xs text-[#555] hover:text-red-400 transition-colors px-2 py-1"
              >
                Clear all
              </button>
            )}
          </div>
        )}

        {/* Stats */}
        {validTranscripts.length > 0 && !loading && (
          <p className="text-xs text-[#555]">
            {validTranscripts.length} video{validTranscripts.length !== 1 ? 's' : ''} loaded &middot; {totalSegments.toLocaleString()} transcript segments indexed
          </p>
        )}

        {/* Search bar */}
        <div className="relative">
          <SearchBar
            value={query}
            onChange={setQuery}
            disabled={validTranscripts.length === 0 && !loading}
            resultCount={results.length}
          />
          {/* Search history */}
          {searchHistory.length > 0 && !query && validTranscripts.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              <span className="text-[10px] text-[#555] self-center">Recent:</span>
              {searchHistory.slice(0, 5).map(h => (
                <button
                  key={h.query}
                  onClick={() => setQuery(h.query)}
                  className="text-[10px] text-[#666] hover:text-red-400 bg-[#1a1a1a] border border-[#2a2a2a] px-2 py-0.5 rounded-full transition-colors"
                >
                  {h.query}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Loading skeletons */}
        {loading && loadTotal > 0 && (
          <div className="space-y-3">
            {Array.from({ length: Math.min(loadTotal, 3) }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        )}

        {/* Results */}
        {query && !loading && (
          <div className="space-y-3">
            {results.length === 0 ? (
              <div className="text-center py-12 text-[#555]">
                <svg className="mx-auto mb-3 opacity-30" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>
                </svg>
                <p className="text-sm">No matches found for &ldquo;{query}&rdquo;</p>
                <p className="text-xs mt-1 text-[#444]">Try a different phrase or check spelling</p>
              </div>
            ) : (
              results.map((result, i) => (
                <VideoCard
                  key={`${result.videoId}-${result.timestamp}-${i}`}
                  result={result}
                  isActive={activeVideoId === result.videoId && activeTimestamp === result.timestamp}
                  query={query}
                  onSelect={() => {
                    if (activeVideoId === result.videoId && activeTimestamp === result.timestamp) {
                      setActiveVideoId(null);
                    } else {
                      setActiveVideoId(result.videoId);
                      setActiveTimestamp(result.timestamp);
                    }
                  }}
                />
              ))
            )}
          </div>
        )}

        {/* Empty state */}
        {!loading && transcripts.length === 0 && !query && (
          <div className="text-center py-16 text-[#555]">
            <div className="w-16 h-16 bg-[#1a1a1a] rounded-2xl flex items-center justify-center mx-auto mb-4 border border-[#2a2a2a]">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>
              </svg>
            </div>
            <p className="text-sm font-medium text-[#888]">Paste video URLs above to get started</p>
            <p className="text-xs mt-1 text-[#444]">Search across multiple videos at once</p>
          </div>
        )}
      </div>
    </main>
  );
}
