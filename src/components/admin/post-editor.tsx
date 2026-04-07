'use client'

import { useState, useTransition, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { RichEditor } from '@/components/editor/rich-editor'
import { createClient } from '@/lib/supabase/client'
import { estimateReadingTime } from '@/lib/utils'
import slugify from 'slugify'
import {
  Camera,
  PenLine,
  ImagePlus,
  Settings2,
  Send,
  Trash2,
  ArrowLeft,
  Globe,
  Search,
  X,
  ExternalLink,
  CheckCircle2,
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
  const [saved, setSaved] = useState(false)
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
  const [lastSaved, setLastSaved] = useState<string | null>(null)
  const [authorName, setAuthorName] = useState('A')

  // SEO / Config state
  const [metaTitle, setMetaTitle] = useState(post?.title ?? '')
  const [metaDescription, setMetaDescription] = useState(post?.excerpt ?? '')
  const [canonicalUrl, setCanonicalUrl] = useState('')

  // Media tab state
  const [imageUrlInput, setImageUrlInput] = useState('')
  const [mediaImages, setMediaImages] = useState<string[]>(
    post?.featured_image ? [post.featured_image] : []
  )

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user?.email) setAuthorName(user.email[0].toUpperCase())
    })
  }, [supabase])

  function handleTitleChange(value: string) {
    setTitle(value)
    if (!metaTitle || metaTitle === title) setMetaTitle(value)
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

  function addMediaImage() {
    const url = imageUrlInput.trim()
    if (url && !mediaImages.includes(url)) {
      setMediaImages([...mediaImages, url])
      if (!featuredImage) setFeaturedImage(url)
      setImageUrlInput('')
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
      const { data: { user } } = await supabase.auth.getUser()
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
            .from('tags').select('id').eq('slug', tagSlug).single()

          let tagId = existingTag?.id
          if (!tagId) {
            const { data: newTag } = await supabase
              .from('tags').insert({ name: tagName, slug: tagSlug }).select('id').single()
            tagId = newTag?.id
          }
          if (tagId) {
            await supabase.from('post_tags').insert({ post_id: postId, tag_id: tagId })
          }
        }
      }

      setLastSaved(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }))
      setSaved(true)
      setTimeout(() => setSaved(false), 2500)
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
  const wordCount = content.replace(/<[^>]+>/g, '').trim().split(/\s+/).filter(Boolean).length

  return (
    <div className="flex flex-col h-screen bg-[#fbf9f8] overflow-hidden">
      {/* Top Header */}
      <header
        className="flex items-center justify-between px-5 py-3 bg-white border-b border-[rgba(177,178,178,0.15)] shrink-0"
        style={{ boxShadow: '0 1px 4px rgba(18,18,18,0.04)' }}
      >
        <button
          onClick={() => router.push('/admin/posts')}
          className="flex items-center gap-1.5 p-1.5 text-[#797b7b] hover:text-[#303333] rounded-lg hover:bg-[#f5f3f3] transition-all duration-200"
          title="Back to posts"
        >
          <ArrowLeft size={16} />
          <span className="text-xs hidden sm:inline">Posts</span>
        </button>

        <div className="flex items-center gap-1.5">
          <PenLine size={14} className="text-[#af5cfe]" />
          <span className="font-serif text-base font-semibold text-[#121212]" style={{ letterSpacing: '-0.01em' }}>
            {title || 'Untitled Story'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {lastSaved && (
            <span className="hidden sm:flex items-center gap-1 text-xs text-[#27ae60]">
              <CheckCircle2 size={12} />
              Saved {lastSaved}
            </span>
          )}
          <button
            onClick={() => handleSave(false)}
            disabled={saving}
            className="text-xs text-[#797b7b] hover:text-[#303333] transition-all duration-200 disabled:opacity-50 px-2 py-1 rounded-lg hover:bg-[#f5f3f3]"
          >
            {saving ? 'Saving…' : 'Save'}
          </button>
          <button
            onClick={() => handleSave(true)}
            disabled={saving}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-full transition-all duration-200 disabled:opacity-50 ${
              saved
                ? 'bg-[#27ae60] text-white'
                : 'bg-[#121212] text-white hover:bg-[#303333]'
            }`}
          >
            <Send size={11} />
            {post?.status === 'published' ? 'Update' : 'Publish'}
          </button>
          <div className="w-8 h-8 rounded-full bg-[#af5cfe]/20 flex items-center justify-center text-xs font-bold text-[#842cd3]">
            {authorName}
          </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Main area — switches by tab */}
        <div className="flex-1 overflow-y-auto relative">

          {/* WRITE TAB */}
          {activeTab === 'write' && (
            <div className="pb-20">
              {/* Title */}
              <div className="px-6 md:px-12 pt-10 pb-2 max-w-3xl mx-auto">
                <textarea
                  value={title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="Untitled Story"
                  rows={2}
                  className="w-full font-serif text-3xl md:text-4xl font-bold text-[#121212] bg-transparent border-none outline-none resize-none placeholder:text-[#d7d4d3]"
                  style={{ letterSpacing: '-0.03em', lineHeight: '1.15' }}
                />
              </div>

              {/* Meta row */}
              <div className="px-6 md:px-12 mb-6 flex items-center gap-3 text-xs text-[#797b7b] max-w-3xl mx-auto flex-wrap">
                <span className="w-2 h-2 rounded-full bg-[#27ae60] shrink-0" />
                <span>{readingTime} min read</span>
                <span>·</span>
                <span>{wordCount} words</span>
                {lastSaved && (
                  <>
                    <span>·</span>
                    <span>Saved at {lastSaved}</span>
                  </>
                )}
              </div>

              {/* Featured image */}
              <div className="px-6 md:px-12 mb-6 max-w-3xl mx-auto">
                {featuredImage ? (
                  <div className="relative h-52 rounded-xl overflow-hidden bg-[#eeeeed]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={featuredImage} alt="" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
                    <button
                      onClick={() => setFeaturedImage('')}
                      className="absolute top-3 right-3 flex items-center gap-1.5 px-3 py-1.5 bg-black/50 text-white text-xs rounded-full backdrop-blur-sm hover:bg-black/70 transition-all duration-200"
                    >
                      <X size={11} />
                      Remove
                    </button>
                    <button
                      onClick={() => {
                        const url = prompt('Enter featured image URL:')
                        if (url) setFeaturedImage(url)
                      }}
                      className="absolute bottom-3 right-3 flex items-center gap-1.5 px-3 py-1.5 bg-black/50 text-white text-xs rounded-full backdrop-blur-sm hover:bg-black/70 transition-all duration-200"
                    >
                      <Camera size={11} />
                      Change
                    </button>
                  </div>
                ) : (
                  <div
                    className="h-40 rounded-xl border-2 border-dashed border-[rgba(177,178,178,0.3)] flex flex-col items-center justify-center gap-2 cursor-pointer hover:border-[#af5cfe]/40 hover:bg-[#af5cfe]/5 transition-all duration-200 group"
                    onClick={() => {
                      const url = prompt('Enter featured image URL:')
                      if (url) setFeaturedImage(url)
                    }}
                  >
                    <Camera size={20} className="text-[#b1b2b2] group-hover:text-[#af5cfe] transition-all duration-200" />
                    <span className="text-[11px] font-semibold uppercase tracking-widest text-[#b1b2b2] group-hover:text-[#af5cfe] transition-all duration-200">
                      Add Featured Image
                    </span>
                  </div>
                )}
              </div>

              {/* AI loading */}
              {aiLoading && (
                <div className="px-6 md:px-12 mb-4 max-w-3xl mx-auto">
                  <div className="flex items-center gap-2 px-4 py-2.5 bg-[#f5f3f3] border border-[rgba(177,178,178,0.2)] rounded-lg">
                    <span className="w-3 h-3 border-2 border-[#842cd3] border-t-transparent rounded-full animate-spin" />
                    <span className="text-xs text-[#5d5f60]">AI is working…</span>
                  </div>
                </div>
              )}

              {/* Editor */}
              <div className="px-6 md:px-12 max-w-3xl mx-auto">
                <div className="border border-[rgba(177,178,178,0.15)] rounded-xl overflow-hidden">
                  <RichEditor
                    content={content}
                    onChange={setContent}
                    onAIAction={handleAIAction}
                  />
                </div>
              </div>
            </div>
          )}

          {/* MEDIA TAB */}
          {activeTab === 'media' && (
            <div className="pb-20 p-6 md:p-10 max-w-3xl mx-auto">
              <h2 className="font-serif text-2xl font-bold text-[#121212] mb-1" style={{ letterSpacing: '-0.02em' }}>
                Media Library
              </h2>
              <p className="text-sm text-[#797b7b] mb-8">Manage images for this article.</p>

              {/* Add image */}
              <div className="bg-white rounded-xl border border-[rgba(177,178,178,0.2)] p-5 mb-6" style={{ boxShadow: '0 1px 8px rgba(18,18,18,0.05)' }}>
                <p className="text-[10px] font-bold uppercase tracking-widest text-[#797b7b] mb-3">Add Image by URL</p>
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={imageUrlInput}
                    onChange={(e) => setImageUrlInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && addMediaImage()}
                    placeholder="https://example.com/image.jpg"
                    className="flex-1 px-3 py-2.5 text-sm bg-[#fbf9f8] border border-[rgba(177,178,178,0.3)] rounded-lg text-[#303333] placeholder:text-[#b1b2b2] outline-none focus:border-[#af5cfe] transition-all duration-200"
                  />
                  <button
                    onClick={addMediaImage}
                    disabled={!imageUrlInput.trim()}
                    className="px-4 py-2.5 bg-[#121212] text-white text-sm font-medium rounded-lg hover:bg-[#303333] disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-200"
                  >
                    Add
                  </button>
                </div>
              </div>

              {/* Images grid */}
              {mediaImages.length > 0 ? (
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-[#797b7b] mb-3">
                    Images ({mediaImages.length})
                  </p>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {mediaImages.map((url, i) => (
                      <div key={i} className="relative group rounded-xl overflow-hidden bg-[#eeeeed] aspect-video">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={url} alt="" className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all duration-200 flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100">
                          <button
                            onClick={() => setFeaturedImage(url)}
                            className={`px-2.5 py-1 text-xs font-semibold rounded-full transition-all duration-200 ${
                              featuredImage === url
                                ? 'bg-[#af5cfe] text-white'
                                : 'bg-white text-[#303333] hover:bg-[#af5cfe] hover:text-white'
                            }`}
                          >
                            {featuredImage === url ? 'Featured' : 'Set Featured'}
                          </button>
                          <button
                            onClick={() => {
                              setMediaImages(mediaImages.filter((_, j) => j !== i))
                              if (featuredImage === url) setFeaturedImage('')
                            }}
                            className="w-7 h-7 bg-white/90 text-[#9f403d] rounded-full flex items-center justify-center hover:bg-red-100 transition-all duration-200"
                          >
                            <X size={12} />
                          </button>
                        </div>
                        {featuredImage === url && (
                          <div className="absolute top-2 left-2 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider bg-[#af5cfe] text-white rounded-full">
                            Featured
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-center py-16 rounded-xl border-2 border-dashed border-[rgba(177,178,178,0.2)]">
                  <ImagePlus size={28} className="mx-auto text-[#b1b2b2] mb-3" />
                  <p className="text-sm font-medium text-[#797b7b]">No images added yet</p>
                  <p className="text-xs text-[#b1b2b2] mt-1">Paste an image URL above to add it</p>
                </div>
              )}
            </div>
          )}

          {/* CONFIG / SEO TAB */}
          {activeTab === 'config' && (
            <div className="pb-20 p-6 md:p-10 max-w-3xl mx-auto">
              <h2 className="font-serif text-2xl font-bold text-[#121212] mb-1" style={{ letterSpacing: '-0.02em' }}>
                SEO & Config
              </h2>
              <p className="text-sm text-[#797b7b] mb-8">Optimize your article for search engines.</p>

              {/* SEO preview */}
              <div
                className="bg-white rounded-xl border border-[rgba(177,178,178,0.2)] p-5 mb-6"
                style={{ boxShadow: '0 1px 8px rgba(18,18,18,0.05)' }}
              >
                <div className="flex items-center gap-2 mb-3">
                  <Search size={14} className="text-[#797b7b]" />
                  <p className="text-[10px] font-bold uppercase tracking-widest text-[#797b7b]">Search Preview</p>
                </div>
                <div className="border border-[rgba(177,178,178,0.2)] rounded-lg p-4 bg-[#fbf9f8]">
                  <p className="text-xs text-[#27ae60] mb-0.5 truncate">
                    thecurator.com/post/{slug || 'your-article-slug'}
                  </p>
                  <p className="text-base font-semibold text-[#1a0dab] mb-1 line-clamp-1">
                    {metaTitle || title || 'Article Title'}
                  </p>
                  <p className="text-sm text-[#545454] line-clamp-2 leading-relaxed">
                    {metaDescription || excerpt || 'Article description will appear here…'}
                  </p>
                </div>
              </div>

              <div className="space-y-5">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-[#797b7b] mb-1.5">
                    SEO Title
                    <span className="ml-2 font-normal normal-case tracking-normal text-[#b1b2b2]">
                      ({(metaTitle || title).length}/60 chars)
                    </span>
                  </label>
                  <input
                    type="text"
                    value={metaTitle}
                    onChange={(e) => setMetaTitle(e.target.value)}
                    placeholder={title || 'SEO-optimized title…'}
                    maxLength={60}
                    className="w-full px-3 py-2.5 text-sm bg-[#fbf9f8] border border-[rgba(177,178,178,0.3)] rounded-lg text-[#303333] placeholder:text-[#b1b2b2] outline-none focus:border-[#af5cfe] transition-all duration-200"
                  />
                  <div className="h-1 mt-1.5 rounded-full bg-[#eeeeed] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-200 ${
                        (metaTitle || title).length > 55 ? 'bg-[#e67e22]' : 'bg-[#27ae60]'
                      }`}
                      style={{ width: `${Math.min(100, ((metaTitle || title).length / 60) * 100)}%` }}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-[#797b7b] mb-1.5">
                    Meta Description
                    <span className="ml-2 font-normal normal-case tracking-normal text-[#b1b2b2]">
                      ({(metaDescription || excerpt).length}/160 chars)
                    </span>
                  </label>
                  <textarea
                    value={metaDescription}
                    onChange={(e) => setMetaDescription(e.target.value)}
                    placeholder={excerpt || 'Write a compelling meta description…'}
                    maxLength={160}
                    rows={3}
                    className="w-full px-3 py-2.5 text-sm bg-[#fbf9f8] border border-[rgba(177,178,178,0.3)] rounded-lg text-[#303333] placeholder:text-[#b1b2b2] outline-none focus:border-[#af5cfe] resize-none transition-all duration-200"
                  />
                  <div className="h-1 mt-1.5 rounded-full bg-[#eeeeed] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-200 ${
                        (metaDescription || excerpt).length > 150 ? 'bg-[#e67e22]' : 'bg-[#27ae60]'
                      }`}
                      style={{ width: `${Math.min(100, ((metaDescription || excerpt).length / 160) * 100)}%` }}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-[#797b7b] mb-1.5">
                    URL Slug
                  </label>
                  <div className="flex items-center gap-2 px-3 py-2.5 bg-[#fbf9f8] border border-[rgba(177,178,178,0.3)] rounded-lg focus-within:border-[#af5cfe] transition-all duration-200">
                    <span className="text-xs text-[#797b7b] shrink-0">/post/</span>
                    <input
                      value={slug}
                      onChange={(e) => setSlug(e.target.value)}
                      placeholder="article-url-slug"
                      className="flex-1 text-sm text-[#303333] bg-transparent outline-none placeholder:text-[#b1b2b2]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-[#797b7b] mb-1.5">
                    Canonical URL
                    <span className="ml-2 font-normal normal-case tracking-normal text-[#b1b2b2]">(optional)</span>
                  </label>
                  <div className="relative">
                    <Globe size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#797b7b]" />
                    <input
                      type="url"
                      value={canonicalUrl}
                      onChange={(e) => setCanonicalUrl(e.target.value)}
                      placeholder="https://original-source.com/article"
                      className="w-full pl-9 pr-3 py-2.5 text-sm bg-[#fbf9f8] border border-[rgba(177,178,178,0.3)] rounded-lg text-[#303333] placeholder:text-[#b1b2b2] outline-none focus:border-[#af5cfe] transition-all duration-200"
                    />
                  </div>
                </div>

                {/* SEO score indicator */}
                <div className="p-4 rounded-xl bg-[#fbf9f8] border border-[rgba(177,178,178,0.15)]">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-[#797b7b] mb-3">SEO Checklist</p>
                  <div className="space-y-2">
                    {[
                      { label: 'Title is set', pass: !!title },
                      { label: 'Meta title is within 60 chars', pass: (metaTitle || title).length <= 60 && !!(metaTitle || title) },
                      { label: 'Meta description is set', pass: !!(metaDescription || excerpt) },
                      { label: 'URL slug is set', pass: !!slug },
                      { label: 'Featured image is set', pass: !!featuredImage },
                      { label: 'Categories assigned', pass: selectedCategories.length > 0 },
                    ].map(({ label, pass }) => (
                      <div key={label} className="flex items-center gap-2">
                        <div className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 ${pass ? 'bg-[#27ae60]/15' : 'bg-[#eeeeed]'}`}>
                          <div className={`w-1.5 h-1.5 rounded-full ${pass ? 'bg-[#27ae60]' : 'bg-[#b1b2b2]'}`} />
                        </div>
                        <span className={`text-xs ${pass ? 'text-[#303333]' : 'text-[#797b7b]'}`}>{label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* POST SETTINGS TAB content is in right panel — handled below */}
          {activeTab === 'post' && (
            <div className="pb-20 p-6 md:p-10 max-w-3xl mx-auto md:hidden">
              <PostSettingsPanel
                status={status} setStatus={setStatus}
                visibility={visibility} setVisibility={setVisibility}
                slug={slug} setSlug={setSlug}
                featuredImage={featuredImage} setFeaturedImage={setFeaturedImage}
                excerpt={excerpt} setExcerpt={setExcerpt}
                categories={categories}
                selectedCategories={selectedCategories}
                toggleCategory={toggleCategory}
                tags={tags} setTags={setTags}
                tagInput={tagInput} setTagInput={setTagInput}
                addTag={addTag}
                post={post}
                handleDelete={handleDelete}
              />
            </div>
          )}
        </div>

        {/* Right panel: POST settings — desktop only */}
        {activeTab === 'post' && (
          <aside
            className="hidden md:block w-72 shrink-0 border-l border-[rgba(177,178,178,0.15)] bg-white overflow-y-auto"
            style={{ boxShadow: '-2px 0 12px rgba(18,18,18,0.04)' }}
          >
            <div className="p-5 space-y-5">
              <div className="flex items-center gap-2">
                <ExternalLink size={14} className="text-[#af5cfe]" />
                <p className="text-xs font-bold uppercase tracking-widest text-[#121212]">Post Settings</p>
              </div>
              <PostSettingsPanel
                status={status} setStatus={setStatus}
                visibility={visibility} setVisibility={setVisibility}
                slug={slug} setSlug={setSlug}
                featuredImage={featuredImage} setFeaturedImage={setFeaturedImage}
                excerpt={excerpt} setExcerpt={setExcerpt}
                categories={categories}
                selectedCategories={selectedCategories}
                toggleCategory={toggleCategory}
                tags={tags} setTags={setTags}
                tagInput={tagInput} setTagInput={setTagInput}
                addTag={addTag}
                post={post}
                handleDelete={handleDelete}
              />
            </div>
          </aside>
        )}
      </div>

      {/* Bottom nav tabs */}
      <div
        className="fixed bottom-0 left-0 right-0 z-20 flex items-center justify-around bg-white border-t border-[rgba(177,178,178,0.15)] px-4 py-2"
        style={{ boxShadow: '0 -2px 12px rgba(18,18,18,0.06)' }}
      >
        {(
          [
            { key: 'write', label: 'WRITE', Icon: PenLine },
            { key: 'media', label: 'MEDIA', Icon: ImagePlus },
            { key: 'config', label: 'SEO', Icon: Settings2 },
            { key: 'post', label: 'POST', Icon: Send },
          ] as const
        ).map(({ key, label, Icon }) => (
          <button
            key={key}
            onClick={() => setActiveTab(key)}
            className={`flex flex-col items-center gap-0.5 px-5 py-1.5 text-[10px] font-bold uppercase tracking-widest transition-all duration-200 rounded-lg ${
              activeTab === key
                ? 'text-[#121212]'
                : 'text-[#797b7b] hover:text-[#5d5f60]'
            }`}
          >
            <Icon
              size={17}
              className={activeTab === key ? 'text-[#af5cfe]' : ''}
            />
            {label}
          </button>
        ))}
      </div>
    </div>
  )
}

