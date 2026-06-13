interface ProgressBarProps {
  current: number
  total: number
  showLabel?: boolean
  className?: string
}

export default function ProgressBar({ current, total, showLabel = true, className }: ProgressBarProps) {
  const percent = total > 0 ? Math.min(100, (current / total) * 100) : 0

  return (
    <div className={className}>
      {showLabel && (
        <p className="text-sm font-bold mb-1.5 font-display">
          {current} / {total} cicilan
        </p>
      )}
      <div className="w-full h-5 bg-cream-dark border-2 border-black">
        <div
          className="h-full bg-[#FFD700] border-r-2 border-black transition-all duration-300"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  )
}
