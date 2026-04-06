'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import Image from 'next/image'
import Link from 'next/link'
import type { Profile } from '@/types'

type ActiveTab = 'contributions' | 'preferences' | 'security'

interface RecentPost {
  id: string
  title: string
  status: string
  published_at: string | null
  updated_at: string
}

export default function ProfilePage() {
  const router = useRouter()
  const supabase = createClient()

  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<ActiveTab>('contributions')
  const [saving, setSaving] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState(false)

  // Editable fields
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [bio, setBio] = useState('')

  // Preferences
  const [emailDigest, setEmailDigest] = useState(true)
  const [contentAlerts, setContentAlerts] = useState(false)

  // Recent posts
  const [recentPosts, setRecentPosts] = useState<RecentPost[]>([])

  useEffect(() => {
    async function loadProfile() {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        router.push('/write')
        return
      }

      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()

      if (data) {
        setProfile(data)
        setFullName(data.full_name ?? '')
        setEmail(data.email ?? user.email ?? '')
        setBio(data.bio ?? '')
      } else {
        setEmail(user.email ?? '')
      }

      // Fetch recent posts
      const { data: posts } = await supabase
        .from('posts')
        .select('id, title, status, published_at, updated_at')
        .eq('author_id', user.id)
        .order('updated_at', { ascending: false })
        .limit(5)

      setRecentPosts(posts ?? [])
      setLoading(false)
    }

    loadProfile()
  }, [])

  async function handleSaveChanges() {
    setSaving(true)
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return

    await supabase
      .from('profiles')
      .update({ full_name: fullName, bio: bio || null })
      .eq('id', user.id)

    setSaveSuccess(true)
    setTimeout(() => setSaveSuccess(false), 2500)
    setSaving(false)
  }

  async function handleResetPassword() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user?.email) return
    await supabase.auth.resetPasswordForEmail(user.email)
    alert('Password reset email sent!')
  }

  async function handleSignOut() {
    await supabase.auth.signOut()
    router.push('/')
  }

  function formatPostDate(post: RecentPost) {
    const date = post.published_at ?? post.updated_at
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(new Date(date))
  }

  const handle = profile?.full_name
    ? '@' + profile.full_name.toLowerCase().replace(/\s+/g, '')
    : '@user'

  if (loading) {
    return (
      <div className="min-h-screen bg-[#fbf9f8] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#af5cfe] border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#fbf9f8]">
      <div className="max-w-2xl mx-auto px-6 py-12">
        {/* Profile Header */}
        <div className="flex items-start gap-5 mb-10">
          {/* Avatar */}
          <div
            className="w-20 h-20 rounded-full overflow-hidden bg-[#eeeeed] flex-shrink-0 flex items-center justify-center"
            style={{ boxShadow: '0 2px 12px rgba(18,18,18,0.10)' }}
          >
            {profile?.avatar_url ? (
              <Image
                src={profile.avatar_url}
                alt={profile.full_name ?? 'Avatar'}
                width={80}
                height={80}
                className="object-cover w-full h-full"
              />
            ) : (
              <span className="text-2xl font-bold text-[#5d5f60]">
                {(profile?.full_name ?? email).charAt(0).toUpperCase()}
              </span>
            )}
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <h1
              className="font-serif text-3xl font-bold text-[#121212] mb-0.5"
              style={{ letterSpacing: '-0.02em' }}
            >
              {profile?.full_name ?? 'Anonymous'}
            </h1>
            <p className="text-sm text-[#797b7b] mb-1">{handle}</p>
            {profile?.bio && (
              <p className="text-sm text-[#5d5f60] leading-relaxed mt-2">{profile.bio}</p>
            )}
          </div>
        </div>

        {/* Navigation tabs */}
        <div className="flex items-center gap-0 border-b border-[rgba(177,178,178,0.2)] mb-8">
          {(
            [
              { key: 'contributions', label: 'Contributions' },
              { key: 'preferences', label: 'Preferences' },
              { key: 'security', label: 'Security' },
            ] as const
          ).map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={`px-5 py-3 text-sm font-medium transition-all duration-200 ${
                activeTab === key
                  ? 'text-[#121212] border-b-2 border-[#121212] -mb-px'
                  : 'text-[#797b7b] hover:text-[#5d5f60]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="space-y-5">
          {/* Account Information Card — always visible */}
          <div
            className="bg-white rounded-xl border border-[rgba(177,178,178,0.2)] p-6"
            style={{ boxShadow: '0 1px 8px rgba(18,18,18,0.05)' }}
          >
            <h2 className="text-sm font-bold uppercase tracking-widest text-[#121212] mb-5">
              Account Information
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-widest text-[#797b7b] mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full px-3 py-2.5 text-sm bg-[#fbf9f8] border border-[rgba(177,178,178,0.3)] rounded-lg text-[#303333] placeholder:text-[#b1b2b2] outline-none focus:border-[#af5cfe] transition-all duration-200"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-widest text-[#797b7b] mb-1.5">
                  Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  className="w-full px-3 py-2.5 text-sm bg-[#fbf9f8] border border-[rgba(177,178,178,0.3)] rounded-lg text-[#303333] placeholder:text-[#b1b2b2] outline-none focus:border-[#af5cfe] transition-all duration-200"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-widest text-[#797b7b] mb-1.5">
                  Biography
                </label>
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Tell your story..."
                  rows={3}
                  className="w-full px-3 py-2.5 text-sm bg-[#fbf9f8] border border-[rgba(177,178,178,0.3)] rounded-lg text-[#303333] placeholder:text-[#b1b2b2] outline-none focus:border-[#af5cfe] resize-none transition-all duration-200"
                />
              </div>

              <button
                onClick={handleSaveChanges}
                disabled={saving}
                className="flex items-center gap-2 px-5 py-2.5 bg-[#af5cfe] text-white text-sm font-medium rounded-xl hover:bg-[#842cd3] disabled:opacity-50 transition-all duration-200"
              >
                {saving ? 'Saving...' : saveSuccess ? 'Saved!' : 'Save Changes'}
              </button>
            </div>
          </div>

          {/* Preferences tab content */}
          {activeTab === 'preferences' && (
            <div
              className="bg-white rounded-xl border border-[rgba(177,178,178,0.2)] p-6"
              style={{ boxShadow: '0 1px 8px rgba(18,18,18,0.05)' }}
            >
              <h2 className="text-sm font-bold uppercase tracking-widest text-[#121212] mb-5">
                Preferences
              </h2>

              <div className="space-y-5">
                {/* Email Digest toggle */}
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-[#303333]">Email Digest</p>
                    <p className="text-xs text-[#797b7b] mt-0.5">
                      Weekly analytics and reader insights
                    </p>
                  </div>
                  <button
                    onClick={() => setEmailDigest(!emailDigest)}
                    className={`w-11 h-6 rounded-full transition-all duration-200 relative ${
                      emailDigest ? 'bg-[#af5cfe]' : 'bg-[#d7d4d3]'
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-all duration-200 ${
                        emailDigest ? 'left-5.5' : 'left-0.5'
                      }`}
                      style={{ left: emailDigest ? '22px' : '2px' }}
                    />
                  </button>
                </div>

                <div className="border-t border-[rgba(177,178,178,0.15)]" />

                {/* Content Alerts toggle */}
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-[#303333]">Content Alerts</p>
                    <p className="text-xs text-[#797b7b] mt-0.5">
                      Notifications for draft reminders
                    </p>
                  </div>
                  <button
                    onClick={() => setContentAlerts(!contentAlerts)}
                    className={`w-11 h-6 rounded-full transition-all duration-200 relative ${
                      contentAlerts ? 'bg-[#af5cfe]' : 'bg-[#d7d4d3]'
                    }`}
                  >
                    <span
                      className="absolute top-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-all duration-200"
                      style={{ left: contentAlerts ? '22px' : '2px' }}
                    />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Contributions tab content */}
          {activeTab === 'contributions' && (
            <div
              className="bg-white rounded-xl border border-[rgba(177,178,178,0.2)] p-6"
              style={{ boxShadow: '0 1px 8px rgba(18,18,18,0.05)' }}
            >
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-sm font-bold uppercase tracking-widest text-[#121212]">
                  Recent Contributions
                </h2>
                <Link
                  href="/archive"
                  className="text-xs text-[#af5cfe] hover:text-[#842cd3] font-medium transition-all duration-200"
                >
                  View All
                </Link>
              </div>

              {recentPosts.length === 0 ? (
                <p className="text-sm text-[#797b7b] text-center py-6">
                  No posts yet. Start writing!
                </p>
              ) : (
                <div className="space-y-0">
                  {recentPosts.map((rpost) => (
                    <div
                      key={rpost.id}
                      className="flex items-center gap-3 py-3.5 border-b border-[rgba(177,178,178,0.12)] last:border-b-0"
                    >
                      <span
                        className={`px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wider rounded-full shrink-0 ${
                          rpost.status === 'published'
                            ? 'bg-[#303333] text-[#faf7f6]'
                            : 'bg-[#e5e2e1] text-[#525151]'
                        }`}
                      >
                        {rpost.status}
                      </span>
                      <p className="text-sm text-[#303333] flex-1 min-w-0 line-clamp-1 font-medium">
                        {rpost.title || 'Untitled'}
                      </p>
                      <span className="text-xs text-[#797b7b] shrink-0">
                        {formatPostDate(rpost)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Security tab content */}
          {activeTab === 'security' && (
            <div
              className="bg-white rounded-xl border border-[rgba(177,178,178,0.2)] p-6"
              style={{ boxShadow: '0 1px 8px rgba(18,18,18,0.05)' }}
            >
              <h2 className="text-sm font-bold uppercase tracking-widest text-[#121212] mb-5">
                Security
              </h2>

              <div className="space-y-3">
                <button
                  onClick={handleResetPassword}
                  className="w-full py-3 bg-[#eeeeed] text-[#303333] text-sm font-medium rounded-xl hover:bg-[#e4e3e2] transition-all duration-200 text-left px-4"
                >
                  Reset Password
                </button>

                <button
                  onClick={handleSignOut}
                  className="w-full py-3 bg-[#fff0f0] text-[#9f403d] text-sm font-medium rounded-xl hover:bg-[#ffe4e4] border border-[#f5c6c6] transition-all duration-200 text-left px-4"
                >
                  Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
