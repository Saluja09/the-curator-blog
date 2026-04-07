'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import {
  LayoutDashboard,
  FileText,
  FolderOpen,
  Sparkles,
  Settings,
  LogOut,
  PenLine,
  X,
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

const navItems = [
  { href: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/admin/posts', icon: FileText, label: 'Articles' },
  { href: '/admin/categories', icon: FolderOpen, label: 'Categories' },
  { href: '/admin/ai-studio', icon: Sparkles, label: 'AI Studio' },
]

interface AdminSidebarProps {
  onClose?: () => void
}

export function AdminSidebar({ onClose }: AdminSidebarProps) {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()

  async function handleSignOut() {
    await supabase.auth.signOut()
    router.push('/auth/login')
  }

  return (
    <aside className="w-64 shrink-0 h-screen bg-[#eeeeed] flex flex-col">
      {/* Brand */}
      <div className="px-6 py-6 border-b border-[#b1b2b2]/15 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-md bg-[#af5cfe] flex items-center justify-center">
            <PenLine size={14} className="text-black" />
          </div>
          <div>
            <span className="font-serif text-base font-semibold text-[#303333] block leading-none">The Curator</span>
            <span className="text-[10px] text-[#797b7b] font-medium uppercase tracking-wider">Admin Suite</span>
          </div>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="md:hidden p-1.5 text-[#797b7b] hover:text-[#303333] rounded-lg hover:bg-[#e8e8e8] transition-all duration-200"
          >
            <X size={16} />
          </button>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {navItems.map(({ href, icon: Icon, label }) => {
          const isActive = pathname === href || (href !== '/admin/dashboard' && pathname.startsWith(href))
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200',
                isActive
                  ? 'bg-[#303333] text-[#faf7f6] shadow-sm'
                  : 'text-[#5d5f60] hover:bg-[#e0dfde] hover:text-[#303333]'
              )}
            >
              <Icon size={16} className={isActive ? 'text-[#af5cfe]' : ''} />
              {label}
              {isActive && <div className="ml-auto w-1 h-1 rounded-full bg-[#af5cfe]" />}
            </Link>
          )
        })}
      </nav>

      {/* Bottom */}
      <div className="px-3 py-4 border-t border-[#b1b2b2]/15 space-y-0.5">
        <Link
          href="/admin/settings"
          className={cn(
            'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200',
            pathname.startsWith('/admin/settings')
              ? 'bg-[#303333] text-[#faf7f6]'
              : 'text-[#5d5f60] hover:bg-[#e0dfde] hover:text-[#303333]'
          )}
        >
          <Settings size={16} className={pathname.startsWith('/admin/settings') ? 'text-[#af5cfe]' : ''} />
          Settings
        </Link>
        <button
          onClick={handleSignOut}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-[#5d5f60] hover:bg-[#e0dfde] hover:text-[#303333] transition-all duration-200"
        >
          <LogOut size={16} />
          Sign Out
        </button>
      </div>
    </aside>
  )
}
