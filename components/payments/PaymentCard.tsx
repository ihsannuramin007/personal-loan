import Link from 'next/link'
import type { Payment } from '@/types'
import StatusBadge from '@/components/shared/StatusBadge'
import CurrencyDisplay from '@/components/shared/CurrencyDisplay'
import { formatDate, formatRelativeTime } from '@/lib/utils'

interface PaymentCardProps {
  payment: Payment
  showActions?: boolean
}

export default function PaymentCard({ payment }: PaymentCardProps) {
  return (
    <div className="border-2 border-black bg-white p-5 shadow-brutal">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-gray-500 font-display mb-1">
            Nominal Transfer
          </p>
          <CurrencyDisplay amount={payment.amount} size="lg" />
        </div>
        <StatusBadge status={payment.status} />
      </div>

      <div className="grid grid-cols-2 gap-3 mt-4 text-sm">
        <div>
          <p className="text-gray-500 text-xs uppercase tracking-wide font-display">Tanggal Transfer</p>
          <p className="font-bold">{formatDate(payment.transfer_date)}</p>
        </div>
        <div>
          <p className="text-gray-500 text-xs uppercase tracking-wide font-display">Bank</p>
          <p className="font-bold">{payment.bank_from || '—'}</p>
        </div>
        <div>
          <p className="text-gray-500 text-xs uppercase tracking-wide font-display">Dikirim</p>
          <p className="font-bold">{formatRelativeTime(payment.created_at)}</p>
        </div>
        {payment.transfer_note && (
          <div>
            <p className="text-gray-500 text-xs uppercase tracking-wide font-display">Keterangan</p>
            <p className="font-bold">{payment.transfer_note}</p>
          </div>
        )}
      </div>

      <Link
        href={`/payments/${payment.id}`}
        className="mt-4 inline-block border-2 border-black px-4 py-2 text-sm font-bold hover:bg-cream-dark transition-colors"
      >
        Review →
      </Link>
    </div>
  )
}
