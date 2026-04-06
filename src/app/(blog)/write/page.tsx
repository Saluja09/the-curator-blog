'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { RichEditor } from '@/components/editor/rich-editor'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { estimateReadingTime } from '@/lib/utils'
import slugify from 'slugify'
import { PenLine, Send, Sparkles, CheckCircle } from 'lucide-react'
import Link from 'next/link'

export default function WritePage() {
  const supabase = createClient()

  const [step, setStep] = useState<'auth' | 'write' | 'submitted'>('auth')
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('signup')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [authError, setAuthError] = useState('')
  const [authLoading, setAuthLoading] = useState(false)

  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [excerpt, setExcerpt] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleAuth(e: React.FormEvent) {
    e.preventDefault()
    setAuthLoading(true)
    setAuthError('')

    if (authMode === 'signup') {
      const { error } = await supabase.auth.signUp({
        email, password,
        options: { data: { full_name: name } }
      })
      if (error) { setAuthError(error.message); setAuthLoading(false); return }
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) { setAuthError(error.message); setAuthLoading(false); return }
    }

    setAuthLoading(false)
    setStep('write')
  }

  async function handleSubmit() {
    if (!title.trim() || !content.trim()) return
    setSubmitting(true)

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { setStep('auth'); return }

    const slug = slugify(title, { lower: true, strict: true }) + '-' + Date.now()

    await supabase.from('posts').insert({
      title,
      slug,
      content,
      excerpt: excerpt || null,
      status: 'draft', // goes to admin for review/publish
      visibility: 'public',
      reading_time: estimateReadingTime(content),
      author_id: user.id,
    })

    setSubmitting(false)
    setStep('submitted')
  }

  if (step === 'submitted') {
    return (
      <div className="max-w-lg mx-auto px-6 py-24 text-center">
        <div className="w-14 h-14 rounded-full bg-[#af5cfe]/15 flex items-center justify-center mx-auto mb-6">
          <CheckCircle size={24} className="text-[#842cd3]" />
        </div>
        <h1 className="font-serif text-3xl text-[#121212] mb-3" style={{ letterSpacing: '-0.02em' }}>
          Submitted!
        </h1>
        <p className="text-[#5d5f60] text-sm leading-relaxed mb-8">
          Your piece has been submitted for editorial review. We&apos;ll publish it if it meets
          our curation standards. Thank you for contributing to The Curator.
        </p>
        <div className="flex gap-3 justify-center">
          <button
            onClick={() => { setTitle(''); setContent(''); setExcerpt(''); setStep('write') }}
            className="px-5 py-2 text-sm font-medium rounded-md bg-[#af5cfe] text-black hover:bg-[#842cd3] hover:text-white transition-all duration-200"
          >
            Write another
          </button>
          <Link
            href="/"
            className="px-5 py-2 text-sm font-medium rounded-md bg-[#eeeeed] text-[#303333] hover:bg-[#e8e8e8] transition-all duration-200"
          >
            Back to journal
          </Link>
        </div>
      </div>
    )
  }

  if (step === 'auth') {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-12 h-12 rounded-xl bg-[#af5cfe] flex items-center justify-center mx-auto mb-5">
              <PenLine size={20} className="text-black" />
            </div>
            <h1 className="font-serif text-2xl text-[#121212] mb-1" style={{ letterSpacing: '-0.01em' }}>
              Write for The Curator
            </h1>
            <p className="text-sm text-[#5d5f60]">
              Share your ideas with our readers
            </p>
          </div>

          {/* Auth toggle */}
          <div className="flex rounded-lg bg-[#eeeeed] p-1 mb-6">
            {(['signup', 'login'] as const).map((mode) => (
              <button
                key={mode}
                onClick={() => setAuthMode(mode)}
                className={`flex-1 py-2 text-sm font-medium rounded-md transition-all duration-200 ${
                  authMode === mode ? 'bg-white text-[#121212] shadow-sm' : 'text-[#5d5f60]'
                }`}
              >
                {mode === 'signup' ? 'Sign up' : 'Sign in'}
              </button>
            ))}
          </div>

          <form onSubmit={handleAuth} className="space-y-4">
            {authMode === 'signup' && (
              <Input
                label="Your name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Julian Thorne"
                required
              />
            )}
            <Input
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
            <Input
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
            {authError && (
              <p className="text-xs text-[#9f403d] bg-[#fff7f6] px-3 py-2 rounded-md">{authError}</p>
            )}
            <button
              type="submit"
              disabled={authLoading}
              className="w-full py-2.5 text-sm font-medium rounded-md bg-[#af5cfe] text-black hover:bg-[#842cd3] hover:text-white transition-all duration-200 disabled:opacity-50"
            >
              {authLoading ? '…' : authMode === 'signup' ? 'Create account & write' : 'Sign in & write'}
            </button>
          </form>

          <p className="text-center text-xs text-[#797b7b] mt-6">
            <Link href="/" className="hover:text-[#5f5e5e] transition-all duration-200">← Back to journal</Link>
          </p>
        </div>
      </div>
    )
  }

  // Write step
  return (
    <div className="max-w-2xl mx-auto px-6 py-12">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-[#af5cfe] flex items-center justify-center">
            <PenLine size={13} className="text-black" />
          </div>
          <span className="font-serif text-lg text-[#121212]">New submission</span>
        </div>
        <button
          onClick={handleSubmit}
          disabled={submitting || !title.trim() || !content.trim()}
          className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-md bg-[#af5cfe] text-black hover:bg-[#842cd3] hover:text-white transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <Send size={13} />
          {submitting ? 'Submitting…' : 'Submit for review'}
        </button>
      </div>

      {/* Info banner */}
      <div className="flex items-start gap-3 px-4 py-3 rounded-lg bg-[#af5cfe]/8 border border-[#af5cfe]/20 mb-8">
        <Sparkles size={14} className="text-[#842cd3] mt-0.5 shrink-0" />
        <p className="text-xs text-[#5d5f60] leading-relaxed">
          Submissions are reviewed by our editorial team before publishing.
          We look for clear thinking, original perspective, and timeless relevance.
        </p>
      </div>

      {/* Title */}
      <div className="mb-6">
        <textarea
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Your title…"
          rows={2}
          className="w-full font-serif text-3xl text-[#121212] bg-transparent border-none outline-none resize-none placeholder:text-[#d7d4d3]"
          style={{ letterSpacing: '-0.02em', lineHeight: '1.2' }}
        />
      </div>

      {/* Excerpt */}
      <div className="mb-6">
        <Textarea
          value={excerpt}
          onChange={(e) => setExcerpt(e.target.value)}
          placeholder="Brief summary / hook (optional)…"
          rows={2}
        />
      </div>

      {/* Editor */}
      <div className="border border-[#b1b2b2]/20 rounded-xl overflow-hidden">
        <RichEditor
          content={content}
          onChange={setContent}
        />
      </div>

      <p className="text-xs text-[#797b7b] mt-4 text-center">
        {estimateReadingTime(content)} min read · {content.replace(/<[^>]+>/g, '').split(/\s+/).filter(Boolean).length} words
      </p>
    </div>
  )
}
