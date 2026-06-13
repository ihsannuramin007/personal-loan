'use client'

import { useState, useTransition, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { updateBorrower } from '@/app/actions/borrowers'
import { createBrowserClient } from '@/lib/supabase.client'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import type { Borrower } from '@/types'

export default function EditBorrowerPage() {
  const router = useRouter()
  const params = useParams()
  const id = params.id as string

  const [borrower, setBorrower] = useState<Borrower | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  useEffect(() => {
    const supabase = createBrowserClient()
    supabase
      .from('borrowers')
      .select('*')
      .eq('id', id)
      .single()
      .then(({ data }) => setBorrower(data))
  }, [id])

  async function handleSubmit(formData: FormData) {
    setError(null)
    startTransition(async () => {
      const result = await updateBorrower(id, formData)
      if (result?.error) setError(result.error)
    })
  }

  if (!borrower) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-4 border-black border-t-transparent animate-spin" />
      </div>
    )
  }

  return (
    <div>
      <Link
        href={`/borrowers/${id}`}
        className="inline-flex items-center gap-2 text-sm font-bold mb-6 hover:opacity-70 transition-opacity"
      >
        <ArrowLeft size={16} />
        Kembali ke {borrower.name}
      </Link>

      <h1 className="text-3xl font-bold font-display mb-8">Edit Peminjam</h1>

      <div className="max-w-lg">
        <div className="bg-white border-2 border-black shadow-brutal p-6">
          <form action={handleSubmit} className="space-y-5">
            <Input
              name="name"
              label="Nama Peminjam *"
              placeholder="Nama lengkap"
              defaultValue={borrower.name}
              required
            />
            <Input
              name="phone"
              label="Nomor HP / WhatsApp"
              type="tel"
              placeholder="08xxxxxxxxxx"
              defaultValue={borrower.phone ?? ''}
            />
            <div className="grid grid-cols-2 gap-4">
              <Input
                name="bank_name"
                label="Nama Bank"
                placeholder="BCA, Mandiri, dll"
                defaultValue={borrower.bank_name ?? ''}
              />
              <Input
                name="bank_account"
                label="Nomor Rekening"
                placeholder="123456789"
                defaultValue={borrower.bank_account ?? ''}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="block text-sm font-bold uppercase tracking-wide font-display">
                Catatan
              </label>
              <textarea
                name="notes"
                rows={3}
                placeholder="Catatan tambahan..."
                defaultValue={borrower.notes ?? ''}
                className="w-full bg-white text-black border-2 border-black px-4 py-3 font-body focus:outline-none focus:shadow-brutal-blue focus:border-[#1A1AFF] placeholder:text-gray-400 resize-none"
              />
            </div>

            {error && (
              <div className="border-2 border-[#FF4747] bg-[#FFE8E8] px-4 py-3">
                <p className="text-[#FF4747] font-bold text-sm">{error}</p>
              </div>
            )}

            <div className="flex gap-3 pt-2">
              <Button type="submit" variant="primary" loading={isPending}>
                SIMPAN PERUBAHAN →
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => router.back()}
                disabled={isPending}
              >
                Batal
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
