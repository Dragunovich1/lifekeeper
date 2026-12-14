import type { LogoVariant } from '../preferences/types'

export function Wordmark({ variant = 'full' }: { variant?: LogoVariant }) {
  const compact = variant === 'mark'
  return (
    <span className={`lk-wordmark${variant === 'wordmark' ? ' is-monochrome' : ''}`}>
      {compact ? 'L' : 'Life'}<strong>{compact ? 'K' : 'Keeper'}</strong>
    </span>
  )
}
