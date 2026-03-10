import { NextRequest, NextResponse } from 'next/server';
import Fuse from 'fuse.js';
import { VideoTranscript, SearchResult } from '@/lib/types';

export async function POST(req: NextRequest) {
  try {
    const { transcripts, query } = await req.json() as {
      transcripts: VideoTranscript[];
      query: string;
    };

    if (!query || !transcripts?.length) {
      return NextResponse.json({ results: [] });
    }

    // Build search items: merge nearby segments for context
    const allResults: SearchResult[] = [];

    for (const video of transcripts) {
      if (!video.segments?.length) continue;

      // Create search items from segments (group 3 segments for context)
      const items = video.segments.map((seg, i) => {
        const contextSegs = video.segments.slice(Math.max(0, i - 1), Math.min(video.segments.length, i + 3));
        const context = contextSegs.map(s => s.text).join(' ');
        return {
          text: seg.text,
          context,
          offset: seg.offset,
          segIndex: i,
        };
      });

      const fuse = new Fuse(items, {
        keys: ['text'],
        includeScore: true,
        threshold: 0.4,
        includeMatches: true,
        minMatchCharLength: 2,
      });

      const fuseResults = fuse.search(query);

      for (const result of fuseResults) {
        const timestamp = result.item.offset / 1000;
        const matchStr = result.item.text;
        const qLower = query.toLowerCase();
        const textLower = matchStr.toLowerCase();
        const matchStart = textLower.indexOf(qLower);

        allResults.push({
          videoId: video.videoId,
          title: video.title,
          thumbnail: video.thumbnail,
          text: matchStr,
          timestamp,
          context: result.item.context,
          matchStart: matchStart >= 0 ? matchStart : 0,
          matchEnd: matchStart >= 0 ? matchStart + query.length : matchStr.length,
          score: result.score ?? 1,
        });
      }
    }

    // Sort by score (lower = better in Fuse.js)
    allResults.sort((a, b) => a.score - b.score);

    return NextResponse.json({ results: allResults.slice(0, 50) });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
