import type { Installment, Loan, InterestType } from '@/types'

export interface InstallmentSchedule {
  installmentNumber: number
  dueDate: Date
  amount: number
  principalPortion: number
  interestPortion: number
  remainingBalance: number
}

export interface LoanCalculation {
  monthlyPayment: number
  totalPayment: number
  totalInterest: number
  schedule: InstallmentSchedule[]
}

export function calculateLoan(
  principal: number,
  interestRate: number,
  tenorMonths: number,
  startDate: Date,
  interestType: InterestType = 'monthly_rate'
): LoanCalculation {
  let monthlyPayment: number
  let totalInterest: number
  let totalPayment: number
  let monthlyPrincipal: number
  let monthlyInterestPortion: number

  if (interestType === 'monthly_rate') {
    // Bunga per bulan: cicilan = pokok/tenor + pokok × rate%
    monthlyPrincipal = principal / tenorMonths
    monthlyInterestPortion = principal * (interestRate / 100)
    monthlyPayment = monthlyPrincipal + monthlyInterestPortion
    totalInterest = monthlyInterestPortion * tenorMonths
    totalPayment = monthlyPayment * tenorMonths
  } else {
    // Flat percentage: bunga = pokok × rate% (sekali, bukan per bulan)
    totalInterest = principal * (interestRate / 100)
    totalPayment = principal + totalInterest
    monthlyPayment = totalPayment / tenorMonths
    monthlyPrincipal = principal / tenorMonths
    monthlyInterestPortion = totalInterest / tenorMonths
  }

  const schedule: InstallmentSchedule[] = []
  let remainingBalance = principal

  for (let i = 1; i <= tenorMonths; i++) {
    const dueDate = new Date(startDate)
    dueDate.setMonth(dueDate.getMonth() + (i - 1))
    remainingBalance -= monthlyPrincipal

    schedule.push({
      installmentNumber: i,
      dueDate,
      amount: Math.round(monthlyPayment),
      principalPortion: Math.round(monthlyPrincipal),
      interestPortion: Math.round(monthlyInterestPortion),
      remainingBalance: Math.max(0, Math.round(remainingBalance)),
    })
  }

  return {
    monthlyPayment: Math.round(monthlyPayment),
    totalPayment: Math.round(totalPayment),
    totalInterest: Math.round(totalInterest),
    schedule,
  }
}

export function calculateLateFee(installment: Installment, loan: Loan): number {
  if (installment.status !== 'overdue' && installment.status !== 'paid') return 0
  if (loan.late_fee_per_day === 0) return 0

  const dueDate = new Date(installment.due_date)
  const today = new Date()
  const daysLate = Math.max(
    0,
    Math.floor((today.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24))
  )

  return daysLate * loan.late_fee_per_day
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

export function formatCurrencyShort(amount: number): string {
  if (amount >= 1_000_000_000) return `Rp ${(amount / 1_000_000_000).toFixed(1)}M`
  if (amount >= 1_000_000) return `Rp ${(amount / 1_000_000).toFixed(1)}jt`
  if (amount >= 1_000) return `Rp ${(amount / 1_000).toFixed(0)}rb`
  return formatCurrency(amount)
}
