import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase.server'

export async function GET(request: NextRequest) {
  const authHeader = request.headers.get('authorization')
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const supabase = await createServerClient()
    const { error } = await supabase.rpc('mark_overdue_installments')

    if (error) throw error

    return NextResponse.json({ success: true, timestamp: new Date().toISOString() })
  } catch (err) {
    console.error('check-overdue cron error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
