export interface TranscriptSegment {
  text: string;
  offset: number; // milliseconds
  duration: number; // milliseconds
}

export interface VideoTranscript {
  videoId: string;
  title: string;
  thumbnail: string;
  segments: TranscriptSegment[];
  error?: string;
}

export interface SearchResult {
  videoId: string;
  title: string;
  thumbnail: string;
  text: string;
  timestamp: number; // seconds
  context: string;
  matchStart: number;
  matchEnd: number;
  score: number;
}

export interface SearchHistory {
  query: string;
  timestamp: number;
}