// Extracted post settings panel — reused for both mobile (inline) and desktop (sidebar)
function PostSettingsPanel({
  status, setStatus,
  visibility, setVisibility,
  slug, setSlug,
  featuredImage, setFeaturedImage,
  excerpt, setExcerpt,
  categories, selectedCategories, toggleCategory,
  tags, setTags, tagInput, setTagInput, addTag,
  post, handleDelete,
}: {
  status: string
  setStatus: (v: 'draft' | 'published' | 'archived') => void
  visibility: string
  setVisibility: (v: 'public' | 'private') => void
  slug: string
  setSlug: (v: string) => void
  featuredImage: string
  setFeaturedImage: (v: string) => void
  excerpt: string
  setExcerpt: (v: string) => void
  categories: Category[]
  selectedCategories: string[]
  toggleCategory: (id: string) => void
  tags: string[]
  setTags: (v: string[]) => void
  tagInput: string
  setTagInput: (v: string) => void
  addTag: (e: React.KeyboardEvent) => void
  post?: PostWithRelations
  handleDelete: () => void
}) {
  return (
    <div className="space-y-5">
      {/* Status */}
      <div>
        <label className="block text-[10px] font-bold uppercase tracking-widest text-[#797b7b] mb-1.5">Status</label>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as 'draft' | 'published' | 'archived')}
          className="w-full px-3 py-2.5 text-sm bg-[#eeeeed] text-[#303333] rounded-lg outline-none focus:bg-white focus:ring-1 focus:ring-[#af5cfe] transition-all duration-200"
        >
          <option value="draft">Draft</option>
          <option value="published">Published</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      {/* Visibility */}
      <div>
        <label className="block text-[10px] font-bold uppercase tracking-widest text-[#797b7b] mb-1.5">Visibility</label>
        <select
          value={visibility}
          onChange={(e) => setVisibility(e.target.value as 'public' | 'private')}
          className="w-full px-3 py-2.5 text-sm bg-[#eeeeed] text-[#303333] rounded-lg outline-none focus:bg-white focus:ring-1 focus:ring-[#af5cfe] transition-all duration-200"
        >
          <option value="public">Public</option>
          <option value="private">Private</option>
        </select>
      </div>

      {/* URL Slug */}
      <div>
        <label className="block text-[10px] font-bold uppercase tracking-widest text-[#797b7b] mb-1.5">URL Slug</label>
        <input
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
          placeholder="post-url-slug"
          className="w-full px-3 py-2.5 text-sm bg-[#eeeeed] text-[#303333] rounded-lg outline-none focus:bg-white focus:ring-1 focus:ring-[#af5cfe] transition-all duration-200 placeholder:text-[#b1b2b2]"
        />
      </div>

      {/* Featured Image URL */}
      <div>
        <label className="block text-[10px] font-bold uppercase tracking-widest text-[#797b7b] mb-1.5">Featured Image URL</label>
        <input
          value={featuredImage}
          onChange={(e) => setFeaturedImage(e.target.value)}
          placeholder="https://…"
          className="w-full px-3 py-2.5 text-sm bg-[#eeeeed] text-[#303333] rounded-lg outline-none focus:bg-white focus:ring-1 focus:ring-[#af5cfe] transition-all duration-200 placeholder:text-[#b1b2b2]"
        />
      </div>

      {/* Categories */}
      <div>
        <label className="block text-[10px] font-bold uppercase tracking-widest text-[#797b7b] mb-2">Categories</label>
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
        <label className="block text-[10px] font-bold uppercase tracking-widest text-[#797b7b] mb-2">Tags</label>
        <div className="flex flex-wrap gap-1.5 mb-2">
          {tags.map((tag) => (
            <span key={tag} className="flex items-center gap-1 px-2.5 py-0.5 text-xs bg-[#eeeeed] text-[#5d5f60] rounded-full">
              {tag}
              <button
                onClick={() => setTags(tags.filter((t) => t !== tag))}
                className="hover:text-[#9f403d] transition-all duration-200 leading-none"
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
          className="w-full px-3 py-2 text-xs bg-[#eeeeed] text-[#303333] rounded-lg outline-none focus:bg-white focus:ring-1 focus:ring-[#af5cfe] transition-all duration-200 placeholder:text-[#797b7b]"
        />
      </div>

      {/* Excerpt */}
      <div>
        <label className="block text-[10px] font-bold uppercase tracking-widest text-[#797b7b] mb-1.5">Excerpt</label>
        <textarea
          value={excerpt}
          onChange={(e) => setExcerpt(e.target.value)}
          placeholder="Brief summary…"
          rows={3}
          className="w-full px-3 py-2.5 text-sm bg-[#eeeeed] text-[#303333] rounded-lg outline-none focus:bg-white focus:ring-1 focus:ring-[#af5cfe] resize-none transition-all duration-200 placeholder:text-[#b1b2b2]"
        />
      </div>

      {/* Delete */}
      {post?.id && (
        <div className="pt-3 border-t border-[rgba(177,178,178,0.15)]">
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
  )
}
