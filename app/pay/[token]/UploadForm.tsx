'use client'

import { useState, useTransition, useMemo } from 'react'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import FileUpload from '@/components/shared/FileUpload'
import { createBrowserClient } from '@/lib/supabase.client'
import { CheckCircle } from 'lucide-react'
import { formatCurrency } from '@/lib/calculations'
import type { Installment } from '@/types'

interface UploadFormProps {
  loanId: string
  installmentId: string
  borrowerName: string
  installments: Installment[]
}

export default function UploadForm({ loanId, installmentId, borrowerName, installments }: UploadFormProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [isPending, startTransition] = useTransition()
  const [paymentAmount, setPaymentAmount] = useState<number>(0)

  // Live coverage preview starting from the first unpaid installment
  const coverage = useMemo(() => {
    if (!paymentAmount || paymentAmount <= 0 || installments.length === 0) return null
    let remaining = paymentAmount
    const covered: Installment[] = []
    for (const inst of installments) {
      if (remaining >= inst.amount) {
        covered.push(inst)
        remaining -= inst.amount
      } else {
        break
      }
    }
    return { covered, excess: remaining }
  }, [paymentAmount, installments])

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)

    if (!selectedFile) {
      setError('Upload foto atau file bukti transfer terlebih dahulu.')
      return
    }

    const formData = new FormData(e.currentTarget)
    const amount = parseFloat(formData.get('amount') as string)
    const transferDate = formData.get('transfer_date') as string

    if (!amount || amount <= 0) {
      setError('Nominal transfer harus lebih dari 0.')
      return
    }
    if (!transferDate) {
      setError('Tanggal transfer wajib diisi.')
      return
    }
    if (new Date(transferDate) > new Date()) {
      setError('Tanggal transfer tidak boleh di masa depan.')
      return
    }

    startTransition(async () => {
      try {
        const supabase = createBrowserClient()
        const timestamp = Date.now()
        const filePath = `uploads/${loanId}/${timestamp}_${selectedFile.name}`

        const { error: uploadError } = await supabase.storage
          .from('payment-proofs')
          .upload(filePath, selectedFile)

        if (uploadError) throw uploadError

        const { data: payment, error: paymentError } = await supabase
          .from('payments')
          .insert({
            loan_id: loanId,
            installment_id: installmentId,
            amount,
            transfer_date: transferDate,
            bank_from: (formData.get('bank_from') as string) || null,
            transfer_note: (formData.get('transfer_note') as string) || null,
            proof_file_path: filePath,
            proof_file_name: selectedFile.name,
            status: 'pending',
          })
          .select()
          .single()

        if (paymentError) throw paymentError

        await supabase
          .from('installments')
          .update({ status: 'pending' })
          .eq('id', installmentId)

        await fetch('/api/notify-payment', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ paymentId: payment.id }),
        }).catch(() => {/* best effort */})

        setSuccess(true)
      } catch (err) {
        console.error('Upload error:', err)
        setError('Gagal mengirim bukti transfer. Coba lagi.')
      }
    })
  }

  if (success) {
    return (
      <div className="bg-white border-2 border-black shadow-brutal p-8 text-center">
        <CheckCircle className="mx-auto mb-4 text-[#00C853]" size={48} />
        <h2 className="text-2xl font-bold font-display mb-2">Berhasil Terkirim!</h2>
        <p className="text-gray-600 mb-2">
          Bukti transfer kamu sudah kami terima.
        </p>
        <p className="text-gray-600">
          Kami akan memverifikasi dalam 1x24 jam.
        </p>
        <p className="font-bold mt-4">Terima kasih, {borrowerName}! 🙏</p>
      </div>
    )
  }

  const today = new Date().toISOString().split('T')[0]
  const monthlyAmount = installments[0]?.amount ?? 0

  return (
    <div className="bg-white border-2 border-black shadow-brutal p-6">
      <h2 className="text-xl font-bold font-display mb-5 pb-3 border-b-2 border-black">
        Upload Bukti Transfer
      </h2>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="flex flex-col gap-1.5">
          <Input
            name="amount"
            type="number"
            label="Nominal Transfer *"
            prefix="Rp"
            placeholder="0"
            value={paymentAmount || ''}
            onChange={(e) => setPaymentAmount(parseFloat(e.target.value) || 0)}
          />
          {monthlyAmount > 0 && (
            <p className="text-xs text-gray-500">
              Cicilan bulan ini: <strong>{formatCurrency(monthlyAmount)}</strong> — bayar lebih untuk menutup beberapa cicilan sekaligus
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
                  ⚡ Nominal ini akan menutup {coverage.covered.length} cicilan (#{coverage.covered[0].installment_number} s/d #{coverage.covered[coverage.covered.length - 1].installment_number})
                </p>
                <p className="text-green-600 text-xs mt-0.5">
                  Tenor dipercepat {coverage.covered.length - 1} bulan
                  {coverage.excess > 0 && ` · Sisa ${formatCurrency(coverage.excess)} dikonfirmasi admin`}
                </p>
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
          label="Tanggal Transfer *"
          defaultValue={today}
          max={today}
          required
        />
        <Input
          name="bank_from"
          label="Bank Pengirim"
          placeholder="BCA, Mandiri, BNI, dll"
        />
        <div className="flex flex-col gap-1.5">
          <label className="block text-sm font-bold uppercase tracking-wide font-display">
            Keterangan
          </label>
          <textarea
            name="transfer_note"
            rows={2}
            placeholder="Cicilan bulan ke-3, dll..."
            className="w-full bg-white text-black border-2 border-black px-4 py-3 font-body focus:outline-none focus:border-[#1A1AFF] placeholder:text-gray-400 resize-none"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="block text-sm font-bold uppercase tracking-wide font-display">
            Foto Bukti Transfer *
          </label>
          <FileUpload
            onFileSelect={(file) => setSelectedFile(file)}
            onClear={() => setSelectedFile(null)}
          />
        </div>

        {error && (
          <div className="border-2 border-[#FF4747] bg-[#FFE8E8] px-4 py-3">
            <p className="text-[#FF4747] font-bold text-sm">{error}</p>
          </div>
        )}

        <Button
          type="submit"
          variant="primary"
          className="w-full justify-center"
          loading={isPending}
        >
          KIRIM BUKTI TRANSFER →
        </Button>
      </form>
    </div>
  )
}
