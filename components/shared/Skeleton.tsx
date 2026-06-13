import { cn } from '@/lib/utils'

interface SkeletonProps {
  className?: string
}

export function Skeleton({ className }: SkeletonProps) {
  return (
    <div className={cn('animate-pulse bg-black/10', className)} />
  )
}

export function SkeletonCard() {
  return (
    <div className="border-2 border-black shadow-brutal bg-white p-5">
      <Skeleton className="h-3 w-24 mb-3" />
      <Skeleton className="h-8 w-40 mb-2" />
      <Skeleton className="h-3 w-32" />
    </div>
  )
}

export function SkeletonTableRow({ cols = 5 }: { cols?: number }) {
  return (
    <tr className="border-b-2 border-black">
      {Array.from({ length: cols }).map((_, i) => (
        <td key={i} className="border-r-2 border-black px-4 py-3">
          <Skeleton className="h-4 w-full" />
        </td>
      ))}
    </tr>
  )
}

export function SkeletonTable({ rows = 5, cols = 5 }: { rows?: number; cols?: number }) {
  return (
    <div className="border-2 border-black shadow-brutal overflow-x-auto">
      <table className="w-full border-collapse">
        <thead>
          <tr className="bg-[#FFD700]">
            {Array.from({ length: cols }).map((_, i) => (
              <th key={i} className="border-2 border-black px-4 py-3">
                <Skeleton className="h-4 w-20" />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: rows }).map((_, i) => (
            <SkeletonTableRow key={i} cols={cols} />
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function SkeletonMetrics() {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      {Array.from({ length: 4 }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  )
}

export function SkeletonPage() {
  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <Skeleton className="h-9 w-48" />
        <Skeleton className="h-10 w-36" />
      </div>
      <SkeletonTable />
    </div>
  )
}
