export type BorrowerStatus = 'active' | 'inactive'
export type LoanStatus = 'active' | 'completed' | 'overdue'
export type InstallmentStatus = 'unpaid' | 'pending' | 'paid' | 'overdue'
export type PaymentStatus = 'pending' | 'approved' | 'rejected'
export type InterestType = 'monthly_rate' | 'flat_percentage'
export type PaymentSource = 'borrower' | 'admin'

export interface Borrower {
  id: string
  created_at: string
  updated_at: string
  name: string
  phone: string | null
  bank_name: string | null
  bank_account: string | null
  notes: string | null
  status: BorrowerStatus
}

export interface Loan {
  id: string
  created_at: string
  updated_at: string
  borrower_id: string
  principal: number
  interest_rate: number
  interest_type: InterestType
  tenor_months: number
  start_date: string
  monthly_payment: number
  total_payment: number
  total_interest: number
  late_fee_per_day: number
  status: LoanStatus
  upload_token: string
  notes: string | null
  borrower?: Borrower
}

export interface Installment {
  id: string
  created_at: string
  loan_id: string
  installment_number: number
  due_date: string
  amount: number
  principal_portion: number
  interest_portion: number
  status: InstallmentStatus
  paid_at: string | null
  paid_amount: number | null
  late_fee: number
  payment_id: string | null
  payment?: Payment
}

export interface Payment {
  id: string
  created_at: string
  updated_at: string
  loan_id: string
  installment_id: string | null
  amount: number
  transfer_date: string
  bank_from: string | null
  transfer_note: string | null
  proof_file_path: string | null
  proof_file_name: string | null
  source: PaymentSource
  status: PaymentStatus
  reviewed_at: string | null
  rejection_reason: string | null
  loan?: Loan
  installment?: Installment
}

// Form input types
export interface CreateBorrowerInput {
  name: string
  phone?: string
  bank_name?: string
  bank_account?: string
  notes?: string
}

export interface CreateLoanInput {
  borrower_id: string
  principal: number
  interest_rate: number
  interest_type: InterestType
  tenor_months: number
  start_date: string
  late_fee_per_day?: number
  notes?: string
}

export interface UploadPaymentInput {
  loan_id: string
  installment_id?: string
  amount: number
  transfer_date: string
  bank_from?: string
  transfer_note?: string
  proof_file: File
}

// Dashboard data
export interface DashboardMetrics {
  totalOutstanding: number
  activeLoans: number
  overdueInstallments: number
  cashInThisMonth: number
}

export interface UpcomingDue {
  installment: Installment & {
    loan: Loan & { borrower: Borrower }
  }
}

// Credit score
export interface CreditScore {
  score: number
  grade: 'AA' | 'A' | 'B' | 'C' | 'D'
  label: string
  color: string
  details: {
    completedLoans: number
    overdueInstallments: number
    paidOnTime: number
    paidLate: number
    totalInstallments: number
  }
}
