import Link from 'next/link'
import { createServerClient } from '@/lib/supabase.server'
import MetricCard from '@/components/dashboard/MetricCard'
import BrutalCard from '@/components/shared/BrutalCard'
import StatusBadge from '@/components/shared/StatusBadge'
import CurrencyDisplay from '@/components/shared/CurrencyDisplay'
import { formatDate, formatRelativeTime } from '@/lib/utils'

export default async function DashboardPage() {
  const supabase = await createServerClient()

  const now = new Date()
  const sevenDaysLater = new Date(now)
  sevenDaysLater.setDate(sevenDaysLater.getDate() + 7)

  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString()

  const [
    { data: activeLoans },
    { count: overdueCount },
    { data: cashIn },
    { data: upcoming },
    { data: pendingPayments },
  ] = await Promise.all([
    // Total outstanding (active + overdue loans)
    supabase
      .from('loans')
      .select('principal')
      .in('status', ['active', 'overdue']),

    // Count overdue installments
    supabase
      .from('installments')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'overdue'),

    // Kas masuk bulan ini
    supabase
      .from('payments')
      .select('amount')
      .eq('status', 'approved')
      .gte('reviewed_at', startOfMonth),

    // Jatuh tempo 7 hari ke depan
    supabase
      .from('installments')
      .select('*, loan:loans(*, borrower:borrowers(name))')
      .in('status', ['unpaid', 'overdue'])
      .lte('due_date', sevenDaysLater.toISOString().split('T')[0])
      .order('due_date', { ascending: true })
      .limit(10),

    // Pembayaran pending
    supabase
      .from('payments')
      .select('*, loan:loans(*, borrower:borrowers(name))')
      .eq('status', 'pending')
      .order('created_at', { ascending: false })
      .limit(10),
  ])

  const totalOutstanding = (activeLoans ?? []).reduce((sum, l) => sum + Number(l.principal), 0)
  const activeCount = (activeLoans ?? []).length
  const cashInTotal = (cashIn ?? []).reduce((sum, p) => sum + Number(p.amount), 0)

  const dayName = now.toLocaleDateString('id-ID', { weekday: 'long' })
  const dateStr = now.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold font-display">Dashboard</h1>
        <p className="text-sm text-gray-500 font-bold">{dayName}, {dateStr}</p>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <MetricCard
          label="Total Outstanding"
          value={totalOutstanding}
          isCurrency
          accentColor="#1A1AFF"
        />
        <MetricCard
          label="Pinjaman Aktif"
          value={activeCount}
          accentColor="#FFD700"
        />
        <MetricCard
          label="Telat Bayar"
          value={overdueCount ?? 0}
          accentColor="#FF4747"
        />
        <MetricCard
          label="Kas Masuk Bulan Ini"
          value={cashInTotal}
          isCurrency
          accentColor="#00C853"
        />
      </div>

      {/* Two column section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Jatuh Tempo */}
        <BrutalCard title="Jatuh Tempo 7 Hari" yellowHeader>
          {(upcoming?.length ?? 0) === 0 ? (
            <p className="text-gray-500 text-center py-4">Tidak ada cicilan jatuh tempo.</p>
          ) : (
            <div className="overflow-x-auto -mx-6 -mb-6">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b-2 border-black text-xs font-bold uppercase tracking-wide text-gray-500">
                    <th className="px-6 py-2 text-left">Peminjam</th>
                    <th className="px-6 py-2 text-left">Jatuh Tempo</th>
                    <th className="px-6 py-2 text-right">Nominal</th>
                    <th className="px-6 py-2 text-left">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {upcoming!.map((inst) => {
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    const loan = inst.loan as any
                    return (
                      <tr
                        key={inst.id}
                        className={`border-b border-black/10 hover:bg-cream-dark transition-colors ${
                          inst.status === 'overdue' ? 'bg-[#FFE8E8]' : ''
                        }`}
                      >
                        <td className="px-6 py-3 font-bold text-sm">
                          {loan?.borrower?.name ?? '—'}
                        </td>
                        <td className="px-6 py-3 text-sm">{formatDate(inst.due_date)}</td>
                        <td className="px-6 py-3 text-right">
                          <CurrencyDisplay amount={inst.amount} size="sm" />
                        </td>
                        <td className="px-6 py-3">
                          <StatusBadge status={inst.status} />
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </BrutalCard>

        {/* Bukti Masuk (Pending) */}
        <BrutalCard
          title="Bukti Transfer Masuk"
          yellowHeader
          titleRight={
            <Link href="/payments" className="text-xs font-bold underline hover:opacity-70">
              Lihat Semua
            </Link>
          }
        >
          {(pendingPayments?.length ?? 0) === 0 ? (
            <p className="text-gray-500 text-center py-4">Tidak ada bukti pending.</p>
          ) : (
            <div className="space-y-3 -mb-2">
              {pendingPayments!.map((payment) => {
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                const loan = payment.loan as any
                return (
                  <div
                    key={payment.id}
                    className="flex items-center justify-between border-b border-black/10 pb-3"
                  >
                    <div>
                      <p className="font-bold text-sm">{loan?.borrower?.name ?? '—'}</p>
                      <p className="text-xs text-gray-500">{formatRelativeTime(payment.created_at)}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <CurrencyDisplay amount={payment.amount} size="sm" />
                      <Link
                        href={`/payments/${payment.id}`}
                        className="border-2 border-black px-3 py-1 text-xs font-bold shadow-brutal-sm hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px] transition-all duration-100"
                      >
                        LIHAT
                      </Link>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </BrutalCard>
      </div>
    </div>
  )
}
