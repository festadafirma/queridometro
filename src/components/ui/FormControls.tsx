import { type SelectHTMLAttributes, type TextareaHTMLAttributes, forwardRef } from 'react'
import { cn } from '@/lib/utils'

// ─── Select ────────────────────────────────────────────────────────────────

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  error?: string
  hint?: string
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, label, error, hint, id, children, ...props }, ref) => {
    const selectId = id ?? label?.toLowerCase().replace(/\s+/g, '-')
    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label htmlFor={selectId} className="text-sm font-medium text-slate-300 font-body">
            {label}
          </label>
        )}
        <select
          ref={ref}
          id={selectId}
          className={cn(
            'w-full bg-surface-200 border border-white/10 rounded-xl px-4 py-2.5 text-white',
            'font-body text-sm transition-all duration-200 cursor-pointer',
            'focus:outline-none focus:border-brand-500/50 focus:ring-2 focus:ring-brand-500/20',
            'hover:border-white/20 appearance-none',
            error && 'border-red-500/50',
            className
          )}
          {...props}
        >
          {children}
        </select>
        {error && <p className="text-xs text-red-400">{error}</p>}
        {hint && !error && <p className="text-xs text-slate-500">{hint}</p>}
      </div>
    )
  }
)
Select.displayName = 'Select'

// ─── Textarea ──────────────────────────────────────────────────────────────

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  error?: string
  hint?: string
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, error, hint, id, ...props }, ref) => {
    const textId = id ?? label?.toLowerCase().replace(/\s+/g, '-')
    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label htmlFor={textId} className="text-sm font-medium text-slate-300 font-body">
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={textId}
          rows={3}
          className={cn(
            'w-full bg-surface-200 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-slate-500',
            'font-body text-sm transition-all duration-200 resize-none',
            'focus:outline-none focus:border-brand-500/50 focus:ring-2 focus:ring-brand-500/20',
            'hover:border-white/20',
            error && 'border-red-500/50',
            className
          )}
          {...props}
        />
        {error && <p className="text-xs text-red-400">{error}</p>}
        {hint && !error && <p className="text-xs text-slate-500">{hint}</p>}
      </div>
    )
  }
)
Textarea.displayName = 'Textarea'

// ─── Toggle ────────────────────────────────────────────────────────────────

interface ToggleProps {
  label: string
  description?: string
  checked: boolean
  onChange: (checked: boolean) => void
}

export function Toggle({ label, description, checked, onChange }: ToggleProps) {
  return (
    <label className="flex items-center justify-between gap-4 cursor-pointer group">
      <div>
        <p className="text-sm font-medium text-slate-200 font-body group-hover:text-white transition-colors">
          {label}
        </p>
        {description && (
          <p className="text-xs text-slate-500 font-body mt-0.5">{description}</p>
        )}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn(
          'relative inline-flex h-6 w-11 items-center rounded-full transition-all duration-300 flex-shrink-0',
          checked ? 'bg-brand-500 shadow-lg shadow-brand-500/30' : 'bg-surface-400'
        )}
      >
        <span
          className={cn(
            'inline-block h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-300',
            checked ? 'translate-x-6' : 'translate-x-1'
          )}
        />
      </button>
    </label>
  )
}

// ─── Badge ─────────────────────────────────────────────────────────────────

interface BadgeProps {
  children: React.ReactNode
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info'
  className?: string
}

export function Badge({ children, variant = 'default', className }: BadgeProps) {
  const variants = {
    default: 'text-slate-400 bg-slate-400/10 border-slate-400/20',
    success: 'text-green-400 bg-green-400/10 border-green-400/20',
    warning: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20',
    danger: 'text-red-400 bg-red-400/10 border-red-400/20',
    info: 'text-brand-400 bg-brand-400/10 border-brand-400/20',
  }
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium font-body border',
        variants[variant],
        className
      )}
    >
      {children}
    </span>
  )
}
