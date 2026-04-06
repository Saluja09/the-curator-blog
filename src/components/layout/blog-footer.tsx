import Link from 'next/link'

export function BlogFooter() {
  return (
    <footer className="mt-28 pb-12 px-6">
      <div className="max-w-2xl mx-auto">
        {/* Centered editorial divider */}
        <div className="flex justify-center mb-12">
          <div className="w-6 h-px bg-[#b1b2b2]/20" />
        </div>

        <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-[#797b7b]">
          <div className="flex items-center gap-4">
            <Link href="/archive" className="hover:text-[#5f5e5e] transition-editorial">Archive</Link>
            <Link href="/about" className="hover:text-[#5f5e5e] transition-editorial">About</Link>
            <Link href="/privacy" className="hover:text-[#5f5e5e] transition-editorial">Privacy</Link>
          </div>
          <p>© {new Date().getFullYear()} The Curator</p>
        </div>
      </div>
    </footer>
  )
}
