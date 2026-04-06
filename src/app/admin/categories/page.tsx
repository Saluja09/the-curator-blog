'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Plus, SlidersHorizontal, Search, MoreHorizontal, TrendingUp, Check, X } from 'lucide-react'
import slugify from 'slugify'
import type { Category } from '@/types'

const ICON_COLORS = [
  '#af5cfe', '#842cd3', '#e67e22', '#27ae60', '#2980b9',
  '#c0392b', '#16a085', '#8e44ad', '#d35400', '#2c3e50',
]

export default function CategoriesPage() {
  const supabase = createClient()
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [newName, setNewName] = useState('')
  const [newDesc, setNewDesc] = useState('')
  const [saving, setSaving] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editName, setEditName] = useState('')
  const [editDesc, setEditDesc] = useState('')

  useEffect(() => {
    fetchCategories()
  }, [])

  async function fetchCategories() {
    const { data } = await supabase
      .from('categories')
      .select('*')
      .order('name')
    setCategories(data ?? [])
    setLoading(false)
  }

  async function handleAdd() {
    if (!newName.trim()) return
    setSaving(true)
    const slug = slugify(newName, { lower: true, strict: true })
    const { error } = await supabase
      .from('categories')
      .insert({ name: newName.trim(), slug, description: newDesc.trim() || null })

    if (!error) {
      setNewName('')
      setNewDesc('')
      await fetchCategories()
    }
    setSaving(false)
  }

  async function handleSaveEdit(id: string) {
    const slug = slugify(editName, { lower: true, strict: true })
    await supabase
      .from('categories')
      .update({ name: editName, slug, description: editDesc || null })
      .eq('id', id)
    setEditingId(null)
    await fetchCategories()
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this category?')) return
    await supabase.from('categories').delete().eq('id', id)
    await fetchCategories()
  }

  return (
    <div className="min-h-full bg-[#fbf9f8] p-8">
      {/* Header */}
      <div className="mb-8">
        <h1
          className="font-serif text-4xl font-bold text-[#121212] mb-2"
          style={{ letterSpacing: '-0.02em' }}
        >
          Category Management
        </h1>
        <p className="text-[#5d5f60] text-sm">
          Organize your publication&apos;s taxonomy and content hierarchy.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Create form + Stats */}
        <div className="space-y-5">
          {/* Create Category Card */}
          <div
            className="bg-white rounded-xl border border-[rgba(177,178,178,0.2)] p-6"
            style={{ boxShadow: '0 1px 8px rgba(18,18,18,0.05)' }}
          >
            <div className="flex items-center gap-2 mb-5">
              <div className="w-6 h-6 rounded-full border-2 border-[#af5cfe] flex items-center justify-center">
                <Plus size={12} className="text-[#af5cfe]" />
              </div>
              <h2 className="text-sm font-bold text-[#121212] uppercase tracking-wider">
                Create Category
              </h2>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-widest text-[#797b7b] mb-1.5">
                  Category Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Sustainable Living"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
                  className="w-full px-3 py-2.5 text-sm bg-[#fbf9f8] border border-[rgba(177,178,178,0.3)] rounded-lg text-[#303333] placeholder:text-[#b1b2b2] outline-none focus:border-[#af5cfe] transition-all duration-200"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-widest text-[#797b7b] mb-1.5">
                  Description (Optional)
                </label>
                <textarea
                  placeholder="Brief overview of this topic..."
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2.5 text-sm bg-[#fbf9f8] border border-[rgba(177,178,178,0.3)] rounded-lg text-[#303333] placeholder:text-[#b1b2b2] outline-none focus:border-[#af5cfe] resize-none transition-all duration-200"
                />
              </div>

              <button
                onClick={handleAdd}
                disabled={saving || !newName.trim()}
                className="w-full py-3 bg-[#121212] text-white text-sm font-medium rounded-lg hover:bg-[#303333] disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
              >
                {saving ? 'Creating...' : 'Create Category'}
              </button>
            </div>
          </div>

          {/* Stats Row */}
          <div className="grid grid-cols-2 gap-3">
            <div
              className="rounded-xl p-4 bg-[#eeeeed]"
              style={{ boxShadow: '0 1px 4px rgba(18,18,18,0.04)' }}
            >
              <p className="text-[10px] font-bold uppercase tracking-widest text-[#5d5f60] mb-2">
                Total Topics
              </p>
              <p
                className="font-serif text-4xl font-bold text-[#121212]"
                style={{ letterSpacing: '-0.03em' }}
              >
                {categories.length}
              </p>
            </div>

            <div
              className="rounded-xl p-4 bg-[#af5cfe]"
              style={{ boxShadow: '0 1px 4px rgba(175,92,254,0.3)' }}
            >
              <p className="text-[10px] font-bold uppercase tracking-widest text-white/70 mb-2 flex items-center gap-1">
                <TrendingUp size={10} />
                Growth
              </p>
              <p
                className="font-serif text-4xl font-bold text-white"
                style={{ letterSpacing: '-0.03em' }}
              >
                +14%
              </p>
            </div>
          </div>
        </div>

        {/* Right: Active Taxonomy Table */}
        <div className="lg:col-span-2">
          <div
            className="bg-white rounded-xl border border-[rgba(177,178,178,0.2)] overflow-hidden"
            style={{ boxShadow: '0 1px 8px rgba(18,18,18,0.05)' }}
          >
            {/* Table Header */}
            <div className="px-6 py-4 border-b border-[rgba(177,178,178,0.15)] flex items-center justify-between">
              <h2 className="text-sm font-bold uppercase tracking-widest text-[#121212]">
                Active Taxonomy
              </h2>
              <div className="flex items-center gap-2">
                <button className="p-1.5 text-[#797b7b] hover:text-[#303333] rounded-lg hover:bg-[#f5f3f3] transition-all duration-200">
                  <SlidersHorizontal size={15} />
                </button>
                <button className="p-1.5 text-[#797b7b] hover:text-[#303333] rounded-lg hover:bg-[#f5f3f3] transition-all duration-200">
                  <Search size={15} />
                </button>
              </div>
            </div>

            {/* Column Headers */}
            <div className="grid grid-cols-[1fr_80px_80px_40px] px-6 py-2 border-b border-[rgba(177,178,178,0.1)]">
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#797b7b]">
                Category
              </span>
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#797b7b] text-center">
                Posts
              </span>
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#797b7b] text-center">
                Views
              </span>
              <span />
            </div>

            {/* Rows */}
            {loading ? (
              <div className="py-10 text-center text-sm text-[#797b7b]">Loading…</div>
            ) : categories.length === 0 ? (
              <div className="py-10 text-center text-sm text-[#797b7b]">No categories yet</div>
            ) : (
              <div className="divide-y divide-[rgba(177,178,178,0.1)]">
                {categories.map((cat, i) => {
                  const iconColor = ICON_COLORS[i % ICON_COLORS.length]
                  const initial = cat.name.charAt(0).toUpperCase()

                  return (
                    <div
                      key={cat.id}
                      className="grid grid-cols-[1fr_80px_80px_40px] px-6 py-4 items-center hover:bg-[#fbf9f8] transition-all duration-200"
                    >
                      {editingId === cat.id ? (
                        <div className="col-span-4">
                          <div className="space-y-2">
                            <Input
                              value={editName}
                              onChange={(e) => setEditName(e.target.value)}
                            />
                            <Textarea
                              value={editDesc}
                              onChange={(e) => setEditDesc(e.target.value)}
                              rows={2}
                            />
                            <div className="flex gap-2">
                              <button
                                onClick={() => handleSaveEdit(cat.id)}
                                className="flex items-center gap-1.5 px-3 py-1.5 text-xs bg-[#121212] text-white rounded-lg hover:bg-[#303333] transition-all duration-200"
                              >
                                <Check size={11} /> Save
                              </button>
                              <button
                                onClick={() => setEditingId(null)}
                                className="flex items-center gap-1.5 px-3 py-1.5 text-xs bg-[#eeeeed] text-[#5d5f60] rounded-lg hover:bg-[#e4e3e2] transition-all duration-200"
                              >
                                <X size={11} /> Cancel
                              </button>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <>
                          <div className="flex items-center gap-3">
                            <div
                              className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0"
                              style={{ backgroundColor: iconColor }}
                            >
                              {initial}
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-[#121212]">
                                {cat.name}
                              </p>
                              {cat.description && (
                                <p className="text-xs text-[#797b7b] line-clamp-1">
                                  {cat.description}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="flex justify-center">
                            <span className="px-2.5 py-0.5 text-xs font-medium bg-[#eeeeed] text-[#5d5f60] rounded-full">
                              {cat.post_count ?? 0}
                            </span>
                          </div>

                          <div className="flex items-center justify-center gap-1">
                            <TrendingUp size={11} className="text-[#27ae60]" />
                            <span className="text-xs text-[#303333] font-medium">—</span>
                          </div>

                          <button
                            onClick={() => {
                              setEditingId(cat.id)
                              setEditName(cat.name)
                              setEditDesc(cat.description ?? '')
                            }}
                            className="p-1.5 text-[#797b7b] hover:text-[#303333] rounded-lg hover:bg-[#f5f3f3] transition-all duration-200 ml-auto"
                          >
                            <MoreHorizontal size={14} />
                          </button>
                        </>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
