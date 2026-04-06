'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { PenLine } from 'lucide-react'

export default function LoginPage() {
  const router = useRouter()
  const supabase = createClient()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const { error } = await supabase.auth.signInWithPassword({ email, password })

    if (error) {
      setError(error.message)
      setLoading(false)
    } else {
      router.push('/admin/dashboard')
      router.refresh()
    }
  }

  return (
    <div className="min-h-screen bg-[#fbf9f8] flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="flex items-center justify-center gap-2 mb-10">
          <PenLine size={20} className="text-[#5f5e5e]" />
          <span className="font-serif text-2xl text-[#303333]">The Curator</span>
        </div>

        {/* Card */}
        <div className="bg-white rounded-lg shadow-ambient p-8">
          <h1 className="text-base font-medium text-[#303333] mb-1">Admin Sign In</h1>
          <p className="text-xs text-[#797b7b] mb-6">Access the editorial suite</p>

          <form onSubmit={handleLogin} className="space-y-4">
            <Input
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@thecurator.com"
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
            {error && (
              <p className="text-xs text-[#9f403d] bg-[#fff7f6] px-3 py-2 rounded">{error}</p>
            )}
            <Button type="submit" loading={loading} className="w-full">
              Sign In
            </Button>
          </form>
        </div>

        <p className="text-center text-xs text-[#b1b2b2] mt-6">
          <a href="/" className="hover:text-[#5f5e5e] transition-editorial">← Back to journal</a>
        </p>
      </div>
    </div>
  )
}
