'use server'

import { revalidatePath } from 'next/cache'
import { createServerClient } from '@/lib/supabase.server'
import { calculateLoan } from '@/lib/calculations'

export async function createLoan(formData: FormData) {
  const borrower_id = formData.get('borrower_id') as string
  const principal = parseFloat(formData.get('principal') as string)
  const interest_rate = parseFloat(formData.get('interest_rate') as string)
  const tenor_months = parseInt(formData.get('tenor_months') as string)
  const start_date = formData.get('start_date') as string
  const interest_type = (formData.get('interest_type') as string) || 'monthly_rate'
  const late_fee_per_day = parseFloat((formData.get('late_fee_per_day') as string) || '0')
  const notes = (formData.get('notes') as string) || null

  if (!borrower_id || !principal || !tenor_months || !start_date) {
    return { error: 'Semua field wajib harus diisi.' }
  }
  if (principal < 10000) {
    return { error: 'Pokok pinjaman minimal Rp 10.000.' }
  }
  if (tenor_months < 1 || tenor_months > 120) {
    return { error: 'Tenor harus antara 1 dan 120 bulan.' }
  }
  if (interest_rate < 0 || interest_rate > 100) {
    return { error: 'Bunga harus antara 0% dan 100%.' }
  }

  const validInterestType = interest_type === 'flat_percentage' ? 'flat_percentage' : 'monthly_rate'
  const calc = calculateLoan(principal, interest_rate, tenor_months, new Date(start_date), validInterestType)
  const supabase = await createServerClient()

  try {
    // 1. Buat loan — coba dengan interest_type dulu, fallback tanpa jika kolom belum ada
    let loan: { id: string } | null = null

    const insertPayload = {
      borrower_id,
      principal,
      interest_rate,
      interest_type: validInterestType,
      tenor_months,
      start_date,
      monthly_payment: calc.monthlyPayment,
      total_payment: calc.totalPayment,
      total_interest: calc.totalInterest,
      late_fee_per_day: late_fee_per_day || 0,
      notes,
    }

    const { data: loanData, error: loanError } = await supabase
      .from('loans')
      .insert(insertPayload)
      .select()
      .single()

    if (loanError) {
      // Jika kolom interest_type belum ada (migration belum dijalankan), insert tanpa field itu
      if (loanError.code === 'PGRST204' && loanError.message?.includes('interest_type')) {
        const { interest_type: _drop, ...payloadWithoutType } = insertPayload
        const { data: fallbackData, error: fallbackError } = await supabase
          .from('loans')
          .insert(payloadWithoutType)
          .select()
          .single()
        if (fallbackError) throw fallbackError
        loan = fallbackData
      } else {
        throw loanError
      }
    } else {
      loan = loanData
    }

    if (!loan) throw new Error('Loan tidak terbuat')

    // 2. Generate semua installments
    const installments = calc.schedule.map((item) => ({
      loan_id: loan.id,
      installment_number: item.installmentNumber,
      due_date: item.dueDate.toISOString().split('T')[0],
      amount: item.amount,
      principal_portion: item.principalPortion,
      interest_portion: item.interestPortion,
    }))

    const { error: instError } = await supabase.from('installments').insert(installments)
    if (instError) throw instError

    revalidatePath('/loans')
    revalidatePath(`/borrowers/${borrower_id}`)
    return { loanId: loan.id }
  } catch (err) {
    console.error('createLoan error:', err)
    return { error: 'Gagal membuat pinjaman. Coba lagi.' }
  }
}
