import { type ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { X } from 'lucide-react'
import { Button } from './Button'

// ─── Card ──────────────────────────────────────────────────────────────────

interface CardProps {
  children: ReactNode
  className?: string
  hover?: boolean
  onClick?: () => void
}

export function Card({ children, className, hover, onClick }: CardProps) {
  return (
    <div
      onClick={onClick}
      className={cn(
        'bg-surface-100 border border-white/8 rounded-2xl',
        hover && 'hover:border-white/15 hover:bg-surface-200 transition-all duration-200 cursor-pointer',
        onClick && 'cursor-pointer',
        className
      )}
    >
      {children}
    </div>
  )
}

// ─── Stat Card ─────────────────────────────────────────────────────────────

interface StatCardProps {
  label: string
  value: string | number
  icon: ReactNode
  color?: string
  trend?: string
}

export function StatCard({ label, value, icon, color = 'text-brand-400', trend }: StatCardProps) {
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between mb-3">
        <div className={cn('p-2.5 rounded-xl bg-white/5', color)}>{icon}</div>
        {trend && <span className="text-xs text-green-400 font-mono">{trend}</span>}
      </div>
      <p className="text-2xl font-bold text-white font-display">{value}</p>
      <p className="text-sm text-slate-400 font-body mt-0.5">{label}</p>
    </Card>
  )
}

// ─── Modal ─────────────────────────────────────────────────────────────────

interface ModalProps {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
  size?: 'sm' | 'md' | 'lg' | 'xl'
}

export function Modal({ open, onClose, title, children, size = 'md' }: ModalProps) {
  if (!open) return null

  const sizes = {
    sm: 'max-w-sm',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      />
      <div
        className={cn(
          'relative w-full bg-surface-100 border border-white/10 rounded-2xl shadow-2xl',
          'animate-scale-in max-h-[90vh] overflow-y-auto',
          sizes[size]
        )}
      >
        <div className="flex items-center justify-between p-5 border-b border-white/8">
          <h2 className="text-lg font-semibold text-white font-display">{title}</h2>
          <Button variant="ghost" size="sm" onClick={onClose} className="p-1.5">
            <X size={16} />
          </Button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  )
}

// ─── Empty State ───────────────────────────────────────────────────────────

interface EmptyStateProps {
  icon: ReactNode
  title: string
  description?: string
  action?: ReactNode
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="text-5xl mb-4 opacity-40">{icon}</div>
      <h3 className="text-lg font-semibold text-slate-300 font-display mb-1">{title}</h3>
      {description && <p className="text-sm text-slate-500 font-body mb-4">{description}</p>}
      {action}
    </div>
  )
}

// ─── Loading Spinner ───────────────────────────────────────────────────────

export function Spinner({ className }: { className?: string }) {
  return (
    <svg
      className={cn('animate-spin text-brand-400', className ?? 'h-6 w-6')}
      viewBox="0 0 24 24"
      fill="none"
    >
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
      />
    </svg>
  )
}

export function PageLoader() {
  return (
    <div className="min-h-screen bg-surface-0 flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <Spinner className="h-10 w-10" />
        <p className="text-slate-400 font-body text-sm animate-pulse">Carregando...</p>
      </div>
    </div>
  )
}
