'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Edit2 } from 'lucide-react'
import Button from '@/components/ui/Button'
import ConfirmModal from '@/components/shared/ConfirmModal'
import { deactivateBorrower } from '@/app/actions/borrowers'
import { useToast } from '@/components/ui/Toast'

interface BorrowerActionsProps {
  borrowerId: string
  borrowerName: string
}

export default function BorrowerActions({ borrowerId, borrowerName }: BorrowerActionsProps) {
  const router = useRouter()
  const { success, error: showError } = useToast()
  const [showConfirm, setShowConfirm] = useState(false)
  const [isPending, startTransition] = useTransition()

  function handleDeactivate() {
    startTransition(async () => {
      const result = await deactivateBorrower(borrowerId)
      if (result?.error) {
        showError(result.error)
      } else {
        success(`${borrowerName} berhasil dinonaktifkan.`)
        setShowConfirm(false)
        router.refresh()
      }
    })
  }

  return (
    <>
      <div className="flex gap-2">
        <Link href={`/borrowers/${borrowerId}/edit`}>
          <Button variant="secondary" size="sm">
            <Edit2 size={14} />
            EDIT
          </Button>
        </Link>
        <Button
          variant="danger"
          size="sm"
          onClick={() => setShowConfirm(true)}
        >
          NONAKTIFKAN
        </Button>
      </div>

      <ConfirmModal
        open={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={handleDeactivate}
        title="Nonaktifkan Peminjam"
        message={`Yakin ingin menonaktifkan ${borrowerName}? Peminjam tidak akan bisa pinjam lagi, tapi data historis tetap tersimpan.`}
        confirmLabel="NONAKTIFKAN"
        loading={isPending}
      />
    </>
  )
}
