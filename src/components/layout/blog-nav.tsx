'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { Search, Menu, X, PenLine } from 'lucide-react'
import { useState } from 'react'

const navLinks = [
  { href: '/', label: 'Journal' },
  { href: '/archive', label: 'Archive' },
  { href: '/about', label: 'About' },
]

export function BlogNav() {
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <header className="sticky top-4 z-50 px-4">
      <nav className="max-w-2xl mx-auto rounded-full px-6 py-3 flex items-center justify-between"
        style={{
          background: 'rgba(251,249,248,0.82)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          boxShadow: '0 4px 24px rgba(48,51,51,0.07)',
        }}
      >
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-6 h-6 rounded-md bg-[#af5cfe] flex items-center justify-center">
            <PenLine size={12} className="text-black" />
          </div>
          <span className="font-serif text-lg font-medium text-[#121212] tracking-tight">
            The Curator
          </span>
        </Link>

        {/* Desktop links */}
        <div className="hidden md:flex items-center gap-6">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                'text-sm transition-all duration-200',
                pathname === link.href
                  ? 'text-[#121212] font-medium'
                  : 'text-[#5d5f60] hover:text-[#121212]'
              )}
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1">
          <button className="p-2 text-[#5d5f60] hover:text-[#121212] transition-all duration-200 rounded-full hover:bg-[#f5f3f3]">
            <Search size={15} />
          </button>
          {/* Write CTA — purple accent */}
          <Link
            href="/write"
            className="hidden md:flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-full bg-[#af5cfe] text-black hover:bg-[#842cd3] hover:text-white transition-all duration-200"
          >
            <PenLine size={11} />
            Write
          </Link>
          <button
            className="md:hidden p-2 text-[#5d5f60] hover:text-[#121212] transition-all duration-200"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X size={16} /> : <Menu size={16} />}
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden mt-2 max-w-2xl mx-auto rounded-2xl px-6 py-4"
          style={{
            background: 'rgba(251,249,248,0.95)',
            backdropFilter: 'blur(20px)',
            boxShadow: '0 4px 24px rgba(48,51,51,0.07)',
          }}
        >
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                'block py-2 text-sm transition-all duration-200',
                pathname === link.href ? 'text-[#121212] font-medium' : 'text-[#5d5f60]'
              )}
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="/write"
            onClick={() => setMobileOpen(false)}
            className="mt-2 flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-full bg-[#af5cfe] text-black w-fit"
          >
            <PenLine size={11} />
            Write
          </Link>
        </div>
      )}
    </header>
  )
}
