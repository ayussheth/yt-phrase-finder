# YouTube Phrase Finder

## Concept
A web tool where you paste YouTube video URLs (or a channel URL), type a phrase, and it searches through all video transcripts to find the exact timestamp where that phrase was said. Click the result → video plays from that exact moment.

## Core Flow
1. User pastes one or more YouTube video URLs (or a channel URL)
2. App fetches transcripts/captions for each video (using YouTube's auto-generated or manual captions)
3. User types a search phrase in the search bar
4. App searches through all transcripts, finds matches with timestamps
5. Results show: video title, thumbnail, the matching text snippet (with context), and the timestamp
6. Click a result → embedded YouTube player loads at that exact timestamp
7. Or click "Open in YouTube" → opens youtube.com at that timestamp (&t=XXs)

## Features
- **Multi-video search**: Paste multiple video URLs, search across all of them
- **Channel search**: Paste a channel URL → fetches recent videos → searches all transcripts
- **Fuzzy matching**: Not just exact match — find close matches too (typos, slight variations)
- **Context preview**: Show the sentence/paragraph around the match, highlight the phrase
- **Timestamp links**: Each result links to the exact second in the video
- **Embedded player**: Click a result to play it inline with an embedded YouTube player at that timestamp
- **Search history**: Remember recent searches in localStorage
- **Copy timestamp link**: One-click copy of the YouTube URL with timestamp

## Tech Stack
- Next.js 14+ with App Router
- TypeScript
- Tailwind CSS
- YouTube Data API v3 (for channel video listing, video metadata)
- youtube-transcript or youtubei.js for fetching transcripts (no API key needed for transcripts)
- Fuse.js for fuzzy search

## API Routes
- `POST /api/transcript` — fetch transcript for a video ID, returns timestamped segments
- `POST /api/channel-videos` — fetch recent video IDs from a channel
- `POST /api/search` — search through fetched transcripts for a phrase

## UI/UX
- Clean, minimal dark theme (YouTube-dark inspired — #0f0f0f background, white text)
- Red accent (#FF0000) for YouTube branding
- Big search bar at top (Google-style)
- Input area for pasting video/channel URLs
- Results as cards: thumbnail + title + matched text snippet + timestamp badge
- Inline YouTube embed when clicking a result
- Mobile responsive
- Loading states with skeleton cards while fetching transcripts

## Pages
- `/` — Main page: URL input + search bar + results
- No auth needed, no database, fully client-side search after transcripts are fetched

## Data Flow
1. User pastes URLs → frontend calls /api/transcript for each video
2. Transcripts cached in React state (and optionally localStorage)
3. User types search phrase → Fuse.js fuzzy search across all transcript segments
4. Results rendered with timestamps, sorted by relevance

## Edge Cases
- Videos without captions → show "No captions available" message
- Very long videos → paginate transcript segments
- Rate limiting on transcript fetching → queue requests, show progress
- Private/unavailable videos → graceful error message

## Deploy
- Vercel-ready
- No API keys needed for transcript fetching (uses unofficial YouTube transcript API)
- Optional: YouTube Data API key for channel video listing (env var)
