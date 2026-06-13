import { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface BrutalCardProps {
  children: ReactNode
  className?: string
  title?: string
  titleRight?: ReactNode
  yellowHeader?: boolean
  headerClassName?: string
  bodyClassName?: string
}

export default function BrutalCard({
  children,
  className,
  title,
  titleRight,
  yellowHeader = false,
  headerClassName,
  bodyClassName,
}: BrutalCardProps) {
  if (!title) {
    return (
      <div
        className={cn(
          'bg-white border-2 border-black shadow-brutal',
          className
        )}
      >
        {children}
      </div>
    )
  }

  return (
    <div className={cn('border-2 border-black shadow-brutal', className)}>
      <div
        className={cn(
          'border-b-2 border-black px-6 py-3 flex items-center justify-between',
          yellowHeader ? 'bg-[#FFD700]' : 'bg-white',
          headerClassName
        )}
      >
        <h3 className="font-bold font-display text-lg">{title}</h3>
        {titleRight && <div>{titleRight}</div>}
      </div>
      <div className={cn('bg-white p-6', bodyClassName)}>{children}</div>
    </div>
  )
}
