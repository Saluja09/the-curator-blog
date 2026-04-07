'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import {
  User,
  Bell,
  Shield,
  Palette,
  Globe,
  Save,
  Eye,
  EyeOff,
  Check,
} from 'lucide-react'

type SettingsTab = 'profile' | 'notifications' | 'security' | 'appearance' | 'publication'

export default function SettingsPage() {
  const supabase = createClient()
  const [activeTab, setActiveTab] = useState<SettingsTab>('profile')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  // Profile
  const [fullName, setFullName] = useState('')
  const [bio, setBio] = useState('')
  const [avatarUrl, setAvatarUrl] = useState('')
  const [email, setEmail] = useState('')

  // Notifications
  const [emailDigest, setEmailDigest] = useState(true)
  const [newComment, setNewComment] = useState(true)
  const [newSubscriber, setNewSubscriber] = useState(false)
  const [publishAlert, setPublishAlert] = useState(true)

  // Security
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showCurrentPw, setShowCurrentPw] = useState(false)
  const [showNewPw, setShowNewPw] = useState(false)
  const [pwError, setPwError] = useState('')

  // Appearance
  const [accentColor, setAccentColor] = useState('#af5cfe')
  const [fontSize, setFontSize] = useState('medium')
  const [compactMode, setCompactMode] = useState(false)

  // Publication
  const [siteName, setSiteName] = useState('The Curator')
  const [siteDescription, setSiteDescription] = useState('')
  const [allowComments, setAllowComments] = useState(true)
  const [requireApproval, setRequireApproval] = useState(true)

  useEffect(() => {
    async function loadProfile() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      setEmail(user.email ?? '')
      const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single()
      if (data) {
        setFullName(data.full_name ?? '')
        setBio(data.bio ?? '')
        setAvatarUrl(data.avatar_url ?? '')
      }
    }
    loadProfile()
  }, [supabase])

  async function handleSaveProfile() {
    setSaving(true)
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      await supabase.from('profiles').update({
        full_name: fullName,
        bio,
        avatar_url: avatarUrl || null,
      }).eq('id', user.id)
      showSaved()
    } finally {
      setSaving(false)
    }
  }

  async function handleChangePassword() {
    setPwError('')
    if (newPassword !== confirmPassword) {
      setPwError('Passwords do not match')
      return
    }
    if (newPassword.length < 8) {
      setPwError('Password must be at least 8 characters')
      return
    }
    setSaving(true)
    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword })
      if (error) {
        setPwError(error.message)
      } else {
        setCurrentPassword('')
        setNewPassword('')
        setConfirmPassword('')
        showSaved()
      }
    } finally {
      setSaving(false)
    }
  }

  function showSaved() {
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  const tabs: { key: SettingsTab; label: string; icon: React.ReactNode }[] = [
    { key: 'profile', label: 'Profile', icon: <User size={15} /> },
    { key: 'notifications', label: 'Notifications', icon: <Bell size={15} /> },
    { key: 'security', label: 'Security', icon: <Shield size={15} /> },
    { key: 'appearance', label: 'Appearance', icon: <Palette size={15} /> },
    { key: 'publication', label: 'Publication', icon: <Globe size={15} /> },
  ]

  return (
    <div className="min-h-full bg-[#fbf9f8] p-6 md:p-8">
      {/* Header */}
      <div className="mb-8">
        <h1
          className="font-serif text-4xl font-bold text-[#121212] mb-2"
          style={{ letterSpacing: '-0.02em' }}
        >
          Settings
        </h1>
        <p className="text-[#5d5f60] text-sm">
          Manage your account, preferences, and publication settings.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[220px_1fr] gap-6">
        {/* Sidebar tabs */}
        <nav className="space-y-0.5">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-left transition-all duration-200 ${
                activeTab === tab.key
                  ? 'bg-[#121212] text-white'
                  : 'text-[#5d5f60] hover:bg-[#eeeeed] hover:text-[#303333]'
              }`}
            >
              <span className={activeTab === tab.key ? 'text-[#af5cfe]' : ''}>{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </nav>

        {/* Content panel */}
        <div
          className="bg-white rounded-2xl border border-[rgba(177,178,178,0.2)] p-6 md:p-8"
          style={{ boxShadow: '0 1px 8px rgba(18,18,18,0.05)' }}
        >
          {/* ── PROFILE ── */}
          {activeTab === 'profile' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-base font-bold text-[#121212] mb-1">Profile Information</h2>
                <p className="text-xs text-[#797b7b]">Update your public profile details.</p>
              </div>

              {/* Avatar */}
              <div className="flex items-center gap-5">
                <div className="w-16 h-16 rounded-full bg-[#af5cfe]/20 flex items-center justify-center text-xl font-bold text-[#842cd3] overflow-hidden shrink-0">
                  {avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={avatarUrl} alt="" className="w-full h-full object-cover" />
                  ) : (
                    fullName.charAt(0) || 'A'
                  )}
                </div>
                <div className="flex-1">
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-[#797b7b] mb-1.5">
                    Avatar URL
                  </label>
                  <input
                    type="url"
                    value={avatarUrl}
                    onChange={(e) => setAvatarUrl(e.target.value)}
                    placeholder="https://example.com/avatar.jpg"
                    className="w-full px-3 py-2.5 text-sm bg-[#fbf9f8] border border-[rgba(177,178,178,0.3)] rounded-lg text-[#303333] placeholder:text-[#b1b2b2] outline-none focus:border-[#af5cfe] transition-all duration-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-[#797b7b] mb-1.5">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Your display name"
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
                    disabled
                    className="w-full px-3 py-2.5 text-sm bg-[#eeeeed] border border-[rgba(177,178,178,0.2)] rounded-lg text-[#797b7b] cursor-not-allowed"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-widest text-[#797b7b] mb-1.5">
                  Bio
                </label>
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="A short bio about you…"
                  rows={3}
                  className="w-full px-3 py-2.5 text-sm bg-[#fbf9f8] border border-[rgba(177,178,178,0.3)] rounded-lg text-[#303333] placeholder:text-[#b1b2b2] outline-none focus:border-[#af5cfe] resize-none transition-all duration-200"
                />
              </div>

              <SaveButton onClick={handleSaveProfile} saving={saving} saved={saved} />
            </div>
          )}

          {/* ── NOTIFICATIONS ── */}
          {activeTab === 'notifications' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-base font-bold text-[#121212] mb-1">Notification Preferences</h2>
                <p className="text-xs text-[#797b7b]">Choose when and how you get notified.</p>
              </div>

              <div className="space-y-4">
                <Toggle
                  label="Weekly Email Digest"
                  description="A curated roundup of activity every Monday morning."
                  value={emailDigest}
                  onChange={setEmailDigest}
                />
                <Toggle
                  label="New Comment Alerts"
                  description="Get notified when a reader comments on your articles."
                  value={newComment}
                  onChange={setNewComment}
                />
                <Toggle
                  label="New Subscriber"
                  description="Notification when someone subscribes to your newsletter."
                  value={newSubscriber}
                  onChange={setNewSubscriber}
                />
                <Toggle
                  label="Publish Confirmations"
                  description="Confirmation email when an article goes live."
                  value={publishAlert}
                  onChange={setPublishAlert}
                />
              </div>

              <SaveButton onClick={() => showSaved()} saving={saving} saved={saved} />
            </div>
          )}

          {/* ── SECURITY ── */}
          {activeTab === 'security' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-base font-bold text-[#121212] mb-1">Security</h2>
                <p className="text-xs text-[#797b7b]">Manage your password and account security.</p>
              </div>

              <div className="p-4 rounded-xl bg-[#fbf9f8] border border-[rgba(177,178,178,0.2)]">
                <p className="text-xs font-bold uppercase tracking-widest text-[#797b7b] mb-4">Change Password</p>
                <div className="space-y-3">
                  <PasswordInput
                    label="Current Password"
                    value={currentPassword}
                    onChange={setCurrentPassword}
                    show={showCurrentPw}
                    onToggle={() => setShowCurrentPw(!showCurrentPw)}
                  />
                  <PasswordInput
                    label="New Password"
                    value={newPassword}
                    onChange={setNewPassword}
                    show={showNewPw}
                    onToggle={() => setShowNewPw(!showNewPw)}
                  />
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-widest text-[#797b7b] mb-1.5">
                      Confirm New Password
                    </label>
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full px-3 py-2.5 text-sm bg-white border border-[rgba(177,178,178,0.3)] rounded-lg text-[#303333] outline-none focus:border-[#af5cfe] transition-all duration-200"
                    />
                  </div>
                  {pwError && (
                    <p className="text-xs text-[#9f403d] font-medium">{pwError}</p>
                  )}
                  <button
                    onClick={handleChangePassword}
                    disabled={saving || !newPassword || !confirmPassword}
                    className="px-5 py-2.5 bg-[#121212] text-white text-sm font-medium rounded-xl hover:bg-[#303333] disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-200"
                  >
                    {saving ? 'Updating…' : 'Update Password'}
                  </button>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#fbf9f8] border border-[rgba(177,178,178,0.2)]">
                <p className="text-xs font-bold uppercase tracking-widest text-[#797b7b] mb-3">Active Sessions</p>
                <div className="flex items-center justify-between py-2">
                  <div>
                    <p className="text-sm font-medium text-[#303333]">Current session</p>
                    <p className="text-xs text-[#797b7b]">This device · Active now</p>
                  </div>
                  <span className="flex items-center gap-1.5 text-xs text-[#27ae60] font-medium">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#27ae60]" />
                    Active
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* ── APPEARANCE ── */}
          {activeTab === 'appearance' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-base font-bold text-[#121212] mb-1">Appearance</h2>
                <p className="text-xs text-[#797b7b]">Customize the look of your admin experience.</p>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-widest text-[#797b7b] mb-3">
                  Accent Color
                </label>
                <div className="flex items-center gap-3">
                  {['#af5cfe', '#2980b9', '#27ae60', '#e67e22', '#e74c3c', '#16a085'].map((color) => (
                    <button
                      key={color}
                      onClick={() => setAccentColor(color)}
                      className="w-8 h-8 rounded-full transition-all duration-200 hover:scale-110"
                      style={{
                        backgroundColor: color,
                        boxShadow: accentColor === color ? `0 0 0 3px white, 0 0 0 5px ${color}` : 'none',
                      }}
                    />
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-widest text-[#797b7b] mb-3">
                  Editor Font Size
                </label>
                <div className="flex gap-2">
                  {(['small', 'medium', 'large'] as const).map((size) => (
                    <button
                      key={size}
                      onClick={() => setFontSize(size)}
                      className={`px-4 py-2 text-sm font-medium rounded-lg capitalize transition-all duration-200 ${
                        fontSize === size
                          ? 'bg-[#121212] text-white'
                          : 'bg-[#eeeeed] text-[#5d5f60] hover:bg-[#e4e3e2]'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              <Toggle
                label="Compact Mode"
                description="Reduce spacing in the admin interface for more density."
                value={compactMode}
                onChange={setCompactMode}
              />

              <SaveButton onClick={() => showSaved()} saving={saving} saved={saved} />
            </div>
          )}

          {/* ── PUBLICATION ── */}
          {activeTab === 'publication' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-base font-bold text-[#121212] mb-1">Publication Settings</h2>
                <p className="text-xs text-[#797b7b]">Configure your publication&apos;s identity and behavior.</p>
              </div>

              <div className="grid grid-cols-1 gap-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-[#797b7b] mb-1.5">
                    Publication Name
                  </label>
                  <input
                    type="text"
                    value={siteName}
                    onChange={(e) => setSiteName(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm bg-[#fbf9f8] border border-[rgba(177,178,178,0.3)] rounded-lg text-[#303333] outline-none focus:border-[#af5cfe] transition-all duration-200"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-[#797b7b] mb-1.5">
                    Site Description
                  </label>
                  <textarea
                    value={siteDescription}
                    onChange={(e) => setSiteDescription(e.target.value)}
                    placeholder="A short description of your publication…"
                    rows={3}
                    className="w-full px-3 py-2.5 text-sm bg-[#fbf9f8] border border-[rgba(177,178,178,0.3)] rounded-lg text-[#303333] placeholder:text-[#b1b2b2] outline-none focus:border-[#af5cfe] resize-none transition-all duration-200"
                  />
                </div>
              </div>

              <div className="space-y-4 pt-2 border-t border-[rgba(177,178,178,0.15)]">
                <p className="text-[10px] font-bold uppercase tracking-widest text-[#797b7b] pt-2">Content Moderation</p>
                <Toggle
                  label="Allow Reader Comments"
                  description="Readers can leave comments on published articles."
                  value={allowComments}
                  onChange={setAllowComments}
                />
                <Toggle
                  label="Require Comment Approval"
                  description="Comments must be approved before going public."
                  value={requireApproval}
                  onChange={setRequireApproval}
                />
              </div>

              <SaveButton onClick={() => showSaved()} saving={saving} saved={saved} />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function Toggle({
  label,
  description,
  value,
  onChange,
}: {
  label: string
  description: string
  value: boolean
  onChange: (v: boolean) => void
}) {
  return (
    <div className="flex items-start justify-between gap-4 py-3 border-b border-[rgba(177,178,178,0.12)] last:border-0">
      <div>
        <p className="text-sm font-semibold text-[#303333]">{label}</p>
        <p className="text-xs text-[#797b7b] mt-0.5">{description}</p>
      </div>
      <button
        role="switch"
        aria-checked={value}
        onClick={() => onChange(!value)}
        className={`relative shrink-0 w-11 h-6 rounded-full transition-colors duration-200 ${
          value ? 'bg-[#af5cfe]' : 'bg-[#d7d4d3]'
        }`}
      >
        <span
          className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-transform duration-200 ${
            value ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  )
}

function PasswordInput({
  label,
  value,
  onChange,
  show,
  onToggle,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  show: boolean
  onToggle: () => void
}) {
  return (
    <div>
      <label className="block text-[10px] font-bold uppercase tracking-widest text-[#797b7b] mb-1.5">
        {label}
      </label>
      <div className="relative">
        <input
          type={show ? 'text' : 'password'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full px-3 py-2.5 pr-10 text-sm bg-white border border-[rgba(177,178,178,0.3)] rounded-lg text-[#303333] outline-none focus:border-[#af5cfe] transition-all duration-200"
        />
        <button
          type="button"
          onClick={onToggle}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-[#797b7b] hover:text-[#303333] transition-all duration-200"
        >
          {show ? <EyeOff size={15} /> : <Eye size={15} />}
        </button>
      </div>
    </div>
  )
}

function SaveButton({
  onClick,
  saving,
  saved,
}: {
  onClick: () => void
  saving: boolean
  saved: boolean
}) {
  return (
    <button
      onClick={onClick}
      disabled={saving}
      className={`flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-xl transition-all duration-200 disabled:opacity-50 ${
        saved
          ? 'bg-[#27ae60] text-white'
          : 'bg-[#121212] text-white hover:bg-[#303333]'
      }`}
    >
      {saved ? (
        <>
          <Check size={15} />
          Saved!
        </>
      ) : (
        <>
          <Save size={15} />
          {saving ? 'Saving…' : 'Save Changes'}
        </>
      )}
    </button>
  )
}
