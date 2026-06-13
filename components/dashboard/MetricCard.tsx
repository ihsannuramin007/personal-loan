import { cn } from '@/lib/utils'
import { formatCurrency } from '@/lib/calculations'
import { ReactNode } from 'react'

interface MetricCardProps {
  label: string
  value: number | string
  isCurrency?: boolean
  className?: string
  accentColor?: string
  icon?: ReactNode
}

export default function MetricCard({
  label,
  value,
  isCurrency = false,
  className,
  accentColor,
  icon,
}: MetricCardProps) {
  return (
    <div
      className={cn(
        'bg-white border-2 border-black shadow-brutal p-6 relative overflow-hidden',
        className
      )}
    >
      {accentColor && (
        <div
          className="absolute top-0 left-0 w-1.5 h-full"
          style={{ backgroundColor: accentColor }}
        />
      )}
      <div className={accentColor ? 'pl-3' : ''}>
        {icon && <div className="mb-3 text-gray-500">{icon}</div>}
        <p className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-2 font-display">
          {label}
        </p>
        <p className={cn('font-bold', isCurrency ? 'text-3xl font-mono' : 'text-4xl font-display')}>
          {isCurrency && typeof value === 'number' ? formatCurrency(value) : value}
        </p>
      </div>
    </div>
  )
}
