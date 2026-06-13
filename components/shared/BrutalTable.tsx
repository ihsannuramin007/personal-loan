import { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface Column<T> {
  key: string
  header: string
  className?: string
  render?: (row: T, index: number) => ReactNode
}

interface BrutalTableProps<T> {
  columns: Column<T>[]
  data: T[]
  keyExtractor: (row: T, index: number) => string
  onRowClick?: (row: T) => void
  emptyMessage?: string
  rowClassName?: (row: T) => string | undefined
}

export default function BrutalTable<T>({
  columns,
  data,
  keyExtractor,
  onRowClick,
  emptyMessage = 'Tidak ada data',
  rowClassName,
}: BrutalTableProps<T>) {
  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full border-2 border-black border-collapse">
        <thead>
          <tr className="bg-[#FFD700]">
            {columns.map((col) => (
              <th
                key={col.key}
                className={cn(
                  'border-2 border-black px-4 py-3 text-left font-bold uppercase text-sm tracking-wide font-display',
                  col.className
                )}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length}
                className="border-2 border-black px-4 py-8 text-center text-gray-500"
              >
                {emptyMessage}
              </td>
            </tr>
          ) : (
            data.map((row, index) => (
              <tr
                key={keyExtractor(row, index)}
                onClick={() => onRowClick?.(row)}
                className={cn(
                  'bg-white border-b-2 border-black transition-colors',
                  onRowClick && 'cursor-pointer hover:bg-cream-dark',
                  rowClassName?.(row)
                )}
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={cn(
                      'border-r-2 border-black px-4 py-3 last:border-r-0',
                      col.className
                    )}
                  >
                    {col.render
                      ? col.render(row, index)
                      : (row as Record<string, unknown>)[col.key] as ReactNode}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}
