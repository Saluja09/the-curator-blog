import { PostEditor } from '@/components/admin/post-editor'
import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = { title: 'New Post' }

export default async function NewPostPage() {
  const supabase = await createClient()
  const { data: categories } = await supabase.from('categories').select('*').order('name')

  return <PostEditor categories={categories ?? []} />
}
