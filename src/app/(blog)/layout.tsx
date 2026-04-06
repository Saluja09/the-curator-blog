import { BlogNav } from '@/components/layout/blog-nav'
import { BlogFooter } from '@/components/layout/blog-footer'

export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col">
      <BlogNav />
      <main className="flex-1 pt-6">{children}</main>
      <BlogFooter />
    </div>
  )
}
