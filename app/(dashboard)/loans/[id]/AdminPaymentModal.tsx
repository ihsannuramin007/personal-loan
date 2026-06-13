'use client'

import { useState, useTransition, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { PlusCircle } from 'lucide-react'
import Button from '@/components/ui/Button'
import Modal from '@/components/ui/Modal'
import Input from '@/components/ui/Input'
import SearchableSelect from '@/components/shared/SearchableSelect'
import { recordAdminPayment } from '@/app/actions/adminPayments'
import { useToast } from '@/components/ui/Toast'
import { formatCurrency } from '@/lib/calculations'
import type { Installment } from '@/types'

interface AdminPaymentModalProps {
  loanId: string
  installments: Installment[]
}

export default function AdminPaymentModal({ loanId, installments }: AdminPaymentModalProps) {
  const router = useRouter()
  const { success, error: showError } = useToast()
  const [open, setOpen] = useState(false)
  const [isPending, startTransition] = useTransition()
  const [selectedInstallmentId, setSelectedInstallmentId] = useState('')
  const [paymentAmount, setPaymentAmount] = useState<number>(0)

  const unpaidInstallments = installments.filter(
    (i) => i.status === 'unpaid' || i.status === 'overdue'
  )

  const installmentOptions = unpaidInstallments.map((i) => ({
    value: i.id,
    label: `Cicilan ke-${i.installment_number} — ${formatCurrency(i.amount)} (Jatuh tempo: ${new Date(i.due_date).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })})`,
  }))

  const selectedInstallment = installments.find((i) => i.id === selectedInstallmentId)

  // Live coverage preview: how many installments does this payment cover?
  const coverage = useMemo(() => {
    if (!paymentAmount || !selectedInstallmentId) return null
    const startIdx = unpaidInstallments.findIndex((i) => i.id === selectedInstallmentId)
    if (startIdx === -1) return null
    let remaining = paymentAmount
    const covered: Installment[] = []
    for (let i = startIdx; i < unpaidInstallments.length; i++) {
      const inst = unpaidInstallments[i]
      if (remaining >= inst.amount) {
        covered.push(inst)
        remaining -= inst.amount
      } else {
        break
      }
    }
    return { covered, excess: remaining }
  }, [paymentAmount, selectedInstallmentId, unpaidInstallments])

  function handleInstallmentChange(id: string) {
    setSelectedInstallmentId(id)
    const inst = installments.find((i) => i.id === id)
    if (inst) setPaymentAmount(inst.amount)
  }

  function handleSubmit(formData: FormData) {
    formData.set('loan_id', loanId)
    startTransition(async () => {
      const result = await recordAdminPayment(formData)
      if (result?.error) {
        showError(result.error)
      } else {
        const count = result?.coveredCount ?? 1
        success(count > 1 ? `${count} cicilan berhasil ditutup!` : 'Pembayaran berhasil dicatat!')
        setOpen(false)
        setSelectedInstallmentId('')
        setPaymentAmount(0)
        router.refresh()
      }
    })
  }

  const today = new Date().toISOString().split('T')[0]

  return (
    <>
      <Button
        variant="secondary"
        size="sm"
        onClick={() => setOpen(true)}
        disabled={unpaidInstallments.length === 0}
      >
        <PlusCircle size={15} />
        CATAT PEMBAYARAN
      </Button>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Catat Pembayaran (Admin)"
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)} disabled={isPending}>
              Batal
            </Button>
            <Button
              variant="primary"
              form="admin-payment-form"
              type="submit"
              loading={isPending}
            >
              SIMPAN PEMBAYARAN →
            </Button>
          </>
        }
      >
        {unpaidInstallments.length === 0 ? (
          <p className="text-gray-500 text-center py-4">Semua cicilan sudah lunas.</p>
        ) : (
          <form id="admin-payment-form" action={handleSubmit} className="space-y-4">
            <input type="hidden" name="loan_id" value={loanId} />

            <SearchableSelect
              name="installment_id"
              label="Mulai dari Cicilan *"
              options={installmentOptions}
              placeholder="Pilih cicilan..."
              required
              onChange={handleInstallmentChange}
            />

            <div className="flex flex-col gap-1.5">
              <Input
                name="amount"
                type="number"
                label="Nominal Pembayaran *"
                prefix="Rp"
                placeholder="0"
                value={paymentAmount || ''}
                onChange={(e) => setPaymentAmount(parseFloat(e.target.value) || 0)}
              />
              {selectedInstallment && (
                <p className="text-xs text-gray-500">
                  Cicilan normal: <strong>{formatCurrency(selectedInstallment.amount)}</strong> — bayar lebih untuk menutup cicilan berikutnya sekaligus
                </p>
              )}
            </div>

            {/* Coverage preview */}
            {coverage && coverage.covered.length > 0 && (
              <div className={`border-2 px-4 py-3 ${
                coverage.covered.length > 1
                  ? 'border-[#00C853] bg-[#E0F7E9]'
                  : 'border-black/20 bg-cream-dark'
              }`}>
                {coverage.covered.length > 1 ? (
                  <>
                    <p className="text-green-700 font-bold text-sm">
                      ⚡ Menutup {coverage.covered.length} cicilan sekaligus (#{coverage.covered[0].installment_number} s/d #{coverage.covered[coverage.covered.length - 1].installment_number})
                    </p>
                    {coverage.excess > 0 && (
                      <p className="text-green-600 text-xs mt-0.5">
                        Sisa {formatCurrency(coverage.excess)} tidak dialokasikan ke cicilan manapun
                      </p>
                    )}
                  </>
                ) : (
                  <p className="text-gray-600 text-sm">
                    Menutup cicilan ke-{coverage.covered[0].installment_number}
                  </p>
                )}
              </div>
            )}

            <Input
              name="transfer_date"
              type="date"
              label="Tanggal Pembayaran *"
              defaultValue={today}
              max={today}
              required
            />

            <Input
              name="bank_from"
              label="Bank / Metode Pembayaran"
              placeholder="BCA, Tunai, Transfer, dll"
            />

            <div className="flex flex-col gap-1.5">
              <label className="block text-sm font-bold uppercase tracking-wide font-display">
                Keterangan
              </label>
              <textarea
                name="transfer_note"
                rows={2}
                placeholder="Catatan pembayaran..."
                className="w-full bg-white text-black border-2 border-black px-4 py-3 font-body focus:outline-none focus:border-[#1A1AFF] placeholder:text-gray-400 resize-none"
              />
            </div>

            <div className="border-2 border-black bg-cream-dark px-4 py-3 text-xs font-bold">
              ⚡ Pembayaran admin langsung disetujui — cicilan ditandai LUNAS otomatis.
            </div>
          </form>
        )}
      </Modal>
    </>
  )
}
