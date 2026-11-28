import * as React from 'react'
import { cn } from '../../lib/utils'

const base =
  'flex flex-col gap-1 rounded-2xl border border-hud-line bg-black/50 p-3 backdrop-blur-md data-[hover]:bg-hud-accent/10'

export { cn } from '../../lib/utils'

export function HudCard({ children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={base} {...props}>{children}</div>
}

export type HudButtonProps = React.ComponentProps<'button'> & {
  size?: 'sm' | 'md' | 'lg'
}

export function HudButton({ children, className, size = 'md', ...props }: HudButtonProps) {
  const sizes: Record<NonNullable<typeof size>, string> = {
    sm: 'px-2.5 py-1 text-xs',
    md: 'px-3 py-1.5 text-sm',
    lg: 'px-4 py-2 text-sm',
  }
  return (
    <button
      type="button"
      className={cn(
        'flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-hud-text transition-colors hover:bg-hud-accent/20',
        sizes[size],
        className,
      )}
      {...props}
    >
      {children}
    </button>
  )
}
