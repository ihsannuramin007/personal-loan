import Link from 'next/link'
import { createServerClient } from '@/lib/supabase.server'
import PageHeader from '@/components/shared/PageHeader'
import Button from '@/components/ui/Button'
import StatusBadge from '@/components/shared/StatusBadge'
import CurrencyDisplay from '@/components/shared/CurrencyDisplay'
import { formatDate } from '@/lib/utils'
import { Plus } from 'lucide-react'

interface SearchParams {
  status?: string
  search?: string
}

export default async function LoansPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const { status, search } = await searchParams
  const supabase = await createServerClient()

  let query = supabase
    .from('loans')
    .select('*, borrower:borrowers(name)')
    .order('created_at', { ascending: false })

  if (status && status !== 'all') {
    query = query.eq('status', status)
  }

  const { data: loans } = await query

  // Filter by borrower name (client-side since it's a join)
  const filtered = search
    ? (loans ?? []).filter((l) =>
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (l.borrower as any)?.name?.toLowerCase().includes(search.toLowerCase())
      )
    : (loans ?? [])

  // Get paid installment counts
  const loanIds = filtered.map((l) => l.id)
  const { data: paidCounts } = loanIds.length
    ? await supabase
        .from('installments')
        .select('loan_id')
        .in('loan_id', loanIds)
        .eq('status', 'paid')
    : { data: [] }

  const paidByLoan = new Map<string, number>()
  for (const r of paidCounts ?? []) {
    paidByLoan.set(r.loan_id, (paidByLoan.get(r.loan_id) ?? 0) + 1)
  }

  return (
    <div>
      <PageHeader
        title="Pinjaman"
        actions={
          <Link href="/loans/new">
            <Button variant="primary">
              <Plus size={16} />
              BUAT PINJAMAN
            </Button>
          </Link>
        }
      />

      {/* Filter */}
      <form className="flex gap-3 mb-6">
        <input
          name="search"
          defaultValue={search}
          placeholder="🔍 Cari peminjam..."
          className="border-2 border-black px-4 py-2.5 bg-white focus:outline-none focus:shadow-brutal-blue focus:border-[#1A1AFF] placeholder:text-gray-400 font-body"
        />
        <select
          name="status"
          defaultValue={status ?? 'all'}
          className="border-2 border-black px-4 py-2.5 bg-white focus:outline-none appearance-none cursor-pointer font-body"
        >
          <option value="all">Semua Status</option>
          <option value="active">Aktif</option>
          <option value="overdue">Telat</option>
          <option value="completed">Lunas</option>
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
              {['Peminjam', 'Pokok', 'Bunga', 'Tenor', 'Cicilan/bln', 'Progress', 'Status'].map((h) => (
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
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-gray-500">
                  Belum ada pinjaman.
                </td>
              </tr>
            ) : (
              filtered.map((loan) => {
                const paid = paidByLoan.get(loan.id) ?? 0
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                const borrowerName = (loan.borrower as any)?.name ?? '—'
                return (
                  <tr
                    key={loan.id}
                    className="border-b-2 border-black bg-white hover:bg-cream-dark transition-colors"
                  >
                    <td className="border-r-2 border-black px-4 py-3">
                      <Link href={`/loans/${loan.id}`} className="font-bold hover:underline">
                        {borrowerName}
                      </Link>
                      <p className="text-xs text-gray-500">{formatDate(loan.start_date)}</p>
                    </td>
                    <td className="border-r-2 border-black px-4 py-3">
                      <CurrencyDisplay amount={loan.principal} size="sm" />
                    </td>
                    <td className="border-r-2 border-black px-4 py-3 font-bold">
                      {loan.interest_rate}%
                    </td>
                    <td className="border-r-2 border-black px-4 py-3 font-bold">
                      {loan.tenor_months}bln
                    </td>
                    <td className="border-r-2 border-black px-4 py-3">
                      <CurrencyDisplay amount={loan.monthly_payment} size="sm" />
                    </td>
                    <td className="border-r-2 border-black px-4 py-3 font-mono font-bold text-sm">
                      {paid}/{loan.tenor_months}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={loan.status} />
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
