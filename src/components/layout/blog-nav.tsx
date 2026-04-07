'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'
import { Search, Menu, X, PenLine, ArrowRight } from 'lucide-react'
import { useState, useRef, useEffect } from 'react'

const navLinks = [
  { href: '/', label: 'Journal' },
  { href: '/archive', label: 'Archive' },
  { href: '/about', label: 'About' },
]

export function BlogNav() {
  const pathname = usePathname()
  const router = useRouter()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const searchInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 50)
    }
  }, [searchOpen])

  useEffect(() => {
    setMobileOpen(false)
    setSearchOpen(false)
  }, [pathname])

  function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    if (searchQuery.trim()) {
      router.push(`/archive?q=${encodeURIComponent(searchQuery.trim())}`)
      setSearchOpen(false)
      setSearchQuery('')
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Escape') {
      setSearchOpen(false)
      setSearchQuery('')
    }
  }

  return (
    <>
      <header className="sticky top-4 z-50 px-4">
        <nav
          className="max-w-2xl mx-auto rounded-full px-6 py-3 flex items-center justify-between"
          style={{
            background: 'rgba(251,249,248,0.82)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            boxShadow: '0 4px 24px rgba(48,51,51,0.07)',
          }}
        >
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group shrink-0">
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
            <button
              onClick={() => setSearchOpen(true)}
              className="p-2 text-[#5d5f60] hover:text-[#121212] transition-all duration-200 rounded-full hover:bg-[#f5f3f3]"
              aria-label="Search"
            >
              <Search size={15} />
            </button>
            <Link
              href="/write"
              className="hidden md:flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-full bg-[#af5cfe] text-black hover:bg-[#842cd3] hover:text-white transition-all duration-200"
            >
              <PenLine size={11} />
              Write
            </Link>
            <button
              className="md:hidden p-2 text-[#5d5f60] hover:text-[#121212] transition-all duration-200 rounded-full hover:bg-[#f5f3f3]"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            >
              {mobileOpen ? <X size={16} /> : <Menu size={16} />}
            </button>
          </div>
        </nav>

        {/* Mobile menu dropdown */}
        {mobileOpen && (
          <div
            className="md:hidden mt-2 max-w-2xl mx-auto rounded-2xl overflow-hidden"
            style={{
              background: 'rgba(251,249,248,0.98)',
              backdropFilter: 'blur(24px)',
              boxShadow: '0 8px 32px rgba(48,51,51,0.12)',
            }}
          >
            <div className="px-6 py-5">
              <div className="space-y-1 mb-5">
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      'flex items-center justify-between py-3 text-base transition-all duration-200 border-b border-[rgba(177,178,178,0.12)] last:border-0',
                      pathname === link.href
                        ? 'text-[#121212] font-semibold'
                        : 'text-[#5d5f60] hover:text-[#121212]'
                    )}
                  >
                    {link.label}
                    {pathname === link.href && (
                      <div className="w-1.5 h-1.5 rounded-full bg-[#af5cfe]" />
                    )}
                  </Link>
                ))}
              </div>
              <Link
                href="/write"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center gap-2 w-full py-3 text-sm font-semibold rounded-xl bg-[#af5cfe] text-black hover:bg-[#842cd3] hover:text-white transition-all duration-200"
              >
                <PenLine size={14} />
                Write an Article
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Search overlay */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-start justify-center pt-[15vh] px-4"
          style={{ background: 'rgba(18,18,18,0.6)', backdropFilter: 'blur(8px)' }}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setSearchOpen(false)
              setSearchQuery('')
            }
          }}
        >
          <div
            className="w-full max-w-xl bg-white rounded-2xl overflow-hidden"
            style={{ boxShadow: '0 24px 64px rgba(18,18,18,0.2)' }}
          >
            <form onSubmit={handleSearch}>
              <div className="flex items-center gap-3 px-5 py-4 border-b border-[rgba(177,178,178,0.15)]">
                <Search size={18} className="text-[#797b7b] shrink-0" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Search articles, topics, authors…"
                  className="flex-1 text-base text-[#121212] bg-transparent outline-none placeholder:text-[#b1b2b2]"
                />
                {searchQuery && (
                  <button
                    type="submit"
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#121212] text-white rounded-full hover:bg-[#303333] transition-all duration-200"
                  >
                    Search
                    <ArrowRight size={11} />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => { setSearchOpen(false); setSearchQuery('') }}
                  className="p-1 text-[#797b7b] hover:text-[#303333] transition-all duration-200"
                >
                  <X size={16} />
                </button>
              </div>
            </form>
            <div className="px-5 py-4">
              <p className="text-[10px] font-bold uppercase tracking-widest text-[#b1b2b2] mb-3">
                Browse by topic
              </p>
              <div className="flex flex-wrap gap-2">
                {['Design', 'Technology', 'Architecture', 'Visual Arts', 'Culture'].map((topic) => (
                  <Link
                    key={topic}
                    href={`/archive/${topic.toLowerCase().replace(' ', '-')}`}
                    onClick={() => setSearchOpen(false)}
                    className="px-3 py-1.5 text-xs font-medium bg-[#f5f3f3] text-[#5d5f60] rounded-full hover:bg-[#af5cfe]/15 hover:text-[#842cd3] transition-all duration-200"
                  >
                    {topic}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
