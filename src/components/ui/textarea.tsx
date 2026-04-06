import { cn } from '@/lib/utils'
import { TextareaHTMLAttributes, forwardRef } from 'react'

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  error?: string
}

const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, error, id, ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label htmlFor={id} className="text-xs font-medium text-[#5d5f60] uppercase tracking-wider">
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={id}
          className={cn(
            'w-full px-3 py-2.5 text-sm bg-[#e8e8e8] text-[#303333] rounded-md outline-none transition-editorial placeholder:text-[#797b7b] resize-none',
            'focus:bg-white focus:ring-2 focus:ring-[#5f5e5e]/20 focus:border-b-2 focus:border-b-[#5f5e5e]',
            error && 'ring-2 ring-[#9f403d]/30',
            className
          )}
          {...props}
        />
        {error && <p className="text-xs text-[#9f403d]">{error}</p>}
      </div>
    )
  }
)

Textarea.displayName = 'Textarea'
export { Textarea }
