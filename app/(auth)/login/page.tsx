'use client'

import { useState, useTransition } from 'react'
import { loginAction } from '@/app/actions/auth'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'

export default function LoginPage() {
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  async function handleSubmit(formData: FormData) {
    setError(null)
    startTransition(async () => {
      const result = await loginAction(formData)
      if (result?.error) setError(result.error)
    })
  }

  return (
    <div className="min-h-screen bg-cream flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold font-display tracking-tight">LOAN TRACKER</h1>
          <p className="text-gray-500 mt-2">Sistem Pencatatan Pinjaman</p>
        </div>

        {/* Card */}
        <div className="bg-white border-2 border-black shadow-brutal-xl p-8">
          <form action={handleSubmit} className="space-y-5">
            <Input
              name="email"
              type="email"
              label="Email"
              placeholder="admin@example.com"
              required
              autoComplete="email"
            />
            <Input
              name="password"
              type="password"
              label="Password"
              placeholder="••••••••"
              required
              autoComplete="current-password"
            />

            {error && (
              <div className="border-2 border-[#FF4747] bg-[#FFE8E8] px-4 py-3">
                <p className="text-[#FF4747] font-bold text-sm">{error}</p>
              </div>
            )}

            <Button
              type="submit"
              variant="primary"
              className="w-full justify-center"
              loading={isPending}
            >
              MASUK →
            </Button>
          </form>
        </div>

        <p className="text-center text-xs text-gray-400 mt-6">
          Tidak ada akun? Hubungi administrator.
        </p>
      </div>
    </div>
  )
}
