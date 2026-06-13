'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createServerClient } from '@/lib/supabase.server'
import { sendLoanCompletedNotification } from '@/lib/email'

export async function approvePayment(paymentId: string, installmentId: string, loanId: string) {
  const supabase = await createServerClient()

  try {
    // Fetch payment amount and primary installment before RPC
    const [{ data: paymentData }, { data: instData }] = await Promise.all([
      supabase.from('payments').select('amount').eq('id', paymentId).single(),
      supabase.from('installments').select('amount, installment_number').eq('id', installmentId).single(),
    ])

    const { error } = await supabase.rpc('approve_payment', {
      p_payment_id: paymentId,
      p_installment_id: installmentId,
    })

    if (error) throw error

    // Cascade excess payment to subsequent unpaid installments
    if (paymentData && instData) {
      const excess = paymentData.amount - instData.amount
      if (excess > 0) {
        const paidNow = new Date().toISOString()
        const { data: nextInstallments } = await supabase
          .from('installments')
          .select('id, amount')
          .eq('loan_id', loanId)
          .in('status', ['unpaid', 'overdue'])
          .gt('installment_number', instData.installment_number)
          .order('installment_number', { ascending: true })

        let remaining = excess
        for (const inst of (nextInstallments ?? [])) {
          if (remaining < inst.amount) break
          const { error: cascadeErr } = await supabase
            .from('installments')
            .update({
              status: 'paid',
              paid_at: paidNow,
              paid_amount: inst.amount,
              payment_id: paymentId,
            })
            .eq('id', inst.id)
          if (cascadeErr) break
          remaining -= inst.amount
        }

        // Re-check if loan is now complete after cascade
        const { data: unpaid } = await supabase
          .from('installments')
          .select('id')
          .eq('loan_id', loanId)
          .not('status', 'eq', 'paid')

        if (!unpaid || unpaid.length === 0) {
          await supabase.from('loans').update({ status: 'completed' }).eq('id', loanId)
        }
      }
    }

    // Cek apakah loan selesai untuk kirim notif
    const { data: loan } = await supabase
      .from('loans')
      .select('*, borrower:borrowers(*)')
      .eq('id', loanId)
      .single()

    if (loan?.status === 'completed' && loan.borrower) {
      await sendLoanCompletedNotification(loan, loan.borrower).catch(console.error)
    }

    revalidatePath('/payments')
    revalidatePath(`/payments/${paymentId}`)
    revalidatePath(`/loans/${loanId}`)
    return { success: true }
  } catch (err) {
    console.error('approvePayment error:', err)
    return { error: 'Gagal menyetujui pembayaran.' }
  }
}

export async function rejectPayment(
  paymentId: string,
  installmentId: string,
  loanId: string,
  reason?: string
) {
  const supabase = await createServerClient()

  try {
    // Update payment
    const { error: paymentError } = await supabase
      .from('payments')
      .update({
        status: 'rejected',
        reviewed_at: new Date().toISOString(),
        rejection_reason: reason || null,
      })
      .eq('id', paymentId)

    if (paymentError) throw paymentError

    // Kembalikan installment ke unpaid (atau overdue jika sudah lewat jatuh tempo)
    const { data: inst } = await supabase
      .from('installments')
      .select('due_date')
      .eq('id', installmentId)
      .single()

    const isOverdue = inst ? new Date(inst.due_date) < new Date() : false

    const { error: instError } = await supabase
      .from('installments')
      .update({ status: isOverdue ? 'overdue' : 'unpaid', payment_id: null })
      .eq('id', installmentId)

    if (instError) throw instError

    revalidatePath('/payments')
    revalidatePath(`/payments/${paymentId}`)
    revalidatePath(`/loans/${loanId}`)
    return { success: true }
  } catch (err) {
    console.error('rejectPayment error:', err)
    return { error: 'Gagal menolak pembayaran.' }
  }
}
