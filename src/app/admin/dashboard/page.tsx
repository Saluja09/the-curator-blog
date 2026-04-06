import { createClient } from '@/lib/supabase/server'
import { formatNumber, formatRelativeDate } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { BarChart2, Eye, Users, TrendingUp, Plus, Edit, Share2 } from 'lucide-react'
import Link from 'next/link'
import type { Metadata } from 'next'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = { title: 'Dashboard' }

export default async function DashboardPage() {
  const supabase = await createClient()

  const [{ count: totalPosts }, { count: publishedPosts }, { count: draftPosts }, { data: recentPosts }, { data: categories }] =
    await Promise.all([
      supabase.from('posts').select('*', { count: 'exact', head: true }),
      supabase.from('posts').select('*', { count: 'exact', head: true }).eq('status', 'published'),
      supabase.from('posts').select('*', { count: 'exact', head: true }).eq('status', 'draft'),
      supabase
        .from('posts')
        .select('id, title, status, view_count, created_at, updated_at, featured_image')
        .order('updated_at', { ascending: false })
        .limit(5),
      supabase
        .from('categories')
        .select('id, name, post_count:post_categories(count)')
        .limit(5),
    ])

  const totalViews = (recentPosts ?? []).reduce((sum, p) => sum + (p.view_count ?? 0), 0)

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-serif text-2xl text-[#0e0e0e]" style={{ letterSpacing: '-0.01em' }}>
            Welcome back, Editor
          </h1>
          <p className="text-sm text-[#797b7b] mt-0.5">Here&apos;s what&apos;s happening today</p>
        </div>
        <Link href="/admin/posts/new">
          <Button size="sm">
            <Plus size={14} />
            New Post
          </Button>
        </Link>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Views', value: formatNumber(totalViews), icon: Eye, change: '+12.4%' },
          { label: 'Published', value: String(publishedPosts ?? 0), icon: TrendingUp, change: null },
          { label: 'Drafts', value: String(draftPosts ?? 0), icon: BarChart2, change: null },
          { label: 'Total Posts', value: String(totalPosts ?? 0), icon: Users, change: null },
        ].map(({ label, value, icon: Icon, change }) => (
          <div key={label} className="bg-white rounded-lg p-5 shadow-ambient">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs uppercase tracking-widest text-[#797b7b]">{label}</span>
              <Icon size={14} className="text-[#b1b2b2]" />
            </div>
            <p className="font-serif text-3xl text-[#0e0e0e]">{value}</p>
            {change && (
              <p className="text-xs text-green-600 mt-1">{change} this month</p>
            )}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent posts */}
        <div className="lg:col-span-2 bg-white rounded-lg shadow-ambient">
          <div className="flex items-center justify-between px-6 py-4 border-b border-[#b1b2b2]/15">
            <h2 className="text-sm font-medium text-[#303333]">Recent Content</h2>
            <Link href="/admin/posts" className="text-xs text-[#797b7b] hover:text-[#303333] transition-editorial">
              View all
            </Link>
          </div>
          <div className="divide-y divide-[#b1b2b2]/10">
            {(recentPosts ?? []).map((post) => (
              <div key={post.id} className="flex items-center gap-4 px-6 py-4">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-[#303333] truncate">{post.title}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge variant={`status-${post.status}` as 'status-draft' | 'status-published' | 'status-archived'}>
                      {post.status}
                    </Badge>
                    <span className="text-xs text-[#797b7b]">{formatRelativeDate(post.updated_at)}</span>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <Link href={`/admin/posts/${post.id}/edit`}>
                    <button className="p-1.5 text-[#797b7b] hover:text-[#303333] transition-editorial rounded hover:bg-[#f5f3f3]">
                      <Edit size={13} />
                    </button>
                  </Link>
                  {post.status === 'published' && (
                    <button className="p-1.5 text-[#797b7b] hover:text-[#303333] transition-editorial rounded hover:bg-[#f5f3f3]">
                      <Share2 size={13} />
                    </button>
                  )}
                </div>
              </div>
            ))}
            {(recentPosts ?? []).length === 0 && (
              <div className="px-6 py-10 text-center text-sm text-[#797b7b]">
                No posts yet.{' '}
                <Link href="/admin/posts/new" className="text-[#5f5e5e] underline">
                  Create your first post
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Category performance */}
        <div className="bg-white rounded-lg shadow-ambient">
          <div className="px-6 py-4 border-b border-[#b1b2b2]/15">
            <h2 className="text-sm font-medium text-[#303333]">Categories</h2>
          </div>
          <div className="px-6 py-4 space-y-4">
            {(categories ?? []).map((cat) => {
              const count = Array.isArray(cat.post_count) ? cat.post_count.length : 0
              const maxCount = Math.max(
                ...(categories ?? []).map((c) =>
                  Array.isArray(c.post_count) ? c.post_count.length : 0
                ),
                1
              )
              const pct = Math.round((count / maxCount) * 100)
              return (
                <div key={cat.id}>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-sm text-[#303333]">{cat.name}</span>
                    <span className="text-xs text-[#797b7b]">{count}</span>
                  </div>
                  <div className="h-1 bg-[#eeeeed] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#5f5e5e] rounded-full transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              )
            })}
            {(categories ?? []).length === 0 && (
              <p className="text-xs text-[#797b7b] text-center py-4">No categories yet</p>
            )}
          </div>

          {/* System status */}
          <div className="px-6 py-4 border-t border-[#b1b2b2]/15">
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
              <span className="text-xs text-[#797b7b]">All systems operational</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
