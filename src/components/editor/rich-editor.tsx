'use client'

import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Image from '@tiptap/extension-image'
import Link from '@tiptap/extension-link'
import Placeholder from '@tiptap/extension-placeholder'
import Underline from '@tiptap/extension-underline'
import TextAlign from '@tiptap/extension-text-align'
import { useEffect } from 'react'
import { cn } from '@/lib/utils'
import {
  Bold, Italic, UnderlineIcon, Link2, ImageIcon, AlignLeft,
  AlignCenter, AlignRight, List, ListOrdered, Quote,
  Sparkles, CheckCircle, Maximize2, Minimize2, PenLine, Wand2
} from 'lucide-react'

interface RichEditorProps {
  content: string
  onChange: (html: string) => void
  onAIAction?: (action: string) => void
  className?: string
}

export function RichEditor({ content, onChange, onAIAction, className }: RichEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      Image.configure({ allowBase64: true }),
      Link.configure({ openOnClick: false }),
      Placeholder.configure({ placeholder: 'Begin writing your piece…' }),
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
    ],
    content,
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
    editorProps: {
      attributes: {
        class: 'prose-editorial min-h-[400px] outline-none px-1 py-2',
      },
    },
    immediatelyRender: false,
  })

  useEffect(() => {
    if (editor && content !== editor.getHTML()) {
      editor.commands.setContent(content)
    }
  }, [content, editor])

  if (!editor) return null

  const aiActions = [
    { id: 'fact_check', icon: CheckCircle, label: 'Fact Check' },
    { id: 'refine_tone', icon: Wand2, label: 'Refine Tone' },
    { id: 'simplify', icon: Minimize2, label: 'Simplify' },
    { id: 'expand', icon: Maximize2, label: 'Expand' },
    { id: 'formalize', icon: PenLine, label: 'Formalize' },
  ]

  return (
    <div className={cn('flex flex-col', className)}>
      {/* AI Toolbar */}
      {onAIAction && (
        <div className="flex items-center gap-1 px-3 py-2 bg-[#fbf9f8] border-b border-[#b1b2b2]/15 overflow-x-auto">
          <Sparkles size={12} className="text-[#842cd3] shrink-0 mr-1" />
          {aiActions.map(({ id, icon: Icon, label }) => (
            <button
              key={id}
              onClick={() => onAIAction(id)}
              className="flex items-center gap-1.5 px-2.5 py-1 text-xs text-[#5d5f60] rounded hover:bg-[#e8e8e8] hover:text-[#303333] transition-editorial whitespace-nowrap"
            >
              <Icon size={11} />
              {label}
            </button>
          ))}
        </div>
      )}

      {/* Formatting toolbar */}
      <div className="flex items-center gap-0.5 px-3 py-2 bg-white border-b border-[#b1b2b2]/15 overflow-x-auto">
        {[
          { action: () => editor.chain().focus().toggleBold().run(), icon: Bold, active: editor.isActive('bold') },
          { action: () => editor.chain().focus().toggleItalic().run(), icon: Italic, active: editor.isActive('italic') },
          { action: () => editor.chain().focus().toggleUnderline().run(), icon: UnderlineIcon, active: editor.isActive('underline') },
        ].map(({ action, icon: Icon, active }, i) => (
          <button
            key={i}
            onClick={action}
            className={cn(
              'p-1.5 rounded transition-editorial',
              active ? 'bg-[#303333] text-white' : 'text-[#5d5f60] hover:bg-[#f5f3f3] hover:text-[#303333]'
            )}
          >
            <Icon size={13} />
          </button>
        ))}

        <div className="w-px h-4 bg-[#b1b2b2]/30 mx-1" />

        {[
          { action: () => editor.chain().focus().setTextAlign('left').run(), icon: AlignLeft, active: editor.isActive({ textAlign: 'left' }) },
          { action: () => editor.chain().focus().setTextAlign('center').run(), icon: AlignCenter, active: editor.isActive({ textAlign: 'center' }) },
          { action: () => editor.chain().focus().setTextAlign('right').run(), icon: AlignRight, active: editor.isActive({ textAlign: 'right' }) },
        ].map(({ action, icon: Icon, active }, i) => (
          <button
            key={i}
            onClick={action}
            className={cn(
              'p-1.5 rounded transition-editorial',
              active ? 'bg-[#303333] text-white' : 'text-[#5d5f60] hover:bg-[#f5f3f3] hover:text-[#303333]'
            )}
          >
            <Icon size={13} />
          </button>
        ))}

        <div className="w-px h-4 bg-[#b1b2b2]/30 mx-1" />

        <button
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={cn('p-1.5 rounded transition-editorial', editor.isActive('bulletList') ? 'bg-[#303333] text-white' : 'text-[#5d5f60] hover:bg-[#f5f3f3]')}
        >
          <List size={13} />
        </button>
        <button
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={cn('p-1.5 rounded transition-editorial', editor.isActive('orderedList') ? 'bg-[#303333] text-white' : 'text-[#5d5f60] hover:bg-[#f5f3f3]')}
        >
          <ListOrdered size={13} />
        </button>
        <button
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          className={cn('p-1.5 rounded transition-editorial', editor.isActive('blockquote') ? 'bg-[#303333] text-white' : 'text-[#5d5f60] hover:bg-[#f5f3f3]')}
        >
          <Quote size={13} />
        </button>

        <div className="w-px h-4 bg-[#b1b2b2]/30 mx-1" />

        <button
          onClick={() => {
            const url = window.prompt('URL:')
            if (url) editor.chain().focus().setLink({ href: url }).run()
          }}
          className={cn('p-1.5 rounded transition-editorial', editor.isActive('link') ? 'bg-[#303333] text-white' : 'text-[#5d5f60] hover:bg-[#f5f3f3]')}
        >
          <Link2 size={13} />
        </button>
        <button
          onClick={() => {
            const url = window.prompt('Image URL:')
            if (url) editor.chain().focus().setImage({ src: url }).run()
          }}
          className="p-1.5 rounded text-[#5d5f60] hover:bg-[#f5f3f3] hover:text-[#303333] transition-editorial"
        >
          <ImageIcon size={13} />
        </button>
      </div>

      {/* Editor content */}
      <div className="flex-1 bg-white px-6 py-4">
        <EditorContent editor={editor} />
      </div>
    </div>
  )
}
