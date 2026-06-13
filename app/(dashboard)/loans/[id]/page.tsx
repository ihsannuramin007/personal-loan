import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { createServerClient } from '@/lib/supabase.server'
import StatusBadge from '@/components/shared/StatusBadge'
import CurrencyDisplay from '@/components/shared/CurrencyDisplay'
import InstallmentTable from '@/components/loans/InstallmentTable'
import ProgressBar from '@/components/shared/ProgressBar'
import CopyLinkButton from './CopyLinkButton'
import AdminPaymentModal from './AdminPaymentModal'
import { formatDate, getUploadUrl } from '@/lib/utils'

interface Props {
  params: Promise<{ id: string }>
}

export default async function LoanDetailPage({ params }: Props) {
  const { id } = await params
  const supabase = await createServerClient()

  const { data: loan } = await supabase
    .from('loans')
    .select('*, borrower:borrowers(*)')
    .eq('id', id)
    .single()

  if (!loan) notFound()

  const { data: installments } = await supabase
    .from('installments')
    .select('*')
    .eq('loan_id', id)
    .order('installment_number', { ascending: true })

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const borrower = loan.borrower as any
  const paidCount = (installments ?? []).filter((i) => i.status === 'paid').length
  const outstanding = loan.principal - (paidCount / loan.tenor_months) * loan.principal
  const uploadUrl = getUploadUrl(loan.upload_token)

  return (
    <div>
      <Link
        href={`/borrowers/${loan.borrower_id}`}
        className="inline-flex items-center gap-2 text-sm font-bold mb-6 hover:opacity-70 transition-opacity"
      >
        <ArrowLeft size={16} />
        Kembali ke {borrower?.name}
      </Link>

      {/* Header Card */}
      <div className="bg-white border-2 border-black shadow-brutal p-6 mb-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-2xl font-bold font-display">
                Pinjaman {formatDate(loan.start_date)}
              </h1>
              <StatusBadge status={loan.status} />
            </div>
            <p className="text-gray-600">
              <CurrencyDisplay amount={loan.principal} className="inline" />
              {' · '}
              {loan.interest_rate}%
              {loan.interest_type === 'flat_percentage' ? ' flat' : '/bln'}
              {' · '}
              {loan.tenor_months} bulan
            </p>
          </div>
          <AdminPaymentModal
            loanId={loan.id}
            installments={installments ?? []}
          />
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white border-2 border-black shadow-brutal p-5">
          <p className="text-xs font-bold uppercase tracking-widest text-gray-500 font-display mb-1">
            Cicilan/Bulan
          </p>
          <CurrencyDisplay amount={loan.monthly_payment} size="lg" />
        </div>
        <div className="bg-white border-2 border-black shadow-brutal p-5">
          <p className="text-xs font-bold uppercase tracking-widest text-gray-500 font-display mb-1">
            Sudah Dibayar
          </p>
          <p className="text-3xl font-bold font-display">{paidCount} cicilan</p>
        </div>
        <div className="bg-white border-2 border-black shadow-brutal p-5">
          <p className="text-xs font-bold uppercase tracking-widest text-gray-500 font-display mb-1">
            Sisa Cicilan
          </p>
          <p className="text-3xl font-bold font-display">{loan.tenor_months - paidCount} lagi</p>
        </div>
        <div className="bg-white border-2 border-black shadow-brutal p-5">
          <p className="text-xs font-bold uppercase tracking-widest text-gray-500 font-display mb-1">
            Outstanding
          </p>
          <CurrencyDisplay amount={outstanding} size="lg" />
        </div>
      </div>

      {/* Progress bar */}
      <div className="bg-white border-2 border-black shadow-brutal p-5 mb-6">
        <ProgressBar current={paidCount} total={loan.tenor_months} />
      </div>

      {/* Upload link */}
      <div className="bg-white border-2 border-black shadow-brutal p-5 mb-6">
        <p className="text-sm font-bold uppercase tracking-wide font-display mb-2">
          Link Upload Bukti Transfer (Bagikan ke Peminjam)
        </p>
        <div className="flex items-center gap-3">
          <code className="flex-1 bg-cream-dark border-2 border-black px-4 py-2.5 text-sm font-mono truncate">
            {uploadUrl}
          </code>
          <CopyLinkButton url={uploadUrl} />
        </div>
      </div>

      {/* Installment table */}
      <div className="border-2 border-black shadow-brutal">
        <div className="bg-[#FFD700] border-b-2 border-black px-5 py-3">
          <h2 className="font-bold font-display text-lg">Jadwal Cicilan</h2>
        </div>
        <InstallmentTable installments={installments ?? []} loan={loan} />
      </div>
    </div>
  )
}
