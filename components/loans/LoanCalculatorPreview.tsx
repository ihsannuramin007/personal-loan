'use client'

import { useMemo } from 'react'
import { calculateLoan, formatCurrency } from '@/lib/calculations'
import { formatDate } from '@/lib/utils'
import CurrencyDisplay from '@/components/shared/CurrencyDisplay'
import type { InterestType } from '@/types'

interface LoanCalculatorPreviewProps {
  principal: number
  interestRate: number
  tenorMonths: number
  startDate: string
  interestType?: InterestType
}

export default function LoanCalculatorPreview({
  principal,
  interestRate,
  tenorMonths,
  startDate,
  interestType = 'monthly_rate',
}: LoanCalculatorPreviewProps) {
  const calc = useMemo(() => {
    if (!principal || !tenorMonths || !startDate) return null
    try {
      return calculateLoan(principal, interestRate, tenorMonths, new Date(startDate), interestType)
    } catch {
      return null
    }
  }, [principal, interestRate, tenorMonths, startDate, interestType])

  const methodLabel =
    interestType === 'monthly_rate'
      ? `${interestRate}%/bulan × ${tenorMonths} bulan`
      : `${interestRate}% flat dari pokok`

  if (!calc) {
    return (
      <div className="border-2 border-dashed border-black bg-cream-dark p-6 text-center text-gray-500">
        <p className="font-bold">Isi form untuk melihat preview kalkulasi</p>
      </div>
    )
  }

  const previewSchedule = calc.schedule.slice(0, 3)
  const remaining = calc.schedule.length - 3

  return (
    <div className="border-2 border-black bg-white">
      <div className="bg-[#FFD700] border-b-2 border-black px-5 py-3 flex items-center justify-between">
        <h3 className="font-bold font-display">Preview Kalkulasi</h3>
        <span className="text-xs font-mono border border-black px-2 py-0.5 bg-white">
          {methodLabel}
        </span>
      </div>
      <div className="p-5 space-y-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-gray-500 font-display mb-1">
            Cicilan per Bulan
          </p>
          <CurrencyDisplay amount={calc.monthlyPayment} size="lg" />
        </div>
        <div className="border-t-2 border-black pt-4 grid grid-cols-2 gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-gray-500 font-display mb-1">
              Total Bayar
            </p>
            <CurrencyDisplay amount={calc.totalPayment} />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-gray-500 font-display mb-1">
              Total Bunga
            </p>
            <CurrencyDisplay amount={calc.totalInterest} className="text-[#FF4747]" />
          </div>
        </div>

        <div className="border-t-2 border-black pt-4">
          <p className="text-xs font-bold uppercase tracking-widest text-gray-500 font-display mb-3">
            Jadwal (3 Pertama)
          </p>
          <div className="space-y-1">
            {previewSchedule.map((item) => (
              <div
                key={item.installmentNumber}
                className="flex justify-between items-center py-1.5 border-b border-black/10"
              >
                <span className="text-sm text-gray-600">
                  #{item.installmentNumber} · {formatDate(item.dueDate)}
                </span>
                <span className="font-mono font-bold text-sm">
                  {formatCurrency(item.amount)}
                </span>
              </div>
            ))}
            {remaining > 0 && (
              <p className="text-sm text-gray-500 pt-1">
                ... dan {remaining} bulan lainnya
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
