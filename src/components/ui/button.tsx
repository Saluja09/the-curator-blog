'use client'

import { cn } from '@/lib/utils'
import { ButtonHTMLAttributes, forwardRef } from 'react'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  loading?: boolean
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', loading, children, disabled, ...props }, ref) => {
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={cn(
          'inline-flex items-center justify-center font-medium transition-editorial rounded-md cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed',
          {
            // Variants
            'bg-[#5f5e5e] text-[#faf7f6] hover:bg-[#535252]': variant === 'primary',
            'bg-[#e5e2e1] text-[#525151] hover:bg-[#d7d4d3]': variant === 'secondary',
            'text-[#5f5e5e] hover:bg-[#f5f3f3]': variant === 'ghost',
            'bg-[#9f403d] text-[#fff7f6] hover:bg-[#8a3633]': variant === 'danger',
            // Sizes — letterbox shape (2.5x horizontal padding)
            'text-xs px-3 py-1.5 gap-1.5': size === 'sm',
            'text-sm px-5 py-2 gap-2': size === 'md',
            'text-base px-7 py-2.5 gap-2': size === 'lg',
          },
          className
        )}
        {...props}
      >
        {loading ? (
          <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
        ) : null}
        {children}
      </button>
    )
  }
)

Button.displayName = 'Button'
export { Button }
