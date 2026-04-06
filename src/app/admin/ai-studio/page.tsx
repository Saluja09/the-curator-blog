'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Sparkles, Zap, FileText } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import slugify from 'slugify'
import { estimateReadingTime } from '@/lib/utils'
import type { Metadata } from 'next'

type Tone = 'minimalist' | 'brutalist' | 'academic' | 'narrative'
type Length = 'short' | 'medium' | 'long'

const tones: { id: Tone; label: string; desc: string }[] = [
  { id: 'minimalist', label: 'Minimalist', desc: 'Spare & precise' },
  { id: 'brutalist', label: 'Brutalist', desc: 'Raw & direct' },
  { id: 'academic', label: 'Academic', desc: 'Rigorous & thorough' },
  { id: 'narrative', label: 'Narrative', desc: 'Story-driven' },
]

const lengths: { id: Length; label: string; words: string }[] = [
  { id: 'short', label: 'Short', words: '~500 words' },
  { id: 'medium', label: 'Medium', words: '~1200 words' },
  { id: 'long', label: 'Long', words: '2500+ words' },
]

export default function AIStudioPage() {
  const router = useRouter()
  const supabase = createClient()

  const [prompt, setPrompt] = useState('')
  const [tone, setTone] = useState<Tone>('minimalist')
  const [length, setLength] = useState<Length>('medium')
  const [factCheck, setFactCheck] = useState(false)
  const [loading, setLoading] = useState(false)
  const [preview, setPreview] = useState<{ title: string; content: string } | null>(null)
  const [saving, setSaving] = useState(false)

  async function handleGenerate() {
    if (!prompt.trim()) return
    setLoading(true)
    setPreview(null)
    try {
      const res = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, tone, length, factCheck }),
      })
      const data = await res.json()
      if (data.title && data.content) {
        setPreview({ title: data.title, content: data.content })
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  async function handleSaveAsDraft() {
    if (!preview) return
    setSaving(true)
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const slug = slugify(preview.title, { lower: true, strict: true })
      const { data, error } = await supabase
        .from('posts')
        .insert({
          title: preview.title,
          slug,
          content: preview.content,
          status: 'draft',
          visibility: 'public',
          reading_time: estimateReadingTime(preview.content),
          author_id: user.id,
        })
        .select('id')
        .single()

      if (error) throw error
      router.push(`/admin/posts/${data.id}/edit`)
    } catch (err) {
      console.error(err)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="p-8 max-w-4xl">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-1">
          <Sparkles size={16} className="text-[#842cd3]" />
          <h1 className="font-serif text-2xl text-[#0e0e0e]" style={{ letterSpacing: '-0.01em' }}>
            AI Content Studio
          </h1>
        </div>
        <p className="text-sm text-[#797b7b]">
          Craft editorial pieces using advanced language modeling tuned for high-end digital monographs.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Config */}
        <div className="space-y-6">
          {/* Tone */}
          <div>
            <label className="text-xs font-medium text-[#5d5f60] uppercase tracking-wider block mb-3">
              Editorial Tone
            </label>
            <div className="grid grid-cols-2 gap-2">
              {tones.map(({ id, label, desc }) => (
                <button
                  key={id}
                  onClick={() => setTone(id)}
                  className={`p-3 rounded-lg text-left transition-editorial ${
                    tone === id
                      ? 'bg-[#303333] text-[#faf7f6]'
                      : 'bg-[#eeeeed] text-[#303333] hover:bg-[#e8e8e8]'
                  }`}
                >
                  <p className="text-sm font-medium">{label}</p>
                  <p className={`text-xs mt-0.5 ${tone === id ? 'text-[#b1b2b2]' : 'text-[#797b7b]'}`}>{desc}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Length */}
          <div>
            <label className="text-xs font-medium text-[#5d5f60] uppercase tracking-wider block mb-3">
              Article Length
            </label>
            <div className="flex gap-2">
              {lengths.map(({ id, label, words }) => (
                <button
                  key={id}
                  onClick={() => setLength(id)}
                  className={`flex-1 p-3 rounded-lg text-center transition-editorial ${
                    length === id
                      ? 'bg-[#303333] text-[#faf7f6]'
                      : 'bg-[#eeeeed] text-[#303333] hover:bg-[#e8e8e8]'
                  }`}
                >
                  <p className="text-sm font-medium">{label}</p>
                  <p className={`text-xs mt-0.5 ${length === id ? 'text-[#b1b2b2]' : 'text-[#797b7b]'}`}>{words}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Prompt */}
          <Textarea
            label="Creative Prompt"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="e.g. The silent architecture of digital spaces and how minimalism shapes our interaction with technology…"
            rows={5}
          />

          {/* Fact check toggle */}
          <div className="flex items-center justify-between py-2">
            <div>
              <p className="text-sm text-[#303333]">Fact Check Mode</p>
              <p className="text-xs text-[#797b7b]">Flag claims that need verification</p>
            </div>
            <button
              onClick={() => setFactCheck(!factCheck)}
              className={`relative w-10 h-5 rounded-full transition-editorial ${
                factCheck ? 'bg-[#303333]' : 'bg-[#b1b2b2]'
              }`}
            >
              <span
                className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-all duration-200 ${
                  factCheck ? 'left-5' : 'left-0.5'
                }`}
              />
            </button>
          </div>

          <Button
            onClick={handleGenerate}
            loading={loading}
            className="w-full"
            size="lg"
          >
            <Zap size={15} />
            Generate Draft
          </Button>
        </div>

        {/* Right: Preview */}
        <div className="bg-white rounded-lg shadow-ambient overflow-hidden">
          <div className="px-5 py-4 border-b border-[#b1b2b2]/15">
            <p className="text-xs uppercase tracking-widest text-[#797b7b]">Preview</p>
          </div>
          <div className="p-5 min-h-64">
            {loading ? (
              <div className="flex flex-col items-center justify-center h-48 gap-3">
                <span className="w-6 h-6 border-2 border-[#842cd3] border-t-transparent rounded-full animate-spin" />
                <p className="text-sm text-[#797b7b]">Generating your piece…</p>
              </div>
            ) : preview ? (
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs text-[#797b7b]">Tone Match 98%</span>
                  <Button variant="secondary" size="sm" onClick={handleSaveAsDraft} loading={saving}>
                    <FileText size={12} />
                    Save as Draft
                  </Button>
                </div>
                <h2 className="font-serif text-xl text-[#0e0e0e] mb-3" style={{ letterSpacing: '-0.01em' }}>
                  {preview.title}
                </h2>
                <div
                  className="prose-editorial text-sm line-clamp-[12]"
                  dangerouslySetInnerHTML={{ __html: preview.content }}
                />
                <p className="text-xs text-[#797b7b] mt-3">Save as draft to continue editing in the full editor →</p>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-48 text-center">
                <Sparkles size={24} className="text-[#d7d4d3] mb-3" />
                <p className="text-sm text-[#797b7b]">Your generated article will appear here</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
