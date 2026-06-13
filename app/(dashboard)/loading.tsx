import { SkeletonMetrics, SkeletonTable, Skeleton } from '@/components/shared/Skeleton'

export default function DashboardLoading() {
  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <Skeleton className="h-9 w-36" />
        <Skeleton className="h-4 w-48" />
      </div>
      <SkeletonMetrics />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="border-2 border-black shadow-brutal">
          <div className="bg-[#FFD700] border-b-2 border-black px-5 py-3">
            <Skeleton className="h-5 w-40" />
          </div>
          <div className="p-5 space-y-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        </div>
        <div className="border-2 border-black shadow-brutal">
          <div className="bg-[#FFD700] border-b-2 border-black px-5 py-3">
            <Skeleton className="h-5 w-40" />
          </div>
          <div className="p-5 space-y-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
