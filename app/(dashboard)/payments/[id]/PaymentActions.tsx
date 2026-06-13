'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import Button from '@/components/ui/Button'
import Modal from '@/components/ui/Modal'
import { approvePayment, rejectPayment } from '@/app/actions/payments'
import { useToast } from '@/components/ui/Toast'
import { CheckCircle, XCircle } from 'lucide-react'

interface PaymentActionsProps {
  paymentId: string
  installmentId: string | null
  loanId: string
}

export default function PaymentActions({ paymentId, installmentId, loanId }: PaymentActionsProps) {
  const router = useRouter()
  const { success, error: showError } = useToast()
  const [showRejectModal, setShowRejectModal] = useState(false)
  const [rejectReason, setRejectReason] = useState('')
  const [showApproveConfirm, setShowApproveConfirm] = useState(false)
  const [isPending, startTransition] = useTransition()

  function handleApprove() {
    if (!installmentId) {
      showError('Cicilan tidak ditemukan. Tidak bisa approve.')
      return
    }
    startTransition(async () => {
      const result = await approvePayment(paymentId, installmentId, loanId)
      if (result?.error) {
        showError(result.error)
      } else {
        success('Pembayaran berhasil disetujui!')
        setShowApproveConfirm(false)
        router.push('/payments')
      }
    })
  }

  function handleReject() {
    if (!installmentId) {
      showError('Cicilan tidak ditemukan.')
      return
    }
    startTransition(async () => {
      const result = await rejectPayment(paymentId, installmentId, loanId, rejectReason || undefined)
      if (result?.error) {
        showError(result.error)
      } else {
        success('Pembayaran ditolak.')
        setShowRejectModal(false)
        router.push('/payments')
      }
    })
  }

  return (
    <>
      <div className="bg-white border-2 border-black shadow-brutal p-6 flex items-center gap-4">
        <Button
          variant="primary"
          onClick={() => setShowApproveConfirm(true)}
          className="flex-1 justify-center"
        >
          <CheckCircle size={18} />
          APPROVE PEMBAYARAN
        </Button>
        <Button
          variant="danger"
          onClick={() => setShowRejectModal(true)}
          className="flex-1 justify-center"
        >
          <XCircle size={18} />
          TOLAK
        </Button>
      </div>

      {/* Approve confirm */}
      <Modal
        open={showApproveConfirm}
        onClose={() => setShowApproveConfirm(false)}
        title="Approve Pembayaran"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setShowApproveConfirm(false)} disabled={isPending}>
              Batal
            </Button>
            <Button variant="primary" onClick={handleApprove} loading={isPending}>
              APPROVE
            </Button>
          </>
        }
      >
        <p>Yakin ingin menyetujui pembayaran ini? Cicilan akan ditandai sebagai <strong>LUNAS</strong>.</p>
      </Modal>

      {/* Reject modal */}
      <Modal
        open={showRejectModal}
        onClose={() => setShowRejectModal(false)}
        title="Tolak Pembayaran"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setShowRejectModal(false)} disabled={isPending}>
              Batal
            </Button>
            <Button variant="danger" onClick={handleReject} loading={isPending}>
              TOLAK PEMBAYARAN
            </Button>
          </>
        }
      >
        <p className="mb-4">Cicilan akan dikembalikan ke status belum bayar.</p>
        <div className="flex flex-col gap-1.5">
          <label className="block text-sm font-bold uppercase tracking-wide font-display">
            Alasan Penolakan (opsional)
          </label>
          <textarea
            rows={3}
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            placeholder="Nominal tidak sesuai, bukti tidak jelas, dll..."
            className="w-full bg-white text-black border-2 border-black px-4 py-3 font-body focus:outline-none focus:border-[#1A1AFF] placeholder:text-gray-400 resize-none"
          />
        </div>
      </Modal>
    </>
  )
}
