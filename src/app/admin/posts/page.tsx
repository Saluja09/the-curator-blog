'use client'

import { useState, useEffect, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import { formatDate, formatRelativeDate } from '@/lib/utils'
import {
  Plus, Search, Eye, Edit, MoreHorizontal,
  Trash2, Globe, EyeOff, X, FileText,
} from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

type FilterTab = 'all' | 'published' | 'draft' | 'archived'

interface PostRow {
  id: string
  title: string
  slug: string
  status: string
  view_count: number
  excerpt: string | null
  updated_at: string
  published_at: string | null
  featured_image: string | null
  categories: { category: { name: string } | { name: string }[] }[]
}

export default function PostsPage() {
  const supabase = createClient()
  const router = useRouter()
  const [posts, setPosts] = useState<PostRow[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<FilterTab>('all')
  const [menuOpen, setMenuOpen] = useState<string | null>(null)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    fetchPosts()
  }, [])

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(null)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  async function fetchPosts() {
    setLoading(true)
    const { data } = await supabase
      .from('posts')
      .select(`
        id, title, slug, status, view_count, excerpt, updated_at, published_at, featured_image,
        categories:post_categories(category:categories(name))
      `)
      .order('updated_at', { ascending: false })
    setPosts((data as PostRow[]) ?? [])
    setLoading(false)
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this post permanently? This cannot be undone.')) return
    await supabase.from('posts').delete().eq('id', id)
    setPosts((prev) => prev.filter((p) => p.id !== id))
    setMenuOpen(null)
  }

  async function handleStatusChange(id: string, newStatus: string) {
    await supabase.from('posts').update({
      status: newStatus,
      published_at: newStatus === 'published' ? new Date().toISOString() : undefined,
    }).eq('id', id)
    setPosts((prev) => prev.map((p) => p.id === id ? { ...p, status: newStatus } : p))
    setMenuOpen(null)
  }

  const filtered = posts.filter((p) => {
    const matchesFilter = filter === 'all' || p.status === filter
    const q = search.toLowerCase()
    const matchesSearch = !q || p.title.toLowerCase().includes(q) || (p.excerpt ?? '').toLowerCase().includes(q)
    return matchesFilter && matchesSearch
  })

  const counts = {
    all: posts.length,
    published: posts.filter((p) => p.status === 'published').length,
    draft: posts.filter((p) => p.status === 'draft').length,
    archived: posts.filter((p) => p.status === 'archived').length,
  }

  const filterTabs: { key: FilterTab; label: string }[] = [
    { key: 'all', label: 'All Posts' },
    { key: 'published', label: 'Published' },
    { key: 'draft', label: 'Drafts' },
    { key: 'archived', label: 'Archived' },
  ]

  return (
    <div className="min-h-full bg-[#fbf9f8] p-6 md:p-8">
      {/* Header */}
      <div className="flex items-start justify-between mb-8 gap-4">
        <div>
          <h1
            className="font-serif text-4xl font-bold text-[#121212] mb-2"
            style={{ letterSpacing: '-0.02em' }}
          >
            Posts Management
          </h1>
          <p className="text-[#5d5f60] text-sm">
            Review, organize, and curate your digital monographs.
          </p>
        </div>
        <Link href="/admin/posts/new">
          <button className="flex items-center gap-2 px-5 py-2.5 bg-[#121212] text-white text-sm font-medium rounded-xl hover:bg-[#303333] transition-all duration-200 whitespace-nowrap">
            <Plus size={16} />
            New Post
          </button>
        </Link>
      </div>

      {/* Search Bar */}
      <div className="relative mb-5">
        <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#797b7b] pointer-events-none" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search articles by title or keywords…"
          className="w-full pl-11 pr-10 py-3 bg-white border border-[rgba(177,178,178,0.3)] rounded-xl text-sm text-[#303333] placeholder:text-[#797b7b] outline-none focus:border-[#af5cfe] transition-all duration-200"
          style={{ boxShadow: '0 1px 4px rgba(18,18,18,0.04)' }}
        />
        {search && (
          <button
            onClick={() => setSearch('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#797b7b] hover:text-[#303333] rounded-full hover:bg-[#f5f3f3] transition-all duration-200"
          >
            <X size={14} />
          </button>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 mb-6 flex-wrap">
        {filterTabs.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            className={`px-4 py-2 text-xs font-semibold rounded-full transition-all duration-200 ${
              filter === key
                ? 'bg-[#af5cfe] text-black'
                : 'bg-[#eeeeed] text-[#5d5f60] hover:bg-[#e4e3e2]'
            }`}
          >
            {label}
            <span className="ml-1.5 opacity-70">{counts[key]}</span>
          </button>
        ))}
      </div>

      {/* Post Cards */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white rounded-xl border border-[rgba(177,178,178,0.2)] p-5 h-28 animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20">
          <div className="w-16 h-16 rounded-2xl bg-[#eeeeed] flex items-center justify-center mx-auto mb-4">
            <FileText size={24} className="text-[#797b7b]" />
          </div>
          <p className="font-serif text-2xl font-bold text-[#121212] mb-2">
            {search ? 'No results found' : 'No posts yet'}
          </p>
          <p className="text-sm text-[#5d5f60] mb-6">
            {search ? `No articles match "${search}"` : 'Start crafting your first digital monograph.'}
          </p>
          {!search && (
            <Link href="/admin/posts/new">
              <button className="px-5 py-2.5 bg-[#af5cfe] text-black text-sm font-semibold rounded-xl hover:bg-[#842cd3] hover:text-white transition-all duration-200">
                Create your first post
              </button>
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((post) => {
            const cats = post.categories
              ?.map((c) => Array.isArray(c.category) ? c.category[0]?.name : c.category?.name)
              .filter(Boolean) ?? []

            return (
              <div
                key={post.id}
                className="bg-white rounded-xl border border-[rgba(177,178,178,0.2)] p-5 flex gap-5 hover:shadow-md transition-all duration-200 group relative"
                style={{ boxShadow: '0 1px 8px rgba(18,18,18,0.05)' }}
              >
                {/* Thumbnail */}
                <div className="w-[100px] h-[75px] shrink-0 rounded-lg overflow-hidden bg-[#eeeeed]" style={{ minWidth: 100 }}>
                  {post.featured_image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={post.featured_image} alt={post.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-[#eeeeed] to-[#e4e3e2] flex items-center justify-center">
                      <FileText size={20} className="text-[#b1b2b2]" />
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                    {cats[0] && (
                      <span className="px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-full bg-[#af5cfe]/15 text-[#842cd3]">
                        {cats[0]}
                      </span>
                    )}
                    <StatusBadge status={post.status} />
                    <span className="text-xs text-[#797b7b]">
                      {post.published_at ? formatDate(post.published_at) : formatRelativeDate(post.updated_at)}
                    </span>
                  </div>

                  <h3
                    className="font-serif text-lg font-bold text-[#121212] leading-tight mb-1 line-clamp-1"
                    style={{ letterSpacing: '-0.01em' }}
                  >
                    {post.title || 'Untitled'}
                  </h3>

                  {post.excerpt && (
                    <p className="text-sm text-[#5d5f60] line-clamp-1 leading-relaxed">
                      {post.excerpt}
                    </p>
                  )}

                  <div className="flex items-center gap-3 mt-2">
                    <span className="flex items-center gap-1 text-xs text-[#797b7b]">
                      <Eye size={11} />
                      {post.view_count ?? 0} views
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-start gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-all duration-200">
                  <button
                    onClick={() => router.push(`/admin/posts/${post.id}/edit`)}
                    className="p-2 text-[#797b7b] hover:text-[#303333] rounded-lg hover:bg-[#f5f3f3] transition-all duration-200"
                    title="Edit"
                  >
                    <Edit size={15} />
                  </button>
                  <div className="relative" ref={menuOpen === post.id ? menuRef : null}>
                    <button
                      onClick={() => setMenuOpen(menuOpen === post.id ? null : post.id)}
                      className="p-2 text-[#797b7b] hover:text-[#303333] rounded-lg hover:bg-[#f5f3f3] transition-all duration-200"
                      title="More options"
                    >
                      <MoreHorizontal size={15} />
                    </button>
                    {menuOpen === post.id && (
                      <div
                        className="absolute right-0 top-full mt-1 w-48 bg-white rounded-xl border border-[rgba(177,178,178,0.2)] py-1 z-20"
                        style={{ boxShadow: '0 8px 24px rgba(18,18,18,0.12)' }}
                      >
                        {post.status !== 'published' && (
                          <button
                            onClick={() => handleStatusChange(post.id, 'published')}
                            className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#303333] hover:bg-[#f5f3f3] transition-all duration-200"
                          >
                            <Globe size={14} className="text-[#27ae60]" />
                            Publish
                          </button>
                        )}
                        {post.status !== 'draft' && (
                          <button
                            onClick={() => handleStatusChange(post.id, 'draft')}
                            className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#303333] hover:bg-[#f5f3f3] transition-all duration-200"
                          >
                            <EyeOff size={14} className="text-[#797b7b]" />
                            Move to Draft
                          </button>
                        )}
                        {post.status !== 'archived' && (
                          <button
                            onClick={() => handleStatusChange(post.id, 'archived')}
                            className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#303333] hover:bg-[#f5f3f3] transition-all duration-200"
                          >
                            <EyeOff size={14} className="text-[#797b7b]" />
                            Archive
                          </button>
                        )}
                        <div className="border-t border-[rgba(177,178,178,0.15)] my-1" />
                        <button
                          onClick={() => handleDelete(post.id)}
                          className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#9f403d] hover:bg-[#fff0ef] transition-all duration-200"
                        >
                          <Trash2 size={14} />
                          Delete Permanently
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    published: 'bg-[#27ae60]/15 text-[#1e8449]',
    draft: 'bg-[#e5e2e1] text-[#525151]',
    archived: 'bg-[#fef5e7] text-[#d68910]',
  }
  return (
    <span className={`px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-full ${styles[status] ?? styles.draft}`}>
      {status}
    </span>
  )
}
