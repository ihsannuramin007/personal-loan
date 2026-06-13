import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Plus } from 'lucide-react'
import { createServerClient } from '@/lib/supabase.server'
import StatusBadge from '@/components/shared/StatusBadge'
import CurrencyDisplay from '@/components/shared/CurrencyDisplay'
import LoanCard from '@/components/loans/LoanCard'
import BorrowerActions from './BorrowerActions'
import CreditScoreCard from '@/components/borrowers/CreditScoreCard'
import { formatPhoneNumber } from '@/lib/utils'
import { computeCreditScore } from '@/lib/creditScore'

interface Props {
  params: Promise<{ id: string }>
}

export default async function BorrowerDetailPage({ params }: Props) {
  const { id } = await params
  const supabase = await createServerClient()

  const { data: borrower } = await supabase
    .from('borrowers')
    .select('*')
    .eq('id', id)
    .single()

  if (!borrower) notFound()

  const { data: loans } = await supabase
    .from('loans')
    .select('*')
    .eq('borrower_id', id)
    .order('created_at', { ascending: false })

  const loanIds = (loans ?? []).map((l) => l.id)

  // Fetch all installments for stats + credit score
  const { data: allInstallments } = loanIds.length
    ? await supabase.from('installments').select('*').in('loan_id', loanIds)
    : { data: [] }

  const paidByLoan = new Map<string, number>()
  for (const inst of allInstallments ?? []) {
    if (inst.status === 'paid') {
      paidByLoan.set(inst.loan_id, (paidByLoan.get(inst.loan_id) ?? 0) + 1)
    }
  }

  const creditScore = computeCreditScore(loans ?? [], allInstallments ?? [])

  const totalBorrowed = (loans ?? []).reduce((s, l) => s + Number(l.principal), 0)
  const outstanding = (loans ?? [])
    .filter((l) => l.status !== 'completed')
    .reduce((s, l) => s + Number(l.principal), 0)
  const totalPaidInstallments = [...paidByLoan.values()].reduce((s, v) => s + v, 0)
  const activeLoans = (loans ?? []).filter((l) => l.status === 'active' || l.status === 'overdue')
  const completedLoans = (loans ?? []).filter((l) => l.status === 'completed')

  return (
    <div>
      <Link
        href="/borrowers"
        className="inline-flex items-center gap-2 text-sm font-bold mb-6 hover:opacity-70 transition-opacity"
      >
        <ArrowLeft size={16} />
        Kembali ke Peminjam
      </Link>

      {/* Profile Card */}
      <div className="bg-white border-2 border-black shadow-brutal p-6 mb-6">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-3xl font-bold font-display">{borrower.name}</h1>
              <StatusBadge status={borrower.status} />
            </div>
            {borrower.phone && (
              <p className="text-gray-600">HP: {formatPhoneNumber(borrower.phone)}</p>
            )}
            {borrower.bank_name && borrower.bank_account && (
              <p className="text-gray-600">
                Bank: {borrower.bank_name} — {borrower.bank_account}
              </p>
            )}
            {borrower.notes && (
              <p className="text-gray-500 text-sm mt-2 italic">{borrower.notes}</p>
            )}
          </div>
          <BorrowerActions borrowerId={borrower.id} borrowerName={borrower.name} />
        </div>
      </div>

      {/* Stats + Credit Score */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white border-2 border-black shadow-brutal p-5">
          <p className="text-xs font-bold uppercase tracking-widest text-gray-500 font-display mb-1">
            Total Dipinjam
          </p>
          <CurrencyDisplay amount={totalBorrowed} size="lg" />
        </div>
        <div className="bg-white border-2 border-black shadow-brutal p-5">
          <p className="text-xs font-bold uppercase tracking-widest text-gray-500 font-display mb-1">
            Outstanding
          </p>
          <CurrencyDisplay amount={outstanding} size="lg" />
        </div>
        <div className="bg-white border-2 border-black shadow-brutal p-5">
          <p className="text-xs font-bold uppercase tracking-widest text-gray-500 font-display mb-1">
            Cicilan Lunas
          </p>
          <p className="text-4xl font-bold font-display">{totalPaidInstallments}</p>
        </div>
        <div className="bg-white border-2 border-black shadow-brutal p-5">
          <p className="text-xs font-bold uppercase tracking-widest text-gray-500 font-display mb-1">
            Total Pinjaman
          </p>
          <p className="text-4xl font-bold font-display">{(loans ?? []).length}</p>
        </div>
      </div>

      {/* Credit Score */}
      <div className="mb-8">
        <CreditScoreCard score={creditScore} />
      </div>

      {/* Active Loans */}
      {activeLoans.length > 0 && (
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold font-display">Pinjaman Aktif ({activeLoans.length})</h2>
            <Link href={`/loans/new?borrower_id=${borrower.id}`}>
              <button className="inline-flex items-center gap-2 border-2 border-black px-4 py-2 font-bold bg-[#FFD700] shadow-brutal hover:shadow-brutal-sm hover:translate-x-[2px] hover:translate-y-[2px] transition-all duration-100">
                <Plus size={16} />
                BUAT PINJAMAN
              </button>
            </Link>
          </div>
          <div className="grid gap-4">
            {activeLoans.map((loan) => (
              <LoanCard
                key={loan.id}
                loan={{ ...loan, paidInstallments: paidByLoan.get(loan.id) ?? 0 }}
              />
            ))}
          </div>
        </div>
      )}

      {/* Completed Loans */}
      {completedLoans.length > 0 && (
        <div>
          <h2 className="text-xl font-bold font-display mb-4">Pinjaman Selesai ({completedLoans.length})</h2>
          <div className="grid gap-4">
            {completedLoans.map((loan) => (
              <LoanCard
                key={loan.id}
                loan={{ ...loan, paidInstallments: paidByLoan.get(loan.id) ?? 0 }}
              />
            ))}
          </div>
        </div>
      )}

      {(loans ?? []).length === 0 && (
        <div className="border-2 border-dashed border-black p-12 text-center">
          <p className="text-gray-500 mb-4">Peminjam ini belum punya pinjaman.</p>
          <Link href={`/loans/new?borrower_id=${borrower.id}`}>
            <button className="inline-flex items-center gap-2 border-2 border-black px-5 py-2.5 font-bold bg-[#FFD700] shadow-brutal hover:shadow-brutal-sm hover:translate-x-[2px] hover:translate-y-[2px] transition-all duration-100">
              <Plus size={16} />
              BUAT PINJAMAN PERTAMA
            </button>
          </Link>
        </div>
      )}
    </div>
  )
}
