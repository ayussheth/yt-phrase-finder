'use client';

interface Props {
  total: number;
  loaded: number;
  errors: number;
}

export default function ProgressBar({ total, loaded, errors }: Props) {
  const pct = total > 0 ? Math.round(((loaded + errors) / total) * 100) : 0;

  return (
    <div className="w-full">
      <div className="flex justify-between text-xs text-[#888] mb-1.5">
        <span>Loading transcripts...</span>
        <span>{loaded + errors}/{total} ({pct}%)</span>
      </div>
      <div className="w-full h-1.5 bg-[#333] rounded-full overflow-hidden">
        <div
          className="h-full bg-red-600 transition-all duration-300 rounded-full"
          style={{ width: `${pct}%` }}
        />
      </div>
      {errors > 0 && (
        <p className="text-xs text-yellow-500 mt-1">{errors} video{errors !== 1 ? 's' : ''} had no captions</p>
      )}
    </div>
  );
}
