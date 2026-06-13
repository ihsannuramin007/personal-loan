import type { CreditScore } from '@/types'

interface CreditScoreCardProps {
  score: CreditScore
}

export default function CreditScoreCard({ score }: CreditScoreCardProps) {
  const percent = ((score.score - 300) / (850 - 300)) * 100

  return (
    <div className="bg-white border-2 border-black shadow-brutal p-5">
      <p className="text-xs font-bold uppercase tracking-widest text-gray-500 font-display mb-3">
        Credit Score
      </p>

      <div className="flex items-end gap-4 mb-4">
        <div>
          <span className="text-5xl font-bold font-display" style={{ color: score.color }}>
            {score.score}
          </span>
          <span className="text-sm text-gray-400 ml-1">/850</span>
        </div>
        <div
          className="border-2 border-black px-3 py-1 font-bold text-sm font-display mb-1"
          style={{ background: score.color, color: score.score >= 550 ? '#000' : '#fff' }}
        >
          {score.grade} — {score.label}
        </div>
      </div>

      {/* Progress bar */}
      <div className="h-4 border-2 border-black bg-cream-dark overflow-hidden mb-4">
        <div
          className="h-full transition-all duration-500"
          style={{ width: `${percent}%`, background: score.color }}
        />
      </div>

      {/* Detail breakdown */}
      <div className="grid grid-cols-2 gap-x-6 gap-y-1 text-xs">
        <ScoreRow label="Pinjaman Lunas" value={score.details.completedLoans} positive />
        <ScoreRow label="Cicilan Tepat Waktu" value={score.details.paidOnTime} positive />
        <ScoreRow label="Cicilan Terlambat" value={score.details.overdueInstallments} negative />
        <ScoreRow label="Bayar Lewat Jatuh Tempo" value={score.details.paidLate} negative />
      </div>

      <div className="mt-3 text-xs text-gray-400 border-t border-black/10 pt-2">
        Berdasarkan {score.details.totalInstallments} total cicilan
      </div>
    </div>
  )
}

function ScoreRow({
  label,
  value,
  positive,
  negative,
}: {
  label: string
  value: number
  positive?: boolean
  negative?: boolean
}) {
  const color = value === 0 ? 'text-gray-400' : positive ? 'text-[#00C853]' : 'text-[#FF4747]'
  return (
    <div className="flex items-center justify-between py-1 border-b border-black/10">
      <span className="text-gray-500">{label}</span>
      <span className={`font-bold font-mono ${color}`}>{value}</span>
    </div>
  )
}
