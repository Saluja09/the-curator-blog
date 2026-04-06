import { cn } from '@/lib/utils'

interface BadgeProps {
  children: React.ReactNode
  variant?: 'category' | 'status-draft' | 'status-published' | 'status-archived'
  className?: string
}

export function Badge({ children, variant = 'category', className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center px-3 py-1 text-xs font-medium rounded-full tracking-wide',
        {
          // Purple chip — matches Stitch tertiary_container
          'bg-[#af5cfe] text-black': variant === 'category',
          'bg-[#e5e2e1] text-[#525151]': variant === 'status-draft',
          'bg-[#303333] text-[#faf7f6]': variant === 'status-published',
          'bg-[#d9dada] text-[#5d5f60]': variant === 'status-archived',
        },
        className
      )}
    >
      {children}
    </span>
  )
}
