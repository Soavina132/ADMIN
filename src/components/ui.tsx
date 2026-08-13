import { clsx } from 'clsx'
import { ButtonHTMLAttributes } from 'react'

export function Button({ className, variant = 'primary', size = 'md', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'danger' | 'ghost'; size?: 'sm' | 'md' | 'lg' }) {
  const variants = {
    primary: 'bg-brand-600 hover:bg-brand-700 text-white',
    secondary: 'bg-dark-800 hover:bg-dark-100/20 text-dark-100 border border-dark-800',
    danger: 'bg-red-600 hover:bg-red-700 text-white',
    ghost: 'hover:bg-dark-800 text-dark-100',
  }
  const sizes = { sm: 'px-3 py-1.5 text-sm', md: 'px-4 py-2.5', lg: 'px-6 py-3 text-lg' }
  return <button className={clsx('rounded-xl font-semibold transition-all active:scale-95 disabled:opacity-50 disabled:active:scale-100', variants[variant], sizes[size], className)} {...props} />
}

export function Card({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={clsx('rounded-2xl bg-dark-900/80 border border-dark-800 backdrop-blur-sm p-4', className)}>{children}</div>
}

export function Badge({ children, color = 'default' }: { children: React.ReactNode; color?: 'default' | 'green' | 'red' | 'yellow' }) {
  const colors = { default: 'bg-dark-800 text-dark-100', green: 'bg-green-500/20 text-green-400', red: 'bg-red-500/20 text-red-400', yellow: 'bg-yellow-500/20 text-yellow-400' }
  return <span className={clsx('inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium', colors[color])}>{children}</span>
}

export function Input({ label, ...props }: { label?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block">
      {label && <span className="block text-sm text-dark-100/70 mb-1.5">{label}</span>}
      <input className="w-full rounded-xl bg-dark-800/50 border border-dark-800 px-4 py-2.5 text-dark-100 placeholder:text-dark-100/30 focus:outline-none focus:ring-2 focus:ring-brand-500/50 transition-all" {...props} />
    </label>
  )
}

export function Spinner({ className }: { className?: string }) {
  return <div className={clsx('animate-spin rounded-full border-2 border-dark-800 border-t-brand-500', className || 'w-6 h-6')} />
}

export function Modal({ open, onClose, children, title }: { open: boolean; onClose: () => void; children: React.ReactNode; title?: string }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-md rounded-2xl bg-dark-900 border border-dark-800 p-5 animate-slide-up" onClick={e => e.stopPropagation()}>
        {title && <h2 className="text-lg font-bold mb-4">{title}</h2>}
        {children}
      </div>
    </div>
  )
}

export function formatAr(n: number | null | undefined) {
  return `${(n ?? 0).toLocaleString('fr-FR')} Ar`
}
