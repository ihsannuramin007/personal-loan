import { redirect } from 'next/navigation'
import { createServerClient } from '@/lib/supabase.server'
import Sidebar from '@/components/Sidebar'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createServerClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 bg-cream-dark p-8 min-w-0 overflow-auto">
        {children}
      </main>
    </div>
  )
}
