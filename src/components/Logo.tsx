import { cn } from '@/lib/utils'

type Props = {
  className?: string
  size?: number
}

/**
 * Recal mark — an outlined calendar card with two binder tabs and a single
 * accent "today" dot. Outlines (instead of solid fills) keep the icon light
 * in both light and dark mode. Body inherits currentColor; dot uses the
 * theme accent token.
 */
export function Logo({ className, size = 24 }: Props) {
  return (
    <svg
      viewBox="0 0 32 32"
      width={size}
      height={size}
      className={cn('shrink-0', className)}
      aria-hidden="true"
      fill="none"
    >
      <rect
        x="4.5"
        y="8"
        width="23"
        height="19"
        rx="4.5"
        stroke="currentColor"
        strokeWidth="2.5"
      />
      <line x1="11" y1="4" x2="11" y2="9" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="21" y1="4" x2="21" y2="9" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="16" cy="19" r="3" className="fill-accent" />
    </svg>
  )
}
