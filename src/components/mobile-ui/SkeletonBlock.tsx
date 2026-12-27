export function SkeletonBlock({ className = '' }: { className?: string }) {
  return <div aria-hidden="true" className={`skeleton-block rounded-lg ${className}`} />;
}

export function ProjectCardSkeleton() {
  return (
    <div
      className="public-glass flex h-full flex-col overflow-hidden rounded-[20px] p-4"
      aria-hidden="true"
    >
      <SkeletonBlock className="aspect-[16/10] w-full rounded-xl" />
      <SkeletonBlock className="mt-4 h-3.5 w-24" />
      <SkeletonBlock className="mt-2.5 h-5 w-4/5" />
      <SkeletonBlock className="mt-2 h-4 w-full" />
      <SkeletonBlock className="mt-1.5 h-4 w-2/3" />
      <div className="mt-4 flex gap-3 pt-2">
        <SkeletonBlock className="h-3.5 w-16" />
        <SkeletonBlock className="h-3.5 w-20" />
      </div>
    </div>
  );
}

export function InboxRowSkeleton() {
  return (
    <div className="admin-card p-4" aria-hidden="true">
      <div className="flex items-center justify-between gap-4">
        <SkeletonBlock className="h-4 w-36" />
        <SkeletonBlock className="h-3 w-20" />
      </div>
      <SkeletonBlock className="mt-2.5 h-3.5 w-full" />
      <SkeletonBlock className="mt-1.5 h-3.5 w-3/4" />
    </div>
  );
}
