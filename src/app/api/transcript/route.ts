import { NextRequest, NextResponse } from 'next/server';
import { YoutubeTranscript } from 'youtube-transcript';

export async function POST(req: NextRequest) {
  try {
    const { videoId } = await req.json();
    if (!videoId) {
      return NextResponse.json({ error: 'videoId is required' }, { status: 400 });
    }

    // Fetch video metadata using oEmbed (no API key needed)
    let title = `Video ${videoId}`;
    let thumbnail = `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`;

    try {
      const oembedRes = await fetch(
        `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${videoId}&format=json`,
        { next: { revalidate: 3600 } }
      );
      if (oembedRes.ok) {
        const oembedData = await oembedRes.json();
        title = oembedData.title || title;
        thumbnail = `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`;
      }
    } catch {
      // Use defaults if oEmbed fails
    }

    // Fetch transcript
    const transcript = await YoutubeTranscript.fetchTranscript(videoId, {
      lang: 'en',
    });

    const segments = transcript.map((item: any) => ({
      text: item.text,
      offset: item.offset, // milliseconds
      duration: item.duration, // milliseconds
    }));

    return NextResponse.json({ videoId, title, thumbnail, segments });
  } catch (error: any) {
    const message = error?.message || 'Failed to fetch transcript';
    const isNoTranscript = message.includes('Could not find') || message.includes('disabled') || message.includes('No transcript');
    return NextResponse.json(
      { error: isNoTranscript ? 'No captions available for this video' : message },
      { status: 422 }
    );
  }
}
