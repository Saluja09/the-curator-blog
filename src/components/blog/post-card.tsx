import Link from 'next/link'
import Image from 'next/image'
import { formatDate } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import type { PostWithRelations } from '@/types'

interface PostCardProps {
  post: PostWithRelations
  variant?: 'featured' | 'compact' | 'grid'
}

export function PostCard({ post, variant = 'compact' }: PostCardProps) {
  if (variant === 'featured') {
    return (
      <Link href={`/post/${post.slug}`} className="group block">
        <article className="bg-white rounded-xl overflow-hidden transition-all duration-200 hover:shadow-[0_20px_40px_rgba(48,51,51,0.10)]"
          style={{ boxShadow: '0 4px 24px rgba(48,51,51,0.06)' }}
        >
          {post.featured_image && (
            <div className="relative h-64 w-full overflow-hidden bg-[#eeeeed]">
              <Image
                src={post.featured_image}
                alt={post.title}
                fill
                className="object-cover transition-all duration-300 group-hover:scale-[1.02]"
              />
            </div>
          )}
          <div className="p-7">
            {post.categories?.[0] && (
              <Badge variant="category" className="mb-4">
                {post.categories[0].name}
              </Badge>
            )}
            <h2
              className="font-serif text-[1.65rem] leading-tight mb-3 text-[#121212] group-hover:text-[#5f5e5e] transition-all duration-200"
              style={{ letterSpacing: '-0.02em' }}
            >
              {post.title}
            </h2>
            {post.excerpt && (
              <p className="text-[#5d5f60] text-sm leading-relaxed mb-5 line-clamp-2">
                {post.excerpt}
              </p>
            )}
            <div className="flex items-center gap-3 text-xs text-[#797b7b]">
              {post.author?.full_name && (
                <span className="font-medium text-[#303333]">{post.author.full_name}</span>
              )}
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
          </div>
        </article>
      </Link>
    )
  }

  return (
    <Link href={`/post/${post.slug}`} className="group block">
      <article className="flex gap-4 py-5 border-t border-[#b1b2b2]/15 first:border-t-0 transition-all duration-200">
        <div className="flex-1 min-w-0">
          {post.categories?.[0] && (
            <span className="text-[10px] font-semibold uppercase tracking-widest text-[#842cd3] mb-1.5 block">
              {post.categories[0].name}
            </span>
          )}
          <h3
            className="font-serif text-xl leading-tight text-[#121212] group-hover:text-[#5f5e5e] transition-all duration-200 mb-1.5 line-clamp-2"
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
      </article>
    </Link>
  )
}
