import { cn } from '@/lib/utils'
import { formatCurrency } from '@/lib/calculations'

interface CurrencyDisplayProps {
  amount: number
  className?: string
  size?: 'sm' | 'md' | 'lg' | 'xl'
  muted?: boolean
}

const sizeClasses = {
  sm: 'text-sm',
  md: 'text-base',
  lg: 'text-2xl',
  xl: 'text-4xl',
}

export default function CurrencyDisplay({
  amount,
  className,
  size = 'md',
  muted = false,
}: CurrencyDisplayProps) {
  return (
    <span
      className={cn(
        'font-mono font-bold',
        sizeClasses[size],
        muted && 'text-gray-500',
        className
      )}
    >
      {formatCurrency(amount)}
    </span>
  )
}
