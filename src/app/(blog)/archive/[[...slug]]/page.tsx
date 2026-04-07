import { createClient } from '@/lib/supabase/server'
import { formatDate } from '@/lib/utils'
import type { PostWithRelations } from '@/types'
import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

interface Props {
  params: Promise<{ slug?: string[] }>
  searchParams: Promise<{ q?: string; page?: string }>
}

export const metadata: Metadata = {
  title: 'Archive',
  description: 'Browse all articles by category.',
}

const PAGE_SIZE = 9

export default async function ArchivePage({ params, searchParams }: Props) {
  const { slug } = await params
  const { q: searchQuery, page: pageParam } = await searchParams
  const categorySlug = slug?.[0]
  const currentPage = Math.max(1, parseInt(pageParam ?? '1', 10))
  const supabase = await createClient()

  const { data: categories } = await supabase
    .from('categories')
    .select('*')
    .order('name')

  let query = supabase
    .from('posts')
    .select(`
      *,
      author:profiles(*),
      categories:post_categories(category:categories(*)),
      tags:post_tags(tag:tags(*))
    `, { count: 'exact' })
    .eq('status', 'published')
    .order('published_at', { ascending: false })

  if (categorySlug) {
    const cat = categories?.find((c) => c.slug === categorySlug)
    if (cat) {
      const { data: postIds } = await supabase
        .from('post_categories')
        .select('post_id')
        .eq('category_id', cat.id)
      const ids = postIds?.map((p) => p.post_id) ?? []
      query = query.in('id', ids.length ? ids : ['none'])
    }
  }

  if (searchQuery) {
    query = query.or(`title.ilike.%${searchQuery}%,excerpt.ilike.%${searchQuery}%`)
  }

  // Pagination
  const from = (currentPage - 1) * PAGE_SIZE
  const to = from + PAGE_SIZE - 1
  query = query.range(from, to)

  const { data: posts, count } = await query
  const totalPages = Math.ceil((count ?? 0) / PAGE_SIZE)

  const formattedPosts = (posts ?? []).map((p) => ({
    ...p,
    categories: p.categories?.map((c: { category: unknown }) => c.category) ?? [],
    tags: p.tags?.map((t: { tag: unknown }) => t.tag) ?? [],
  })) as PostWithRelations[]

  const activeCategory = categories?.find((c) => c.slug === categorySlug)
  const featuredPost = currentPage === 1 && !searchQuery ? formattedPosts[0] : null
  const listPosts = featuredPost ? formattedPosts.slice(1) : formattedPosts

  function buildHref(page: number) {
    const base = categorySlug ? `/archive/${categorySlug}` : '/archive'
    const params = new URLSearchParams()
    if (searchQuery) params.set('q', searchQuery)
    if (page > 1) params.set('page', String(page))
    const qs = params.toString()
    return qs ? `${base}?${qs}` : base
  }

  return (
    <div className="min-h-screen bg-[#fbf9f8]">
      <div className="max-w-3xl mx-auto px-6 py-12">
        {/* Header */}
        <div className="mb-8">
          {searchQuery ? (
            <>
              <p className="text-[10px] font-bold uppercase tracking-widest text-[#af5cfe] mb-2">Search Results</p>
              <h1 className="font-serif text-4xl font-bold text-[#121212] mb-2" style={{ letterSpacing: '-0.03em' }}>
                &ldquo;{searchQuery}&rdquo;
              </h1>
              <p className="text-sm text-[#797b7b]">
                {count ?? 0} result{(count ?? 0) !== 1 ? 's' : ''} found
                {' · '}
                <Link href="/archive" className="text-[#842cd3] hover:underline">Clear search</Link>
              </p>
            </>
          ) : (
            <>
              <h1 className="font-serif text-5xl font-bold text-[#121212] mb-2" style={{ letterSpacing: '-0.03em' }}>
                {activeCategory ? activeCategory.name : 'All Articles'}
              </h1>
              <p className="text-sm text-[#797b7b] font-medium">
                {count ?? 0} Article{(count ?? 0) !== 1 ? 's' : ''} · Latest first
              </p>
            </>
          )}
        </div>

        {/* Category filter chips */}
        {!searchQuery && (
          <div className="flex gap-2 mb-10 overflow-x-auto pb-1" style={{ scrollbarWidth: 'none' }}>
            <a
              href="/archive"
              className={`flex-shrink-0 px-4 py-2 text-xs font-semibold rounded-full uppercase tracking-wider transition-all duration-200 ${
                !categorySlug
                  ? 'bg-[#af5cfe] text-white'
                  : 'bg-[#eeeeed] text-[#5d5f60] hover:bg-[#e4e3e2]'
              }`}
            >
              All
            </a>
            {categories?.map((cat) => (
              <a
                key={cat.id}
                href={`/archive/${cat.slug}`}
                className={`flex-shrink-0 px-4 py-2 text-xs font-semibold rounded-full uppercase tracking-wider transition-all duration-200 ${
                  categorySlug === cat.slug
                    ? 'bg-[#af5cfe] text-white'
                    : 'bg-[#eeeeed] text-[#5d5f60] hover:bg-[#e4e3e2]'
                }`}
              >
                {cat.name}
              </a>
            ))}
          </div>
        )}

        {/* Posts */}
        {formattedPosts.length > 0 ? (
          <div>
            {/* Featured first article */}
            {featuredPost && (
              <Link href={`/post/${featuredPost.slug}`} className="group block mb-10">
                <article>
                  <div className="relative w-full h-72 rounded-xl overflow-hidden bg-[#eeeeed] mb-5">
                    {featuredPost.featured_image ? (
                      <Image
                        src={featuredPost.featured_image}
                        alt={featuredPost.title}
                        fill
                        className="object-cover transition-all duration-300 group-hover:scale-[1.02]"
                        priority
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-[#eeeeed] to-[#d7d4d3]" />
                    )}
                  </div>
                  <div className="flex items-center gap-2 mb-3">
                    {featuredPost.categories?.[0] && (
                      <span className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider rounded-full bg-[#af5cfe] text-white">
                        {featuredPost.categories[0].name}
                      </span>
                    )}
                    {featuredPost.published_at && (
                      <span className="text-xs text-[#797b7b]">{formatDate(featuredPost.published_at)}</span>
                    )}
                    {featuredPost.reading_time && (
                      <>
                        <span className="text-[#797b7b] text-xs">·</span>
                        <span className="text-xs text-[#797b7b]">{featuredPost.reading_time} min read</span>
                      </>
                    )}
                  </div>
                  <h2
                    className="font-serif text-3xl font-bold text-[#121212] leading-tight mb-3 group-hover:text-[#5f5e5e] transition-all duration-200"
                    style={{ letterSpacing: '-0.02em' }}
                  >
                    {featuredPost.title}
                  </h2>
                  {featuredPost.excerpt && (
                    <p className="text-[#5d5f60] text-sm leading-relaxed mb-4 line-clamp-2">
                      {featuredPost.excerpt}
                    </p>
                  )}
                  {featuredPost.author && (
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-[#eeeeed] overflow-hidden flex-shrink-0">
                        {featuredPost.author.avatar_url ? (
                          <Image
                            src={featuredPost.author.avatar_url}
                            alt={featuredPost.author.full_name ?? ''}
                            width={28} height={28}
                            className="object-cover"
                          />
                        ) : (
                          <div className="w-full h-full bg-[#af5cfe]/20 flex items-center justify-center text-[10px] font-bold text-[#842cd3]">
                            {featuredPost.author.full_name?.charAt(0) ?? 'A'}
                          </div>
                        )}
                      </div>
                      <span className="text-xs font-medium text-[#303333]">
                        {featuredPost.author.full_name ?? 'Anonymous'}
                      </span>
                    </div>
                  )}
                </article>
              </Link>
            )}

            {listPosts.length > 0 && featuredPost && (
              <div className="border-t border-[rgba(177,178,178,0.2)] mb-6" />
            )}

            {/* Compact list */}
            <div className="space-y-0">
              {listPosts.map((post) => (
                <Link
                  key={post.id}
                  href={`/post/${post.slug}`}
                  className="group flex items-start gap-4 py-5 border-b border-[rgba(177,178,178,0.15)] last:border-b-0 hover:bg-[#f5f3f3] -mx-3 px-3 rounded-lg transition-all duration-200"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1.5">
                      {post.categories?.[0] && (
                        <span className="px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wider rounded-full bg-[#af5cfe]/15 text-[#842cd3]">
                          {post.categories[0].name}
                        </span>
                      )}
                    </div>
                    <h3
                      className="font-serif text-lg font-bold text-[#121212] leading-tight mb-1 line-clamp-2 group-hover:text-[#5f5e5e] transition-all duration-200"
                      style={{ letterSpacing: '-0.01em' }}
                    >
                      {post.title}
                    </h3>
                    <div className="flex items-center gap-2 text-xs text-[#797b7b]">
                      {post.published_at && <span>{formatDate(post.published_at)}</span>}
                      {post.reading_time && (
                        <>
                          <span>·</span>
                          <span>{post.reading_time} min</span>
                        </>
                      )}
                    </div>
                  </div>
                  {post.featured_image && (
                    <div className="relative w-20 h-20 shrink-0 rounded-lg overflow-hidden bg-[#eeeeed]">
                      <Image
                        src={post.featured_image}
                        alt={post.title}
                        fill
                        className="object-cover transition-all duration-200 group-hover:scale-[1.04]"
                      />
                    </div>
                  )}
                </Link>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-12">
                {currentPage > 1 ? (
                  <Link
                    href={buildHref(currentPage - 1)}
                    className="w-9 h-9 flex items-center justify-center rounded-full bg-[#eeeeed] text-[#5d5f60] hover:bg-[#e4e3e2] transition-all duration-200 text-lg font-medium"
                  >
                    ‹
                  </Link>
                ) : (
                  <span className="w-9 h-9 flex items-center justify-center rounded-full bg-[#eeeeed] text-[#b1b2b2] opacity-40 cursor-not-allowed text-lg font-medium">
                    ‹
                  </span>
                )}

                {Array.from({ length: totalPages }, (_, i) => i + 1)
                  .filter((p) => Math.abs(p - currentPage) <= 2)
                  .map((page) => (
                    <Link
                      key={page}
                      href={buildHref(page)}
                      className={`w-9 h-9 flex items-center justify-center rounded-full text-sm font-medium transition-all duration-200 ${
                        page === currentPage
                          ? 'bg-[#121212] text-white'
                          : 'bg-[#eeeeed] text-[#5d5f60] hover:bg-[#e4e3e2]'
                      }`}
                    >
                      {page}
                    </Link>
                  ))}

                {currentPage < totalPages ? (
                  <Link
                    href={buildHref(currentPage + 1)}
                    className="w-9 h-9 flex items-center justify-center rounded-full bg-[#eeeeed] text-[#5d5f60] hover:bg-[#e4e3e2] transition-all duration-200 text-lg font-medium"
                  >
                    ›
                  </Link>
                ) : (
                  <span className="w-9 h-9 flex items-center justify-center rounded-full bg-[#eeeeed] text-[#b1b2b2] opacity-40 cursor-not-allowed text-lg font-medium">
                    ›
                  </span>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-24 text-[#797b7b]">
            <p className="font-serif text-3xl font-bold text-[#121212] mb-2">Nothing here yet.</p>
            <p className="text-sm">
              {searchQuery ? `No articles match your search.` : 'Check back soon for new articles.'}
            </p>
            {searchQuery && (
              <Link href="/archive" className="inline-block mt-4 text-sm text-[#842cd3] hover:underline">
                Browse all articles
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
