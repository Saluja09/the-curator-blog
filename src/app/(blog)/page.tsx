import { createClient } from '@/lib/supabase/server'
import { PostCard } from '@/components/blog/post-card'
import { NewsletterSignup } from '@/components/blog/newsletter-signup'
import type { PostWithRelations } from '@/types'
import type { Metadata } from 'next'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'The Curator — Curation is the new creation',
  description: 'A high-end editorial blog about design, technology, architecture, and culture.',
}

export default async function HomePage() {
  const supabase = await createClient()

  const { data: posts } = await supabase
    .from('posts')
    .select(`
      *,
      author:profiles(*),
      categories:post_categories(category:categories(*)),
      tags:post_tags(tag:tags(*))
    `)
    .eq('status', 'published')
    .eq('visibility', 'public')
    .order('published_at', { ascending: false })
    .limit(10)

  const formattedPosts = (posts ?? []).map((p) => ({
    ...p,
    categories: p.categories?.map((c: { category: unknown }) => c.category) ?? [],
    tags: p.tags?.map((t: { tag: unknown }) => t.tag) ?? [],
  })) as PostWithRelations[]

  const featured = formattedPosts[0]
  const rest = formattedPosts.slice(1)

  return (
    <div className="max-w-2xl mx-auto px-6 py-12">
      {/* Hero */}
      <div className="mb-16">
        <div className="flex items-center gap-2 mb-5">
          <span className="w-2 h-2 rounded-full bg-[#af5cfe]" />
          <p className="text-xs font-semibold uppercase tracking-widest text-[#842cd3]">
            The Digital Curator
          </p>
        </div>
        <h1
          className="font-serif text-[3rem] leading-[1.08] text-[#121212] mb-5"
          style={{ letterSpacing: '-0.025em' }}
        >
          Curation is the
          <br />
          <span className="italic">new creation.</span>
        </h1>
        <p className="text-[#5d5f60] text-base leading-relaxed max-w-md">
          A journal of ideas at the intersection of design, technology, and culture —
          curated for those who think deeply.
        </p>
      </div>

      {/* Featured post */}
      {featured && (
        <div className="mb-14">
          <div className="flex items-center gap-2 mb-5">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#797b7b]">Featured</span>
            <div className="flex-1 h-px bg-[#b1b2b2]/20" />
          </div>
          <PostCard post={featured} variant="featured" />
        </div>
      )}

      {/* Post feed */}
      {rest.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#797b7b]">Latest</span>
            <div className="flex-1 h-px bg-[#b1b2b2]/20" />
          </div>
          <div>
            {rest.map((post) => (
              <PostCard key={post.id} post={post} variant="compact" />
            ))}
          </div>
        </div>
      )}

      {formattedPosts.length === 0 && (
        <div className="text-center py-24">
          <div className="w-10 h-10 rounded-full bg-[#af5cfe]/10 flex items-center justify-center mx-auto mb-4">
            <span className="text-[#af5cfe] text-lg">✦</span>
          </div>
          <p className="font-serif text-2xl text-[#121212] mb-2">Nothing yet.</p>
          <p className="text-sm text-[#797b7b]">The first issue is being crafted.</p>
        </div>
      )}

      {/* Newsletter */}
      <div className="mt-24">
        <NewsletterSignup />
      </div>
    </div>
  )
}
