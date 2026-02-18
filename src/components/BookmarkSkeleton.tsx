export function BookmarkSkeleton() {
  return (
    <div className="grid gap-4">
      {[...Array(3)].map((_, i) => (
        <div
          key={i}
          className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-4 animate-pulse"
        >
          <div className="flex items-start gap-4">
            {/* Favicon skeleton */}
            <div className="flex-shrink-0 w-10 h-10 bg-slate-700/50 rounded-lg" />

            {/* Content skeleton */}
            <div className="flex-1 min-w-0 space-y-3">
              <div className="h-4 bg-slate-700/50 rounded w-1/3" />
              <div className="h-3 bg-slate-700/30 rounded w-2/3" />
              <div className="h-2 bg-slate-700/20 rounded w-1/4" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
