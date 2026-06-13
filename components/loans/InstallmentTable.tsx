import Link from 'next/link'
import type { Installment, Loan } from '@/types'
import StatusBadge from '@/components/shared/StatusBadge'
import CurrencyDisplay from '@/components/shared/CurrencyDisplay'
import { formatDate } from '@/lib/utils'
import { calculateLateFee } from '@/lib/calculations'
import { cn } from '@/lib/utils'

interface InstallmentTableProps {
  installments: Installment[]
  loan: Loan
}

const rowBg: Record<string, string> = {
  paid: 'bg-[#E0F7E9]',
  pending: 'bg-[#FFF3E0]',
  overdue: 'bg-[#FFE8E8]',
  unpaid: 'bg-white',
}

export default function InstallmentTable({ installments, loan }: InstallmentTableProps) {
  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full border-2 border-black border-collapse">
        <thead>
          <tr className="bg-[#FFD700]">
            {['#', 'Jatuh Tempo', 'Nominal', 'Denda', 'Status', 'Bukti'].map((h) => (
              <th
                key={h}
                className="border-2 border-black px-4 py-3 text-left font-bold uppercase text-sm tracking-wide font-display"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {installments.map((inst) => {
            const lateFee = inst.late_fee > 0 ? inst.late_fee : calculateLateFee(inst, loan)
            return (
              <tr
                key={inst.id}
                className={cn('border-b-2 border-black', rowBg[inst.status] ?? 'bg-white')}
              >
                <td className="border-r-2 border-black px-4 py-3 font-mono font-bold">
                  {inst.installment_number}
                </td>
                <td className="border-r-2 border-black px-4 py-3">
                  {formatDate(inst.due_date)}
                </td>
                <td className="border-r-2 border-black px-4 py-3">
                  <CurrencyDisplay amount={inst.amount} />
                </td>
                <td className="border-r-2 border-black px-4 py-3">
                  {lateFee > 0 ? (
                    <CurrencyDisplay amount={lateFee} className="text-[#FF4747]" />
                  ) : (
                    <span className="text-gray-400">—</span>
                  )}
                </td>
                <td className="border-r-2 border-black px-4 py-3">
                  <StatusBadge status={inst.status} />
                </td>
                <td className="px-4 py-3">
                  {inst.payment_id ? (
                    <Link
                      href={`/payments/${inst.payment_id}`}
                      className="text-[#1A1AFF] font-bold underline hover:opacity-70"
                    >
                      Lihat
                    </Link>
                  ) : (
                    <span className="text-gray-400">—</span>
                  )}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
