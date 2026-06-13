import Link from 'next/link'
import { createServerClient } from '@/lib/supabase.server'
import PageHeader from '@/components/shared/PageHeader'
import StatusBadge from '@/components/shared/StatusBadge'
import CurrencyDisplay from '@/components/shared/CurrencyDisplay'
import { formatDate, formatRelativeTime } from '@/lib/utils'

interface SearchParams {
  status?: string
}

export default async function PaymentsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const { status } = await searchParams
  const supabase = await createServerClient()

  let query = supabase
    .from('payments')
    .select('*, loan:loans(*, borrower:borrowers(name)), installment:installments(installment_number)')
    .order('created_at', { ascending: false })

  if (status && status !== 'all') {
    query = query.eq('status', status)
  }

  const { data: payments } = await query

  return (
    <div>
      <PageHeader title="Pembayaran" />

      {/* Filter */}
      <form className="flex gap-3 mb-6">
        <select
          name="status"
          defaultValue={status ?? 'all'}
          className="border-2 border-black px-4 py-2.5 bg-white focus:outline-none appearance-none cursor-pointer font-body"
        >
          <option value="all">Semua Status</option>
          <option value="pending">Pending</option>
          <option value="approved">Disetujui</option>
          <option value="rejected">Ditolak</option>
        </select>
        <button
          type="submit"
          className="border-2 border-black px-5 py-2.5 bg-white font-bold shadow-brutal hover:shadow-brutal-sm hover:translate-x-[2px] hover:translate-y-[2px] transition-all duration-100"
        >
          Filter
        </button>
      </form>

      <div className="border-2 border-black shadow-brutal overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-[#FFD700]">
              {['Peminjam', 'Cicilan', 'Nominal', 'Tgl Transfer', 'Dikirim', 'Status', 'Aksi'].map((h) => (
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
            {(payments ?? []).length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-gray-500">
                  Belum ada pembayaran.
                </td>
              </tr>
            ) : (
              (payments ?? []).map((payment) => {
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                const loan = payment.loan as any
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                const installment = payment.installment as any
                return (
                  <tr
                    key={payment.id}
                    className={`border-b-2 border-black bg-white hover:bg-cream-dark transition-colors ${
                      payment.status === 'pending' ? 'bg-[#FFF3E0]' : ''
                    }`}
                  >
                    <td className="border-r-2 border-black px-4 py-3 font-bold">
                      {loan?.borrower?.name ?? '—'}
                    </td>
                    <td className="border-r-2 border-black px-4 py-3 font-mono font-bold">
                      {installment ? `${installment.installment_number}/${loan?.tenor_months}` : '—'}
                    </td>
                    <td className="border-r-2 border-black px-4 py-3">
                      <CurrencyDisplay amount={payment.amount} size="sm" />
                    </td>
                    <td className="border-r-2 border-black px-4 py-3 text-sm">
                      {formatDate(payment.transfer_date)}
                    </td>
                    <td className="border-r-2 border-black px-4 py-3 text-sm text-gray-500">
                      {formatRelativeTime(payment.created_at)}
                    </td>
                    <td className="border-r-2 border-black px-4 py-3">
                      <StatusBadge status={payment.status} />
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        href={`/payments/${payment.id}`}
                        className="border-2 border-black px-3 py-1 text-xs font-bold shadow-brutal-sm hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px] transition-all duration-100 inline-block"
                      >
                        REVIEW
                      </Link>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
