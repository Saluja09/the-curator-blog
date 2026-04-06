import { createClient } from '@/lib/supabase/server'
import { formatDate, formatRelativeDate } from '@/lib/utils'
import { Plus, Search, Eye, MessageCircle, Edit, MoreHorizontal } from 'lucide-react'
import Link from 'next/link'
import type { Metadata } from 'next'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = { title: 'Posts Management' }

export default async function PostsPage() {
  const supabase = await createClient()

  const { data: posts } = await supabase
    .from('posts')
    .select(`
      id, title, slug, status, view_count, excerpt, updated_at, published_at, featured_image,
      categories:post_categories(category:categories(name))
    `)
    .order('updated_at', { ascending: false })

  const allCount = posts?.length ?? 0
  const publishedCount = posts?.filter((p) => p.status === 'published').length ?? 0
  const draftCount = posts?.filter((p) => p.status === 'draft').length ?? 0

  return (
    <div className="min-h-full bg-[#fbf9f8] p-8">
      {/* Header */}
      <div className="flex items-start justify-between mb-8">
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
          <button
            className="flex items-center gap-2 px-5 py-2.5 bg-[#121212] text-white text-sm font-medium rounded-xl hover:bg-[#303333] transition-all duration-200"
          >
            <Plus size={16} />
            Create New Post
          </button>
        </Link>
      </div>

      {/* Search Bar */}
      <div className="relative mb-6">
        <Search
          size={16}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-[#797b7b] pointer-events-none"
        />
        <input
          type="text"
          placeholder="Search articles by title, author or keywords"
          className="w-full pl-11 pr-4 py-3 bg-white border border-[rgba(177,178,178,0.3)] rounded-xl text-sm text-[#303333] placeholder:text-[#797b7b] outline-none focus:border-[#af5cfe] transition-all duration-200"
          style={{ boxShadow: '0 1px 4px rgba(18,18,18,0.04)' }}
        />
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 mb-6">
        <button className="px-4 py-2 text-xs font-semibold rounded-full bg-[#af5cfe] text-[#121212] transition-all duration-200">
          All Posts
          <span className="ml-1.5 opacity-70">{allCount}</span>
        </button>
        <button className="px-4 py-2 text-xs font-medium rounded-full bg-[#eeeeed] text-[#5d5f60] hover:bg-[#e4e3e2] transition-all duration-200">
          Published
          <span className="ml-1.5 opacity-60">{publishedCount}</span>
        </button>
        <button className="px-4 py-2 text-xs font-medium rounded-full bg-[#eeeeed] text-[#5d5f60] hover:bg-[#e4e3e2] transition-all duration-200">
          Drafts
          <span className="ml-1.5 opacity-60">{draftCount}</span>
        </button>
        <button className="px-4 py-2 text-xs font-medium rounded-full bg-[#eeeeed] text-[#5d5f60] hover:bg-[#e4e3e2] transition-all duration-200">
          Scheduled
        </button>
      </div>

      {/* Post Cards */}
      <div className="space-y-4">
        {(posts ?? []).map((post) => {
          const cats =
            post.categories
              ?.map((c: { category: { name: string }[] | { name: string } }) =>
                Array.isArray(c.category) ? c.category[0]?.name : c.category?.name
              )
              .filter(Boolean) ?? []
          const isDraft = post.status === 'draft'

          return (
            <div
              key={post.id}
              className="bg-white rounded-xl border border-[rgba(177,178,178,0.2)] p-5 flex gap-5 hover:shadow-md transition-all duration-200 group"
              style={{ boxShadow: '0 1px 8px rgba(18,18,18,0.05)' }}
            >
              {/* Featured image placeholder */}
              <div
                className="w-[120px] h-[90px] shrink-0 rounded-lg overflow-hidden bg-[#eeeeed] flex items-center justify-center"
                style={{ minWidth: 120 }}
              >
                {post.featured_image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={post.featured_image}
                    alt={post.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-[#eeeeed] to-[#e4e3e2]" />
                )}
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1.5">
                  {cats[0] && (
                    <span className="px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-full bg-[#af5cfe]/15 text-[#842cd3]">
                      {cats[0]}
                    </span>
                  )}
                  {isDraft && (
                    <span className="px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-full bg-[#e5e2e1] text-[#525151]">
                      Draft
                    </span>
                  )}
                  <span className="text-xs text-[#797b7b]">
                    {post.published_at
                      ? formatDate(post.published_at)
                      : formatRelativeDate(post.updated_at)}
                  </span>
                </div>

                <h3
                  className="font-serif text-lg font-bold text-[#121212] leading-tight mb-1.5 line-clamp-2"
                  style={{ letterSpacing: '-0.01em' }}
                >
                  {post.title || 'Untitled'}
                </h3>

                {post.excerpt && (
                  <p className="text-sm text-[#5d5f60] line-clamp-2 mb-3 leading-relaxed">
                    {post.excerpt}
                  </p>
                )}

                <div className="flex items-center gap-4">
                  <span className="flex items-center gap-1.5 text-xs text-[#797b7b]">
                    <Eye size={12} />
                    {post.view_count ?? 0}
                  </span>
                  <span className="flex items-center gap-1.5 text-xs text-[#797b7b]">
                    <MessageCircle size={12} />
                    0
                  </span>
                  {isDraft && (
                    <span className="text-xs text-[#797b7b]">
                      Last saved by Julian M.
                    </span>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-start gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-all duration-200">
                <Link href={`/admin/posts/${post.id}/edit`}>
                  <button className="p-2 text-[#797b7b] hover:text-[#303333] rounded-lg hover:bg-[#f5f3f3] transition-all duration-200">
                    <Edit size={15} />
                  </button>
                </Link>
                <button className="p-2 text-[#797b7b] hover:text-[#303333] rounded-lg hover:bg-[#f5f3f3] transition-all duration-200">
                  <MoreHorizontal size={15} />
                </button>
              </div>
            </div>
          )
        })}

        {(posts ?? []).length === 0 && (
          <div className="text-center py-20 text-[#797b7b]">
            <p className="font-serif text-2xl mb-3 text-[#121212]">No posts yet</p>
            <p className="text-sm text-[#5d5f60] mb-6">
              Start crafting your first digital monograph.
            </p>
            <Link href="/admin/posts/new">
              <button className="px-5 py-2.5 bg-[#af5cfe] text-white text-sm font-medium rounded-xl hover:bg-[#842cd3] transition-all duration-200">
                Create your first post
              </button>
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
