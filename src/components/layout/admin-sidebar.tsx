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
  BarChart2,
  LogOut,
  PenLine,
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

const navItems = [
  { href: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/admin/posts', icon: FileText, label: 'Articles' },
  { href: '/admin/categories', icon: FolderOpen, label: 'Categories' },
  { href: '/admin/ai-studio', icon: Sparkles, label: 'AI Studio' },
]

export function AdminSidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()

  async function handleSignOut() {
    await supabase.auth.signOut()
    router.push('/auth/login')
  }

  return (
    <aside className="w-64 shrink-0 h-screen sticky top-0 bg-[#eeeeed] flex flex-col">
      {/* Brand */}
      <div className="px-6 py-6 border-b border-[#b1b2b2]/15">
        <div className="flex items-center gap-2">
          <PenLine size={18} className="text-[#5f5e5e]" />
          <span className="font-serif text-lg font-medium text-[#303333]">The Curator</span>
        </div>
        <p className="text-xs text-[#797b7b] mt-0.5 ml-6">Admin Suite</p>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {navItems.map(({ href, icon: Icon, label }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              'flex items-center gap-3 px-3 py-2.5 rounded-md text-sm transition-editorial',
              pathname.startsWith(href)
                ? 'bg-[#303333] text-[#faf7f6]'
                : 'text-[#5d5f60] hover:bg-[#e8e8e8] hover:text-[#303333]'
            )}
          >
            <Icon size={16} />
            {label}
          </Link>
        ))}
      </nav>

      {/* Bottom */}
      <div className="px-3 py-4 border-t border-[#b1b2b2]/15 space-y-0.5">
        <Link
          href="/admin/settings"
          className="flex items-center gap-3 px-3 py-2.5 rounded-md text-sm text-[#5d5f60] hover:bg-[#e8e8e8] hover:text-[#303333] transition-editorial"
        >
          <Settings size={16} />
          Settings
        </Link>
        <button
          onClick={handleSignOut}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm text-[#5d5f60] hover:bg-[#e8e8e8] hover:text-[#303333] transition-editorial"
        >
          <LogOut size={16} />
          Sign Out
        </button>
      </div>
    </aside>
  )
}
