'use client'

import { AdminSidebar } from '@/components/layout/admin-sidebar'
import { Menu } from 'lucide-react'
import { useState } from 'react'
import { usePathname } from 'next/navigation'
import { useEffect } from 'react'

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const pathname = usePathname()

  // Close sidebar on route change
  useEffect(() => {
    setSidebarOpen(false)
  }, [pathname])

  return (
    <div className="flex h-screen bg-[#fbf9f8] overflow-hidden">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar — always visible on desktop, drawer on mobile */}
      <div
        className={`fixed md:relative z-50 md:z-auto h-full transition-transform duration-300 ease-in-out ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <AdminSidebar onClose={() => setSidebarOpen(false)} />
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Mobile top bar */}
        <div className="md:hidden flex items-center justify-between px-4 py-3 bg-[#eeeeed] border-b border-[#b1b2b2]/15 shrink-0">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-2 text-[#5d5f60] hover:text-[#303333] rounded-lg hover:bg-[#e8e8e8] transition-all duration-200"
            aria-label="Open menu"
          >
            <Menu size={20} />
          </button>
          <span className="font-serif text-base font-semibold text-[#303333]">The Curator</span>
          <div className="w-9" /> {/* spacer */}
        </div>

        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  )
}
