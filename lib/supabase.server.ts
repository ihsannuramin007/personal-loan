import { createServerClient as _createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

function requireEnv(key: string): string {
  const value = process.env[key]
  if (!value) throw new Error(`Missing env var: ${key}. Copy .env.example → .env.local and fill in your Supabase credentials.`)
  return value
}

export async function createServerClient() {
  const cookieStore = await cookies()

  return _createServerClient(
    requireEnv('NEXT_PUBLIC_SUPABASE_URL'),
    requireEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY'),
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {
            // Server component — cookies tidak bisa di-set, diabaikan
          }
        },
      },
    }
  )
}
