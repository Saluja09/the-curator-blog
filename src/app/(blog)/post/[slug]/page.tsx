import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Image from 'next/image'
import { formatDate } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import type { Metadata } from 'next'

export const dynamic = 'force-dynamic'

interface Props {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const supabase = await createClient()
  const { data: post } = await supabase
    .from('posts')
    .select('title, excerpt, featured_image')
    .eq('slug', slug)
    .single()

  if (!post) return {}
  return {
    title: post.title,
    description: post.excerpt ?? undefined,
    openGraph: {
      title: post.title,
      description: post.excerpt ?? undefined,
      images: post.featured_image ? [post.featured_image] : [],
    },
  }
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params
  const supabase = await createClient()

  const { data: post } = await supabase
    .from('posts')
    .select(`
      *,
      author:profiles(*),
      categories:post_categories(category:categories(*)),
      tags:post_tags(tag:tags(*))
    `)
    .eq('slug', slug)
    .eq('status', 'published')
    .single()

  if (!post) notFound()

  const categories = post.categories?.map((c: { category: unknown }) => c.category) ?? []
  const tags = post.tags?.map((t: { tag: unknown }) => t.tag) ?? []

  return (
    <article className="max-w-2xl mx-auto px-6 py-12">
      {/* Categories */}
      <div className="flex gap-2 mb-6">
        {categories.map((cat: { id: string; name: string; slug: string }) => (
          <Badge key={cat.id} variant="category">{cat.name}</Badge>
        ))}
      </div>

      {/* Title */}
      <h1
        className="font-serif text-[2.5rem] leading-[1.15] text-[#0e0e0e] mb-6"
        style={{ letterSpacing: '-0.02em' }}
      >
        {post.title}
      </h1>

      {/* Meta */}
      <div className="flex items-center gap-3 text-xs text-[#797b7b] mb-10 pb-10 border-b border-[#b1b2b2]/15">
        {post.author?.avatar_url && (
          <Image
            src={post.author.avatar_url}
            alt={post.author.full_name ?? ''}
            width={28}
            height={28}
            className="rounded-full"
          />
        )}
        {post.author?.full_name && <span className="font-medium text-[#303333]">{post.author.full_name}</span>}
        {post.published_at && (
          <>
            <span>·</span>
            <span>{formatDate(post.published_at)}</span>
          </>
        )}
        {post.reading_time && (
          <>
            <span>·</span>
            <span>{post.reading_time} min read</span>
          </>
        )}
      </div>

      {/* Featured image */}
      {post.featured_image && (
        <div className="relative w-full h-72 rounded-lg overflow-hidden mb-10">
          <Image
            src={post.featured_image}
            alt={post.title}
            fill
            className="object-cover"
            priority
          />
        </div>
      )}

      {/* Content */}
      <div
        className="prose-editorial"
        dangerouslySetInnerHTML={{ __html: post.content }}
      />

      {/* Tags */}
      {tags.length > 0 && (
        <div className="mt-12 pt-8 border-t border-[#b1b2b2]/15">
          <div className="flex flex-wrap gap-2">
            {tags.map((tag: { id: string; name: string }) => (
              <span
                key={tag.id}
                className="px-3 py-1 text-xs bg-[#e2e2e3] text-[#5d5f60] rounded-full uppercase tracking-wider"
              >
                {tag.name}
              </span>
            ))}
          </div>
        </div>
      )}
    </article>
  )
}
