import type { Loan, Installment, CreditScore } from '@/types'

export function computeCreditScore(
  loans: Loan[],
  installments: Installment[]
): CreditScore {
  let score = 600

  const completedLoans = loans.filter((l) => l.status === 'completed').length
  const activeOverdue = loans.filter((l) => l.status === 'overdue').length

  const paidInstallments = installments.filter((i) => i.status === 'paid')
  const overdueInstallments = installments.filter((i) => i.status === 'overdue')
  const paidOnTime = paidInstallments.filter((i) => !i.late_fee || i.late_fee === 0).length
  const paidLate = paidInstallments.filter((i) => i.late_fee && i.late_fee > 0).length

  // Positive factors
  score += Math.min(completedLoans * 50, 150)   // max +150
  score += Math.min(paidOnTime * 5, 100)         // max +100

  // Negative factors
  score -= Math.min(overdueInstallments.length * 40, 200)  // max -200
  score -= Math.min(activeOverdue * 30, 90)                // max -90
  score -= Math.min(paidLate * 8, 60)                      // max -60

  score = Math.max(300, Math.min(850, score))

  let grade: CreditScore['grade']
  let label: string
  let color: string

  if (score >= 750) {
    grade = 'AA'; label = 'Sangat Baik'; color = '#00C853'
  } else if (score >= 650) {
    grade = 'A'; label = 'Baik'; color = '#69B04B'
  } else if (score >= 550) {
    grade = 'B'; label = 'Cukup'; color = '#FFD700'
  } else if (score >= 450) {
    grade = 'C'; label = 'Kurang'; color = '#FF9800'
  } else {
    grade = 'D'; label = 'Buruk'; color = '#FF4747'
  }

  return {
    score,
    grade,
    label,
    color,
    details: {
      completedLoans,
      overdueInstallments: overdueInstallments.length,
      paidOnTime,
      paidLate,
      totalInstallments: installments.length,
    },
  }
}
