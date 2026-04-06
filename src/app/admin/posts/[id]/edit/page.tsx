import { PostEditor } from '@/components/admin/post-editor'
import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'

export const dynamic = 'force-dynamic'

interface Props {
  params: Promise<{ id: string }>
}

export const metadata: Metadata = { title: 'Edit Post' }

export default async function EditPostPage({ params }: Props) {
  const { id } = await params
  const supabase = await createClient()

  const [{ data: post }, { data: categories }] = await Promise.all([
    supabase
      .from('posts')
      .select(`
        *,
        categories:post_categories(category:categories(*)),
        tags:post_tags(tag:tags(*))
      `)
      .eq('id', id)
      .single(),
    supabase.from('categories').select('*').order('name'),
  ])

  if (!post) notFound()

  const formattedPost = {
    ...post,
    categories: post.categories?.map((c: { category: unknown }) => c.category) ?? [],
    tags: post.tags?.map((t: { tag: unknown }) => t.tag) ?? [],
  }

  return <PostEditor post={formattedPost} categories={categories ?? []} />
}
