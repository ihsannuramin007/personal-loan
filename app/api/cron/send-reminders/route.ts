import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase.server'
import { sendDueDateReminder } from '@/lib/email'

export async function GET(request: NextRequest) {
  const authHeader = request.headers.get('authorization')
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const supabase = await createServerClient()

    const targetDate = new Date()
    targetDate.setDate(targetDate.getDate() + 3)
    const targetDateStr = targetDate.toISOString().split('T')[0]

    const { data: installments, error } = await supabase
      .from('installments')
      .select('*, loan:loans(*, borrower:borrowers(*))')
      .eq('due_date', targetDateStr)
      .eq('status', 'unpaid')

    if (error) throw error

    if (!installments || installments.length === 0) {
      return NextResponse.json({ success: true, sent: 0 })
    }

    const items = installments.map((inst) => ({
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      borrower: (inst.loan as any)?.borrower,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      loan: inst.loan as any,
      installment: inst,
    }))

    await sendDueDateReminder(items)

    return NextResponse.json({ success: true, sent: items.length, date: targetDateStr })
  } catch (err) {
    console.error('send-reminders cron error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
