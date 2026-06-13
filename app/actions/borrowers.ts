'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { isRedirectError } from 'next/dist/client/components/redirect-error'
import { createServerClient } from '@/lib/supabase.server'
import type { CreateBorrowerInput } from '@/types'

export async function createBorrower(formData: FormData) {
  const name = (formData.get('name') as string)?.trim()

  if (!name) {
    return { error: 'Nama peminjam wajib diisi.' }
  }

  const input: CreateBorrowerInput = {
    name,
    phone: (formData.get('phone') as string) || undefined,
    bank_name: (formData.get('bank_name') as string) || undefined,
    bank_account: (formData.get('bank_account') as string) || undefined,
    notes: (formData.get('notes') as string) || undefined,
  }

  const supabase = await createServerClient()

  try {
    const { data, error } = await supabase
      .from('borrowers')
      .insert(input)
      .select()
      .single()

    if (error) throw error

    revalidatePath('/borrowers')
    redirect(`/borrowers/${data.id}`)
  } catch (err) {
    if (isRedirectError(err)) throw err
    console.error('createBorrower error:', err)
    return { error: 'Gagal menyimpan data peminjam. Coba lagi.' }
  }
}

export async function updateBorrower(id: string, formData: FormData) {
  const name = (formData.get('name') as string)?.trim()

  if (!name) {
    return { error: 'Nama peminjam wajib diisi.' }
  }

  const supabase = await createServerClient()

  try {
    const { error } = await supabase
      .from('borrowers')
      .update({
        name,
        phone: (formData.get('phone') as string) || null,
        bank_name: (formData.get('bank_name') as string) || null,
        bank_account: (formData.get('bank_account') as string) || null,
        notes: (formData.get('notes') as string) || null,
      })
      .eq('id', id)

    if (error) throw error

    revalidatePath(`/borrowers/${id}`)
    revalidatePath('/borrowers')
    redirect(`/borrowers/${id}`)
  } catch (err) {
    if (isRedirectError(err)) throw err
    console.error('updateBorrower error:', err)
    return { error: 'Gagal memperbarui data peminjam.' }
  }
}

export async function deactivateBorrower(id: string) {
  const supabase = await createServerClient()

  // Cek apakah ada pinjaman aktif
  const { count } = await supabase
    .from('loans')
    .select('id', { count: 'exact', head: true })
    .eq('borrower_id', id)
    .eq('status', 'active')

  if ((count ?? 0) > 0) {
    return { error: 'Tidak bisa menonaktifkan peminjam yang masih punya pinjaman aktif.' }
  }

  try {
    const { error } = await supabase
      .from('borrowers')
      .update({ status: 'inactive' })
      .eq('id', id)

    if (error) throw error

    revalidatePath(`/borrowers/${id}`)
    revalidatePath('/borrowers')
    return { success: true }
  } catch (err) {
    console.error('deactivateBorrower error:', err)
    return { error: 'Gagal menonaktifkan peminjam.' }
  }
}
