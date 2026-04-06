'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { RichEditor } from '@/components/editor/rich-editor'
import { createClient } from '@/lib/supabase/client'
import { estimateReadingTime } from '@/lib/utils'
import slugify from 'slugify'
import {
  Menu,
  Camera,
  Bold,
  Italic,
  Link,
  Image as ImageIcon,
  MoreHorizontal,
  PenLine,
  ImagePlus,
  Settings2,
  Send,
  Trash2,
} from 'lucide-react'
import type { Category, PostWithRelations, Tag } from '@/types'

interface PostEditorProps {
  post?: PostWithRelations
  categories: Category[]
}

type ActiveTab = 'write' | 'media' | 'config' | 'post'

export function PostEditor({ post, categories }: PostEditorProps) {
  const router = useRouter()
  const [, startTransition] = useTransition()
  const [saving, setSaving] = useState(false)
  const [aiLoading, setAiLoading] = useState(false)
  const [activeTab, setActiveTab] = useState<ActiveTab>('write')
  const supabase = createClient()

  const [title, setTitle] = useState(post?.title ?? '')
  const [slug, setSlug] = useState(post?.slug ?? '')
  const [content, setContent] = useState(post?.content ?? '')
  const [excerpt, setExcerpt] = useState(post?.excerpt ?? '')
  const [featuredImage, setFeaturedImage] = useState(post?.featured_image ?? '')
  const [status, setStatus] = useState(post?.status ?? 'draft')
  const [visibility, setVisibility] = useState(post?.visibility ?? 'public')
  const [selectedCategories, setSelectedCategories] = useState<string[]>(
    post?.categories?.map((c) => c.id) ?? []
  )
  const [tagInput, setTagInput] = useState('')
  const [tags, setTags] = useState<string[]>(
    post?.tags?.map((t: Tag) => t.name) ?? []
  )
  const [lastSaved, setLastSaved] = useState<string>('just now')

  function handleTitleChange(value: string) {
    setTitle(value)
    if (!post) {
      setSlug(slugify(value, { lower: true, strict: true }))
    }
  }

  function toggleCategory(id: string) {
    setSelectedCategories((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    )
  }

  function addTag(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && tagInput.trim()) {
      e.preventDefault()
      const newTag = tagInput.trim().toLowerCase()
      if (!tags.includes(newTag)) setTags([...tags, newTag])
      setTagInput('')
    }
  }

  async function handleAIAction(action: string) {
    if (!content) return
    setAiLoading(true)
    try {
      const res = await fetch('/api/ai/refine', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content, action }),
      })
      const data = await res.json()
      if (data.content) setContent(data.content)
    } catch (err) {
      console.error(err)
    } finally {
      setAiLoading(false)
    }
  }

  async function handleSave(publish = false) {
    setSaving(true)
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const postData = {
        title,
        slug,
        content,
        excerpt: excerpt || null,
        featured_image: featuredImage || null,
        status: publish ? 'published' : status,
        visibility,
        reading_time: estimateReadingTime(content),
        author_id: user.id,
        published_at:
          publish && !post?.published_at
            ? new Date().toISOString()
            : post?.published_at ?? null,
      }

      let postId = post?.id

      if (post?.id) {
        await supabase.from('posts').update(postData).eq('id', post.id)
      } else {
        const { data, error } = await supabase
          .from('posts')
          .insert(postData)
          .select('id')
          .single()
        if (error) throw error
        postId = data.id
      }

      if (postId) {
        await supabase.from('post_categories').delete().eq('post_id', postId)
        if (selectedCategories.length) {
          await supabase.from('post_categories').insert(
            selectedCategories.map((cid) => ({ post_id: postId, category_id: cid }))
          )
        }

        await supabase.from('post_tags').delete().eq('post_id', postId)
        for (const tagName of tags) {
          const tagSlug = slugify(tagName, { lower: true, strict: true })
          const { data: existingTag } = await supabase
            .from('tags')
            .select('id')
            .eq('slug', tagSlug)
            .single()

          let tagId = existingTag?.id
          if (!tagId) {
            const { data: newTag } = await supabase
              .from('tags')
              .insert({ name: tagName, slug: tagSlug })
              .select('id')
              .single()
            tagId = newTag?.id
          }
          if (tagId) {
            await supabase.from('post_tags').insert({ post_id: postId, tag_id: tagId })
          }
        }
      }

      setLastSaved('just now')
      if (publish) startTransition(() => router.push('/admin/posts'))
    } catch (err) {
      console.error(err)
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    if (!post?.id || !confirm('Delete this post permanently?')) return
    await supabase.from('posts').delete().eq('id', post.id)
    router.push('/admin/posts')
  }

  const readingTime = estimateReadingTime(content)

  return (
    <div className="flex flex-col h-screen bg-[#fbf9f8]">
      {/* Top Header — mobile/minimal style */}
      <header
        className="flex items-center justify-between px-5 py-3 bg-white border-b border-[rgba(177,178,178,0.15)] shrink-0"
        style={{ boxShadow: '0 1px 4px rgba(18,18,18,0.04)' }}
      >
        <button className="p-1.5 text-[#797b7b] hover:text-[#303333] rounded-lg hover:bg-[#f5f3f3] transition-all duration-200">
          <Menu size={18} />
        </button>

        <span
          className="font-serif text-base font-semibold text-[#121212]"
          style={{ letterSpacing: '-0.01em' }}
        >
          The Curator
        </span>

        <div className="flex items-center gap-2">
          <button
            onClick={() => handleSave(false)}
            disabled={saving}
            className="text-xs text-[#797b7b] hover:text-[#303333] transition-all duration-200 disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save'}
          </button>
          <button
            onClick={() => handleSave(true)}
            disabled={saving}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-[#121212] text-white text-xs font-medium rounded-full hover:bg-[#303333] disabled:opacity-50 transition-all duration-200"
          >
            <Send size={11} />
            {post?.status === 'published' ? 'Update' : 'Publish'}
          </button>
          {/* User avatar */}
          <div className="w-8 h-8 rounded-full bg-[#eeeeed] flex items-center justify-center text-xs font-bold text-[#5d5f60]">
            J
          </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Main writing area */}
        <div className="flex-1 overflow-y-auto pb-24 relative">
          {/* Title input */}
          <div className="px-8 pt-10 pb-2">
            <textarea
              value={title}
              onChange={(e) => handleTitleChange(e.target.value)}
              placeholder="Untitled Story"
              rows={2}
              className="w-full font-serif text-4xl font-bold text-[#121212] bg-transparent border-none outline-none resize-none placeholder:text-[#d7d4d3]"
              style={{ letterSpacing: '-0.03em', lineHeight: '1.15' }}
            />
          </div>

          {/* Metadata row */}
          <div className="px-8 mb-6 flex items-center gap-2 text-xs text-[#797b7b]">
            <span
              className="w-2 h-2 rounded-full bg-[#27ae60] inline-block"
            />
            <span>Estimated {readingTime} min read</span>
            <span>·</span>
            <span>Last saved {lastSaved}</span>
          </div>

          {/* Featured image area */}
          <div className="px-8 mb-6">
            {featuredImage ? (
              <div className="relative h-52 rounded-xl overflow-hidden bg-[#eeeeed]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={featuredImage}
                  alt=""
                  className="w-full h-full object-cover"
                />
                <button
                  onClick={() => setFeaturedImage('')}
                  className="absolute top-3 right-3 flex items-center gap-1.5 px-3 py-1.5 bg-black/50 text-white text-xs rounded-full backdrop-blur-sm hover:bg-black/70 transition-all duration-200"
                >
                  <Camera size={11} />
                  CHANGE FEATURED IMAGE
                </button>
              </div>
            ) : (
              <div
                className="h-48 rounded-xl bg-[#eeeeed] flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-[#e4e3e2] transition-all duration-200 group"
                onClick={() => {
                  const url = prompt('Enter featured image URL:')
                  if (url) setFeaturedImage(url)
                }}
              >
                <div className="w-10 h-10 rounded-full bg-[#d7d4d3] flex items-center justify-center group-hover:bg-[#c8c5c4] transition-all duration-200">
                  <Camera size={18} className="text-[#5d5f60]" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#797b7b]">
                  Change Featured Image
                </span>
              </div>
            )}
          </div>

          {/* Writing area */}
          <div className="px-8">
            {aiLoading && (
              <div className="flex items-center gap-2 px-4 py-2 bg-[#f5f3f3] border border-[rgba(177,178,178,0.2)] rounded-lg mb-4">
                <span className="w-3 h-3 border-2 border-[#842cd3] border-t-transparent rounded-full animate-spin" />
                <span className="text-xs text-[#5d5f60]">AI is working…</span>
              </div>
            )}
            <div className="border border-[rgba(177,178,178,0.15)] rounded-xl overflow-hidden">
              <RichEditor
                content={content}
                onChange={setContent}
                onAIAction={handleAIAction}
              />
            </div>
          </div>

          {/* Bottom floating formatting toolbar */}
          <div
            className="fixed bottom-20 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1 px-4 py-2.5 bg-white rounded-full border border-[rgba(177,178,178,0.2)]"
            style={{ boxShadow: '0 4px 20px rgba(18,18,18,0.12)' }}
          >
            <button className="p-2 text-[#303333] hover:text-[#121212] hover:bg-[#f5f3f3] rounded-lg transition-all duration-200">
              <Bold size={14} />
            </button>
            <button className="p-2 text-[#303333] hover:text-[#121212] hover:bg-[#f5f3f3] rounded-lg transition-all duration-200">
              <Italic size={14} />
            </button>
            <button className="p-2 text-[#303333] hover:text-[#121212] hover:bg-[#f5f3f3] rounded-lg transition-all duration-200">
              <Link size={14} />
            </button>
            <button className="p-2 text-[#303333] hover:text-[#121212] hover:bg-[#f5f3f3] rounded-lg transition-all duration-200">
              <ImageIcon size={14} />
            </button>
            <div className="w-px h-4 bg-[rgba(177,178,178,0.3)] mx-0.5" />
            <button className="p-2 text-[#303333] hover:text-[#121212] hover:bg-[#f5f3f3] rounded-lg transition-all duration-200">
              <MoreHorizontal size={14} />
            </button>
          </div>

          {/* Bottom nav tabs */}
          <div
            className="fixed bottom-0 left-0 right-0 z-10 flex items-center justify-around bg-white border-t border-[rgba(177,178,178,0.15)] px-4 py-2"
            style={{ boxShadow: '0 -2px 12px rgba(18,18,18,0.06)' }}
          >
            {(
              [
                { key: 'write', label: 'WRITE', Icon: PenLine },
                { key: 'media', label: 'MEDIA', Icon: ImagePlus },
                { key: 'config', label: 'CONFIG', Icon: Settings2 },
                { key: 'post', label: 'POST', Icon: Send },
              ] as const
            ).map(({ key, label, Icon }) => (
              <button
                key={key}
                onClick={() => setActiveTab(key)}
                className={`flex flex-col items-center gap-1 px-4 py-1 text-[10px] font-bold uppercase tracking-widest transition-all duration-200 ${
                  activeTab === key
                    ? 'text-[#121212] border-b-2 border-[#121212]'
                    : 'text-[#797b7b] hover:text-[#5d5f60]'
                }`}
              >
                <Icon size={16} />
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* POST settings panel — shown when POST tab is active */}
        {activeTab === 'post' && (
          <aside
            className="w-72 shrink-0 border-l border-[rgba(177,178,178,0.15)] bg-white overflow-y-auto"
            style={{ boxShadow: '-2px 0 12px rgba(18,18,18,0.04)' }}
          >
            <div className="p-5 space-y-6">
              <p
                className="text-xs font-bold uppercase tracking-widest text-[#121212]"
              >
                Post Settings
              </p>

              {/* Status */}
              <div>
                <label className="text-[10px] font-bold text-[#797b7b] uppercase tracking-wider block mb-1.5">
                  Status
                </label>
                <select
                  value={status}
                  onChange={(e) =>
                    setStatus(e.target.value as 'draft' | 'published' | 'archived')
                  }
                  className="w-full px-3 py-2 text-sm bg-[#eeeeed] text-[#303333] rounded-lg outline-none focus:bg-white transition-all duration-200"
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                  <option value="archived">Archived</option>
                </select>
              </div>

              {/* Visibility */}
              <div>
                <label className="text-[10px] font-bold text-[#797b7b] uppercase tracking-wider block mb-1.5">
                  Visibility
                </label>
                <select
                  value={visibility}
                  onChange={(e) =>
                    setVisibility(e.target.value as 'public' | 'private')
                  }
                  className="w-full px-3 py-2 text-sm bg-[#eeeeed] text-[#303333] rounded-lg outline-none focus:bg-white transition-all duration-200"
                >
                  <option value="public">Public</option>
                  <option value="private">Private</option>
                </select>
              </div>

              {/* URL Slug */}
              <div>
                <label className="text-[10px] font-bold text-[#797b7b] uppercase tracking-wider block mb-1.5">
                  URL Slug
                </label>
                <input
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="post-url-slug"
                  className="w-full px-3 py-2 text-sm bg-[#eeeeed] text-[#303333] rounded-lg outline-none focus:bg-white transition-all duration-200 placeholder:text-[#b1b2b2]"
                />
              </div>

              {/* Featured Image URL */}
              <div>
                <label className="text-[10px] font-bold text-[#797b7b] uppercase tracking-wider block mb-1.5">
                  Featured Image URL
                </label>
                <input
                  value={featuredImage}
                  onChange={(e) => setFeaturedImage(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-3 py-2 text-sm bg-[#eeeeed] text-[#303333] rounded-lg outline-none focus:bg-white transition-all duration-200 placeholder:text-[#b1b2b2]"
                />
              </div>

              {/* Categories */}
              <div>
                <label className="text-[10px] font-bold text-[#797b7b] uppercase tracking-wider block mb-2">
                  Categories
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => toggleCategory(cat.id)}
                      className={`px-3 py-1 text-xs rounded-full transition-all duration-200 ${
                        selectedCategories.includes(cat.id)
                          ? 'bg-[#af5cfe] text-white'
                          : 'bg-[#eeeeed] text-[#5d5f60] hover:bg-[#e4e3e2]'
                      }`}
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Tags */}
              <div>
                <label className="text-[10px] font-bold text-[#797b7b] uppercase tracking-wider block mb-2">
                  Tags
                </label>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {tags.map((tag) => (
                    <span
                      key={tag}
                      className="flex items-center gap-1 px-2.5 py-0.5 text-xs bg-[#eeeeed] text-[#5d5f60] rounded-full"
                    >
                      {tag}
                      <button
                        onClick={() => setTags(tags.filter((t) => t !== tag))}
                        className="hover:text-[#9f403d] transition-all duration-200"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
                <input
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={addTag}
                  placeholder="Add tag, press Enter"
                  className="w-full px-3 py-2 text-xs bg-[#eeeeed] text-[#303333] rounded-lg outline-none focus:bg-white transition-all duration-200 placeholder:text-[#797b7b]"
                />
              </div>

              {/* Excerpt */}
              <div>
                <label className="text-[10px] font-bold text-[#797b7b] uppercase tracking-wider block mb-1.5">
                  Excerpt
                </label>
                <textarea
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                  placeholder="Brief summary…"
                  rows={3}
                  className="w-full px-3 py-2 text-sm bg-[#eeeeed] text-[#303333] rounded-lg outline-none focus:bg-white resize-none transition-all duration-200 placeholder:text-[#b1b2b2]"
                />
              </div>

              {/* Delete */}
              {post?.id && (
                <div className="pt-4 border-t border-[rgba(177,178,178,0.15)]">
                  <button
                    onClick={handleDelete}
                    className="flex items-center gap-2 text-xs text-[#9f403d] hover:text-[#8a3633] transition-all duration-200"
                  >
                    <Trash2 size={13} />
                    Delete Post
                  </button>
                </div>
              )}
            </div>
          </aside>
        )}
      </div>
    </div>
  )
}
