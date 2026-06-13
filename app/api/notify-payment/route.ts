import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase.server'
import { sendNewPaymentNotification } from '@/lib/email'

export async function POST(request: NextRequest) {
  try {
    const { paymentId } = await request.json()
    if (!paymentId) return NextResponse.json({ error: 'Missing paymentId' }, { status: 400 })

    const supabase = await createServerClient()
    const { data: payment } = await supabase
      .from('payments')
      .select('*, loan:loans(*, borrower:borrowers(*)), installment:installments(*)')
      .eq('id', paymentId)
      .single()

    if (!payment) return NextResponse.json({ error: 'Payment not found' }, { status: 404 })

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const loan = payment.loan as any
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const installment = payment.installment as any

    if (loan?.borrower && installment) {
      await sendNewPaymentNotification(payment, loan, loan.borrower, installment)
    }

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('notify-payment error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
