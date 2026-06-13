'use server'

import { revalidatePath } from 'next/cache'
import { createServerClient } from '@/lib/supabase.server'

export async function recordAdminPayment(formData: FormData) {
  const loan_id = formData.get('loan_id') as string
  const installment_id = formData.get('installment_id') as string
  const amount = parseFloat(formData.get('amount') as string)
  const transfer_date = formData.get('transfer_date') as string
  const bank_from = (formData.get('bank_from') as string) || null
  const transfer_note = (formData.get('transfer_note') as string) || null

  if (!loan_id || !installment_id || !amount || !transfer_date) {
    return { error: 'Semua field wajib harus diisi.' }
  }
  if (amount <= 0) {
    return { error: 'Nominal harus lebih dari 0.' }
  }

  const supabase = await createServerClient()

  try {
    // Fetch primary installment to know its amount and position
    const { data: primaryInst, error: fetchErr } = await supabase
      .from('installments')
      .select('id, amount, installment_number')
      .eq('id', installment_id)
      .single()

    if (fetchErr || !primaryInst) throw fetchErr ?? new Error('Cicilan tidak ditemukan')

    // Insert payment record
    const paymentPayload = {
      loan_id,
      installment_id,
      amount,
      transfer_date,
      bank_from,
      transfer_note,
      proof_file_path: null as string | null,
      proof_file_name: null as string | null,
      source: 'admin',
      status: 'approved',
      reviewed_at: new Date().toISOString(),
    }

    let { data: payment, error: paymentError } = await supabase
      .from('payments')
      .insert(paymentPayload)
      .select()
      .single()

    // Fallback jika kolom source/nullable belum ada (migration belum dijalankan)
    if (paymentError && (paymentError.code === 'PGRST204' || paymentError.message?.includes('source'))) {
      const { source: _s, proof_file_path: _p, proof_file_name: _n, ...fallbackPayload } = paymentPayload
      const res = await supabase
        .from('payments')
        .insert({ ...fallbackPayload, proof_file_path: '', proof_file_name: '' })
        .select()
        .single()
      payment = res.data
      paymentError = res.error
    }

    if (paymentError) throw paymentError
    if (!payment) throw new Error('Payment tidak terbuat')

    const paidNow = new Date().toISOString()

    // Mark primary installment as paid
    const { error: instError } = await supabase
      .from('installments')
      .update({
        status: 'paid',
        paid_at: paidNow,
        paid_amount: primaryInst.amount,
        payment_id: payment.id,
      })
      .eq('id', installment_id)

    if (instError) throw instError

    // Cascade excess to subsequent unpaid installments
    let coveredCount = 1
    let remaining = amount - primaryInst.amount

    if (remaining > 0) {
      const { data: nextInstallments } = await supabase
        .from('installments')
        .select('id, amount')
        .eq('loan_id', loan_id)
        .in('status', ['unpaid', 'overdue'])
        .gt('installment_number', primaryInst.installment_number)
        .order('installment_number', { ascending: true })

      for (const inst of (nextInstallments ?? [])) {
        if (remaining < inst.amount) break
        const { error: cascadeErr } = await supabase
          .from('installments')
          .update({
            status: 'paid',
            paid_at: paidNow,
            paid_amount: inst.amount,
            payment_id: payment.id,
          })
          .eq('id', inst.id)
        if (cascadeErr) break
        remaining -= inst.amount
        coveredCount++
      }
    }

    // Check if all installments paid → complete loan
    const { data: unpaid } = await supabase
      .from('installments')
      .select('id')
      .eq('loan_id', loan_id)
      .not('status', 'eq', 'paid')

    if (!unpaid || unpaid.length === 0) {
      await supabase
        .from('loans')
        .update({ status: 'completed' })
        .eq('id', loan_id)
    } else {
      const { data: overdue } = await supabase
        .from('installments')
        .select('id')
        .eq('loan_id', loan_id)
        .eq('status', 'overdue')
        .limit(1)

      if (!overdue || overdue.length === 0) {
        await supabase
          .from('loans')
          .update({ status: 'active' })
          .eq('id', loan_id)
          .eq('status', 'overdue')
      }
    }

    revalidatePath(`/loans/${loan_id}`)
    revalidatePath('/loans')
    revalidatePath('/payments')
    return { success: true, coveredCount }
  } catch (err) {
    console.error('recordAdminPayment error:', err)
    return { error: 'Gagal mencatat pembayaran. Coba lagi.' }
  }
}
