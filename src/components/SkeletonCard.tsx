export default function SkeletonCard() {
  return (
    <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl p-3 flex gap-3 animate-pulse">
      <div className="w-28 h-16 bg-[#2a2a2a] rounded-lg flex-shrink-0" />
      <div className="flex-1 space-y-2">
        <div className="h-3 bg-[#2a2a2a] rounded w-3/4" />
        <div className="h-2.5 bg-[#2a2a2a] rounded w-full" />
        <div className="h-2.5 bg-[#2a2a2a] rounded w-2/3" />
        <div className="h-2 bg-[#2a2a2a] rounded w-1/4 mt-1" />
      </div>
    </div>
  );
}
