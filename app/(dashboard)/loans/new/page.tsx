'use client'

import { useState, useTransition, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { createLoan } from '@/app/actions/loans'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import SearchableSelect from '@/components/shared/SearchableSelect'
import LoanCalculatorPreview from '@/components/loans/LoanCalculatorPreview'
import { createBrowserClient } from '@/lib/supabase.client'
import type { Borrower, InterestType } from '@/types'

export default function NewLoanPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const defaultBorrowerId = searchParams.get('borrower_id') ?? ''

  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const [borrowers, setBorrowers] = useState<Borrower[]>([])

  // Form state for live preview
  const [principal, setPrincipal] = useState(0)
  const [interestRate, setInterestRate] = useState(0)
  const [tenorMonths, setTenorMonths] = useState(0)
  const [startDate, setStartDate] = useState('')
  const [interestType, setInterestType] = useState<InterestType>('monthly_rate')

  useEffect(() => {
    const supabase = createBrowserClient()
    supabase
      .from('borrowers')
      .select('*')
      .eq('status', 'active')
      .order('name')
      .then(({ data }) => setBorrowers(data ?? []))
  }, [])

  async function handleSubmit(formData: FormData) {
    setError(null)
    startTransition(async () => {
      const result = await createLoan(formData)
      if (result?.error) setError(result.error)
      else if (result?.loanId) router.push(`/loans/${result.loanId}`)
    })
  }

  const today = new Date().toISOString().split('T')[0]

  const borrowerOptions = borrowers.map((b) => ({ value: b.id, label: b.name }))

  const interestLabel =
    interestType === 'monthly_rate'
      ? 'Bunga per Bulan'
      : 'Bunga Total (% dari Pokok)'

  return (
    <div>
      <Link
        href="/loans"
        className="inline-flex items-center gap-2 text-sm font-bold mb-6 hover:opacity-70 transition-opacity"
      >
        <ArrowLeft size={16} />
        Kembali ke Pinjaman
      </Link>

      <h1 className="text-3xl font-bold font-display mb-8">Buat Pinjaman Baru</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        {/* Form */}
        <div className="bg-white border-2 border-black shadow-brutal p-6">
          <form action={handleSubmit} className="space-y-5">

            <SearchableSelect
              name="borrower_id"
              label="Peminjam"
              options={borrowerOptions}
              defaultValue={defaultBorrowerId}
              placeholder="Pilih peminjam..."
              required
            />

            <Input
              name="principal"
              type="number"
              label="Pokok Pinjaman *"
              prefix="Rp"
              placeholder="10000000"
              min={10000}
              step={1000}
              required
              onChange={(e) => setPrincipal(parseFloat(e.target.value) || 0)}
            />

            {/* Metode Bunga */}
            <div className="flex flex-col gap-1.5">
              <label className="block text-sm font-bold uppercase tracking-wide font-display">
                Metode Bunga *
              </label>
              <div className="grid grid-cols-2 gap-0 border-2 border-black overflow-hidden">
                <button
                  type="button"
                  onClick={() => setInterestType('monthly_rate')}
                  className={`px-4 py-3 text-sm font-bold font-display transition-colors ${
                    interestType === 'monthly_rate'
                      ? 'bg-[#FFD700] text-black'
                      : 'bg-white text-gray-500 hover:bg-cream-dark'
                  }`}
                >
                  % per Bulan
                </button>
                <button
                  type="button"
                  onClick={() => setInterestType('flat_percentage')}
                  className={`px-4 py-3 text-sm font-bold font-display border-l-2 border-black transition-colors ${
                    interestType === 'flat_percentage'
                      ? 'bg-[#FFD700] text-black'
                      : 'bg-white text-gray-500 hover:bg-cream-dark'
                  }`}
                >
                  % Flat Total
                </button>
              </div>
              <input type="hidden" name="interest_type" value={interestType} />
              <p className="text-xs text-gray-500">
                {interestType === 'monthly_rate'
                  ? 'Bunga dihitung setiap bulan dari pokok pinjaman awal'
                  : 'Bunga dihitung sekali sebagai persentase dari total pokok'}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Input
                name="interest_rate"
                type="number"
                label={`${interestLabel} *`}
                suffix="%"
                placeholder="2"
                min={0}
                max={100}
                step={0.1}
                required
                onChange={(e) => setInterestRate(parseFloat(e.target.value) || 0)}
              />
              <Input
                name="tenor_months"
                type="number"
                label="Tenor *"
                suffix="bulan"
                placeholder="12"
                min={1}
                max={120}
                required
                onChange={(e) => setTenorMonths(parseInt(e.target.value) || 0)}
              />
            </div>

            <Input
              name="start_date"
              type="date"
              label="Tanggal Mulai *"
              defaultValue={today}
              required
              onChange={(e) => setStartDate(e.target.value)}
            />

            <Input
              name="late_fee_per_day"
              type="number"
              label="Denda per Hari (opsional)"
              prefix="Rp"
              placeholder="0"
              min={0}
              step={1000}
              defaultValue={0}
            />

            <div className="flex flex-col gap-1.5">
              <label className="block text-sm font-bold uppercase tracking-wide font-display">
                Catatan
              </label>
              <textarea
                name="notes"
                rows={3}
                placeholder="Catatan pinjaman..."
                className="w-full bg-white text-black border-2 border-black px-4 py-3 font-body focus:outline-none focus:shadow-brutal-blue focus:border-[#1A1AFF] placeholder:text-gray-400 resize-none"
              />
            </div>

            {error && (
              <div className="border-2 border-[#FF4747] bg-[#FFE8E8] px-4 py-3">
                <p className="text-[#FF4747] font-bold text-sm">{error}</p>
              </div>
            )}

            <Button type="submit" variant="primary" loading={isPending} className="w-full justify-center">
              SIMPAN PINJAMAN →
            </Button>
          </form>
        </div>

        {/* Preview */}
        <div className="lg:sticky lg:top-8">
          <LoanCalculatorPreview
            principal={principal}
            interestRate={interestRate}
            tenorMonths={tenorMonths}
            startDate={startDate || today}
            interestType={interestType}
          />
        </div>
      </div>
    </div>
  )
}
