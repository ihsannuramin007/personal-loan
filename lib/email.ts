import { Resend } from 'resend'
import type { Installment, Loan, Borrower, Payment } from '@/types'
import { formatCurrency } from '@/lib/calculations'
import { formatDate } from '@/lib/utils'

const resend = new Resend(process.env.RESEND_API_KEY)
const ADMIN_EMAIL = process.env.ADMIN_EMAIL!
const APP_URL = process.env.NEXT_PUBLIC_APP_URL!

export async function sendNewPaymentNotification(
  payment: Payment,
  loan: Loan,
  borrower: Borrower,
  installment: Installment
) {
  const installmentTotal = loan.tenor_months

  await resend.emails.send({
    from: 'LoanTracker <noreply@yourdomain.com>',
    to: ADMIN_EMAIL,
    subject: `[LoanTracker] Bukti Transfer Baru — ${borrower.name}`,
    html: `
      <h2>Ada bukti transfer baru yang perlu diverifikasi</h2>
      <table>
        <tr><td><b>Peminjam</b></td><td>${borrower.name}</td></tr>
        <tr><td><b>Cicilan ke</b></td><td>${installment.installment_number} dari ${installmentTotal}</td></tr>
        <tr><td><b>Nominal</b></td><td>${formatCurrency(payment.amount)}</td></tr>
        <tr><td><b>Tanggal Transfer</b></td><td>${formatDate(payment.transfer_date)}</td></tr>
        <tr><td><b>Bank</b></td><td>${payment.bank_from || '-'}</td></tr>
      </table>
      <p><a href="${APP_URL}/payments/${payment.id}">Verifikasi Sekarang →</a></p>
    `,
  })
}

export async function sendDueDateReminder(
  items: Array<{ borrower: Borrower; loan: Loan; installment: Installment }>
) {
  if (items.length === 0) return

  const dueDate = formatDate(items[0].installment.due_date)
  const rows = items
    .map(
      ({ borrower, installment }) =>
        `<tr><td>${borrower.name}</td><td>Cicilan ke-${installment.installment_number}</td><td>${formatCurrency(installment.amount)}</td></tr>`
    )
    .join('')

  await resend.emails.send({
    from: 'LoanTracker <noreply@yourdomain.com>',
    to: ADMIN_EMAIL,
    subject: `[LoanTracker] Pengingat — ${items.length} Cicilan Jatuh Tempo dalam 3 Hari`,
    html: `
      <h2>Cicilan berikut akan jatuh tempo pada ${dueDate}:</h2>
      <table border="1" cellpadding="8">
        <tr><th>Peminjam</th><th>Cicilan</th><th>Nominal</th></tr>
        ${rows}
      </table>
      <p><a href="${APP_URL}/payments">Lihat Semua Pembayaran →</a></p>
    `,
  })
}

export async function sendLoanCompletedNotification(
  loan: Loan,
  borrower: Borrower
) {
  await resend.emails.send({
    from: 'LoanTracker <noreply@yourdomain.com>',
    to: ADMIN_EMAIL,
    subject: `[LoanTracker] Pinjaman Lunas — ${borrower.name}`,
    html: `
      <h2>Pinjaman telah lunas!</h2>
      <table>
        <tr><td><b>Peminjam</b></td><td>${borrower.name}</td></tr>
        <tr><td><b>Total Pinjaman</b></td><td>${formatCurrency(loan.principal)}</td></tr>
        <tr><td><b>Total Dibayar</b></td><td>${formatCurrency(loan.total_payment)}</td></tr>
        <tr><td><b>Selesai pada</b></td><td>${formatDate(new Date())}</td></tr>
      </table>
      <p><a href="${APP_URL}/loans/${loan.id}">Lihat Detail Pinjaman →</a></p>
    `,
  })
}
