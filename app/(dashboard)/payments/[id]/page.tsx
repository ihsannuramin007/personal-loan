import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { createServerClient } from '@/lib/supabase.server'
import StatusBadge from '@/components/shared/StatusBadge'
import CurrencyDisplay from '@/components/shared/CurrencyDisplay'
import ProofPreview from '@/components/payments/ProofPreview'
import PaymentActions from './PaymentActions'
import { formatDate } from '@/lib/utils'

interface Props {
  params: Promise<{ id: string }>
}

export default async function PaymentDetailPage({ params }: Props) {
  const { id } = await params
  const supabase = await createServerClient()

  const { data: payment } = await supabase
    .from('payments')
    .select('*, loan:loans(*, borrower:borrowers(*)), installment:installments(*)')
    .eq('id', id)
    .single()

  if (!payment) notFound()

  // Get signed URL for the file
  const { data: fileData } = await supabase.storage
    .from('payment-proofs')
    .createSignedUrl(payment.proof_file_path, 3600)

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const loan = payment.loan as any
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const installment = payment.installment as any
  const borrower = loan?.borrower

  return (
    <div>
      <Link
        href="/payments"
        className="inline-flex items-center gap-2 text-sm font-bold mb-6 hover:opacity-70 transition-opacity"
      >
        <ArrowLeft size={16} />
        Kembali ke Pembayaran
      </Link>

      <div className="flex items-center gap-4 mb-8">
        <h1 className="text-3xl font-bold font-display">Review Bukti Transfer</h1>
        <StatusBadge status={payment.status} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Info Panel */}
        <div className="bg-white border-2 border-black shadow-brutal p-6">
          <h2 className="font-bold font-display text-lg mb-4 pb-3 border-b-2 border-black">
            Informasi Pembayaran
          </h2>
          <div className="space-y-3">
            <Row label="Peminjam" value={borrower?.name ?? '—'} bold />
            <Row
              label="Cicilan ke"
              value={
                installment
                  ? `${installment.installment_number} dari ${loan?.tenor_months}`
                  : '—'
              }
            />
            <Row label="Nominal Klaim" value={<CurrencyDisplay amount={payment.amount} size="sm" />} />
            {installment && (
              <Row
                label="Nominal Seharusnya"
                value={<CurrencyDisplay amount={installment.amount} size="sm" />}
              />
            )}
            <Row label="Tanggal Transfer" value={formatDate(payment.transfer_date)} />
            <Row label="Bank Pengirim" value={payment.bank_from ?? '—'} />
            <Row label="Keterangan" value={payment.transfer_note ?? '—'} />
            <Row label="Dikirim pada" value={formatDate(payment.created_at)} />
            {payment.status === 'rejected' && payment.rejection_reason && (
              <div className="border-2 border-[#FF4747] bg-[#FFE8E8] p-3">
                <p className="text-xs font-bold uppercase text-[#FF4747] font-display mb-1">
                  Alasan Penolakan
                </p>
                <p className="text-sm">{payment.rejection_reason}</p>
              </div>
            )}
          </div>
        </div>

        {/* Preview Panel */}
        <div>
          <h2 className="font-bold font-display text-lg mb-4">Bukti Transfer</h2>
          {fileData?.signedUrl ? (
            <ProofPreview
              fileUrl={fileData.signedUrl}
              fileName={payment.proof_file_name}
            />
          ) : (
            <div className="border-2 border-black bg-cream-dark p-8 text-center text-gray-500">
              File tidak dapat dimuat.
            </div>
          )}
        </div>
      </div>

      {/* Actions — only for pending */}
      {payment.status === 'pending' && (
        <PaymentActions
          paymentId={payment.id}
          installmentId={payment.installment_id}
          loanId={payment.loan_id}
        />
      )}
    </div>
  )
}

function Row({
  label,
  value,
  bold,
}: {
  label: string
  value: React.ReactNode
  bold?: boolean
}) {
  return (
    <div className="flex justify-between items-center py-1.5 border-b border-black/10">
      <span className="text-xs font-bold uppercase tracking-wide text-gray-500 font-display">
        {label}
      </span>
      <span className={bold ? 'font-bold' : 'text-sm'}>{value}</span>
    </div>
  )
}
