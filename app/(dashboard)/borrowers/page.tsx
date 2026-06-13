import Link from 'next/link'
import { createServerClient } from '@/lib/supabase.server'
import PageHeader from '@/components/shared/PageHeader'
import Button from '@/components/ui/Button'
import StatusBadge from '@/components/shared/StatusBadge'
import CurrencyDisplay from '@/components/shared/CurrencyDisplay'
import { formatPhoneNumber } from '@/lib/utils'
import { Plus } from 'lucide-react'

interface SearchParams {
  search?: string
  status?: string
}

export default async function BorrowersPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const { search, status } = await searchParams
  const supabase = await createServerClient()

  let query = supabase
    .from('borrowers')
    .select('*')
    .order('name', { ascending: true })

  if (status && status !== 'all') {
    query = query.eq('status', status)
  }
  if (search) {
    query = query.ilike('name', `%${search}%`)
  }

  const { data: borrowers } = await query

  // Get loan counts and outstanding per borrower
  const borrowerIds = (borrowers ?? []).map((b) => b.id)
  const { data: loanStats } = borrowerIds.length
    ? await supabase
        .from('loans')
        .select('borrower_id, status, principal')
        .in('borrower_id', borrowerIds)
    : { data: [] }

  const statsMap = new Map<string, { activeLoanCount: number; outstanding: number }>()
  for (const loan of loanStats ?? []) {
    const existing = statsMap.get(loan.borrower_id) ?? { activeLoanCount: 0, outstanding: 0 }
    if (loan.status === 'active' || loan.status === 'overdue') {
      existing.activeLoanCount++
      existing.outstanding += Number(loan.principal)
    }
    statsMap.set(loan.borrower_id, existing)
  }

  return (
    <div>
      <PageHeader
        title={`Peminjam ${borrowers?.length ? `(${borrowers.length})` : ''}`}
        actions={
          <Link href="/borrowers/new">
            <Button variant="primary">
              <Plus size={16} />
              TAMBAH PEMINJAM
            </Button>
          </Link>
        }
      />

      {/* Filter bar */}
      <form className="flex gap-3 mb-6">
        <input
          name="search"
          defaultValue={search}
          placeholder="🔍 Cari nama..."
          className="border-2 border-black px-4 py-2.5 bg-white focus:outline-none focus:shadow-brutal-blue focus:border-[#1A1AFF] placeholder:text-gray-400 font-body"
        />
        <select
          name="status"
          defaultValue={status ?? 'all'}
          className="border-2 border-black px-4 py-2.5 bg-white focus:outline-none appearance-none cursor-pointer font-body"
        >
          <option value="all">Semua Status</option>
          <option value="active">Aktif</option>
          <option value="inactive">Nonaktif</option>
        </select>
        <button
          type="submit"
          className="border-2 border-black px-5 py-2.5 bg-white font-bold shadow-brutal hover:shadow-brutal-sm hover:translate-x-[2px] hover:translate-y-[2px] transition-all duration-100"
        >
          Filter
        </button>
      </form>

      {/* Table */}
      <div className="border-2 border-black shadow-brutal overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-[#FFD700]">
              {['Nama', 'No. HP', 'Pinjaman Aktif', 'Outstanding', 'Status'].map((h) => (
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
            {(borrowers ?? []).length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-gray-500">
                  Belum ada peminjam.
                </td>
              </tr>
            ) : (
              (borrowers ?? []).map((b) => {
                const stats = statsMap.get(b.id) ?? { activeLoanCount: 0, outstanding: 0 }
                return (
                  <tr
                    key={b.id}
                    className="border-b-2 border-black bg-white hover:bg-cream-dark transition-colors cursor-pointer"
                  >
                    <td className="border-r-2 border-black px-4 py-3">
                      <Link href={`/borrowers/${b.id}`} className="font-bold hover:underline">
                        {b.name}
                      </Link>
                    </td>
                    <td className="border-r-2 border-black px-4 py-3 text-sm">
                      {formatPhoneNumber(b.phone)}
                    </td>
                    <td className="border-r-2 border-black px-4 py-3 font-bold text-center">
                      {stats.activeLoanCount}
                    </td>
                    <td className="border-r-2 border-black px-4 py-3">
                      <CurrencyDisplay amount={stats.outstanding} size="sm" />
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={b.status} />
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
