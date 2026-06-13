import { notFound } from 'next/navigation'
import { createServerClient } from '@/lib/supabase.server'
import UploadForm from './UploadForm'
import StatusBadge from '@/components/shared/StatusBadge'
import CurrencyDisplay from '@/components/shared/CurrencyDisplay'
import { formatDate } from '@/lib/utils'

interface Props {
  params: Promise<{ token: string }>
}

export default async function PublicUploadPage({ params }: Props) {
  const { token } = await params
  const supabase = await createServerClient()

  const { data: loan } = await supabase
    .from('loans')
    .select('*, borrower:borrowers(*)')
    .eq('upload_token', token)
    .single()

  if (!loan) notFound()

  // Fetch all unpaid installments (for overpayment preview)
  const { data: unpaidInstallments } = await supabase
    .from('installments')
    .select('*')
    .eq('loan_id', loan.id)
    .in('status', ['unpaid', 'overdue'])
    .order('installment_number', { ascending: true })

  const nextInstallment = unpaidInstallments?.[0] ?? null

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const borrower = loan.borrower as any

  return (
    <div className="min-h-screen bg-cream flex flex-col items-center justify-start py-12 px-4">
      {/* Logo */}
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold font-display tracking-tight">LOAN TRACKER</h1>
      </div>

      <div className="w-full max-w-lg space-y-5">
        {/* Info card */}
        <div className="bg-white border-2 border-black shadow-brutal p-6">
          <p className="text-sm font-bold uppercase tracking-wide text-gray-500 font-display mb-2">
            Informasi Cicilan
          </p>
          <p className="text-2xl font-bold font-display mb-4">
            Halo, {borrower?.name}! 👋
          </p>

          {nextInstallment ? (
            <>
              <p className="text-gray-600 mb-4">
                Bayar cicilan ke-<strong>{nextInstallment.installment_number}</strong> dari{' '}
                <strong>{loan.tenor_months}</strong>
              </p>
              <div className="flex items-center justify-between border-t-2 border-black pt-4">
                <div>
                  <p className="text-xs text-gray-500 font-display uppercase tracking-wide mb-1">
                    Nominal Cicilan
                  </p>
                  <CurrencyDisplay amount={nextInstallment.amount} size="lg" />
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-500 font-display uppercase tracking-wide mb-1">
                    Jatuh Tempo
                  </p>
                  <p className="font-bold">{formatDate(nextInstallment.due_date)}</p>
                  <StatusBadge status={nextInstallment.status} className="mt-1" />
                </div>
              </div>
            </>
          ) : (
            <div className="border-2 border-[#00C853] bg-[#E0F7E9] p-4">
              <p className="font-bold text-green-700">✓ Semua cicilan sudah lunas. Terima kasih!</p>
            </div>
          )}
        </div>

        {/* Upload form — only if there's pending installment */}
        {nextInstallment && (
          <UploadForm
            loanId={loan.id}
            installmentId={nextInstallment.id}
            borrowerName={borrower?.name ?? ''}
            installments={unpaidInstallments ?? []}
          />
        )}
      </div>
    </div>
  )
}
