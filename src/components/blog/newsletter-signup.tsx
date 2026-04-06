'use client'

import { useState } from 'react'
import { Input } from '@/components/ui/input'
import { createClient } from '@/lib/supabase/client'

export function NewsletterSignup() {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const supabase = createClient()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setStatus('loading')
    const { error } = await supabase
      .from('newsletter_subscribers')
      .insert({ email })

    if (error && error.code !== '23505') {
      setStatus('error')
    } else {
      setStatus('success')
      setEmail('')
    }
  }

  return (
    <div className="rounded-xl px-8 py-10 text-center relative overflow-hidden"
      style={{ background: 'linear-gradient(135deg, #f5f3f3 0%, #ede8f5 100%)' }}
    >
      {/* Purple accent blob */}
      <div className="absolute top-0 right-0 w-32 h-32 rounded-full opacity-10"
        style={{ background: '#af5cfe', filter: 'blur(40px)', transform: 'translate(30%, -30%)' }}
      />
      <div className="absolute bottom-0 left-0 w-24 h-24 rounded-full opacity-10"
        style={{ background: '#842cd3', filter: 'blur(30px)', transform: 'translate(-30%, 30%)' }}
      />

      <div className="relative">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#af5cfe]/15 text-[#842cd3] text-xs font-semibold uppercase tracking-wider mb-4">
          <span className="w-1.5 h-1.5 rounded-full bg-[#af5cfe]" />
          Newsletter
        </span>
        <h3 className="font-serif text-2xl text-[#121212] mb-2" style={{ letterSpacing: '-0.01em' }}>
          Stay for the signal.
        </h3>
        <p className="text-sm text-[#5d5f60] mb-6">
          Monthly digest. No noise. Unsubscribe anytime.
        </p>

        {status === 'success' ? (
          <p className="text-sm text-[#303333] font-medium">You&apos;re in. See you next issue.</p>
        ) : (
          <form onSubmit={handleSubmit} className="flex gap-2 max-w-sm mx-auto">
            <Input
              type="email"
              placeholder="your@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="flex-1"
            />
            <button
              type="submit"
              disabled={status === 'loading'}
              className="px-5 py-2 text-sm font-medium rounded-md bg-[#af5cfe] text-black hover:bg-[#842cd3] hover:text-white transition-all duration-200 disabled:opacity-50 shrink-0"
            >
              {status === 'loading' ? '…' : 'Join'}
            </button>
          </form>
        )}
        {status === 'error' && (
          <p className="text-xs text-[#9f403d] mt-2">Something went wrong. Try again.</p>
        )}
      </div>
    </div>
  )
}
