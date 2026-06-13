'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, Users, CreditCard, FileCheck, LogOut } from 'lucide-react'
import { cn } from '@/lib/utils'
import { logoutAction } from '@/app/actions/auth'

const navItems = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/borrowers', label: 'Peminjam', icon: Users },
  { href: '/loans', label: 'Pinjaman', icon: CreditCard },
  { href: '/payments', label: 'Pembayaran', icon: FileCheck },
]

export default function Sidebar() {
  const pathname = usePathname()

  function isActive(href: string) {
    if (href === '/') return pathname === '/'
    return pathname.startsWith(href)
  }

  return (
    <nav className="w-64 min-h-screen bg-cream flex flex-col border-r-2 border-black flex-shrink-0">
      {/* Logo */}
      <div className="border-b-2 border-black px-6 py-5">
        <h1 className="text-2xl font-bold font-display tracking-tight">LoanTracker</h1>
        <p className="text-xs text-gray-500 mt-0.5">Pencatatan Pinjaman</p>
      </div>

      {/* Nav */}
      <div className="flex-1 p-4 space-y-1">
        {navItems.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              'flex items-center gap-3 px-4 py-3 font-bold transition-colors',
              isActive(href)
                ? 'bg-[#FFD700] border-2 border-black shadow-brutal-sm text-black'
                : 'text-black hover:bg-cream-dark border-2 border-transparent'
            )}
          >
            <Icon size={18} />
            {label}
          </Link>
        ))}
      </div>

      {/* Logout */}
      <div className="border-t-2 border-black p-4">
        <form action={logoutAction}>
          <button
            type="submit"
            className="flex items-center gap-3 w-full px-4 py-3 text-sm font-bold text-gray-600 hover:text-black hover:bg-cream-dark transition-colors border-2 border-transparent"
          >
            <LogOut size={16} />
            Keluar
          </button>
        </form>
      </div>
    </nav>
  )
}
