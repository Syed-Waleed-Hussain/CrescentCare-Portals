import { useEffect, useRef, useState } from 'react'
import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Check, ChevronDown, ChevronRight, Moon, Search, Sun, X } from 'lucide-react'
import { useTheme } from '../../stores/demo'

export function Button({ variant = 'primary', className = '', type = 'button', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'ghost' }) {
  return <button type={type} className={`button button--${variant} ${className}`} {...props} />
}

export function IconButton({ label, children, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return <button type="button" className="icon-button" aria-label={label} title={label} {...props}>{children}</button>
}

export function ThemeToggle() {
  const { theme, toggle } = useTheme()
  return <IconButton label={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'} onClick={toggle}>
    {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
  </IconButton>
}

export function InputField({ label, ...props }: InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return <label className="field">{label}<input {...props} /></label>
}

export function SearchInput({ label, ...props }: InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return <label className="search"><Search size={16} aria-hidden="true" /><input type="search" aria-label={label} {...props} /></label>
}

export function Select({ label, children, ...props }: SelectHTMLAttributes<HTMLSelectElement> & { label: string }) {
  return <label className="field">{label}<span className="select-wrap"><select {...props}>{children}</select><ChevronDown size={16} aria-hidden="true" /></span></label>
}

export function Badge({ children, tone = 'neutral' }: { children: ReactNode; tone?: 'neutral' | 'success' | 'warning' | 'critical' | 'info' }) {
  return <span className={`badge badge--${tone}`}>{children}</span>
}

export function Dialog({ open, onClose, title, children, drawer = false, id }: { open: boolean; onClose: () => void; title: string; children: ReactNode; drawer?: boolean; id: string }) {
  return <AnimatePresence>{open && <DialogPanel key={id} onClose={onClose} title={title} id={id} drawer={drawer}>{children}</DialogPanel>}</AnimatePresence>
}

function DialogPanel({ onClose, title, children, drawer, id }: { onClose: () => void; title: string; children: ReactNode; drawer: boolean; id: string }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const reduced = useReducedMotion()
  useEffect(() => {
    const element = dialog.current!
    const trigger = document.activeElement
    if (!element.open) element.showModal()
    return () => {
      if (element.open) element.close()
      if (trigger instanceof HTMLElement && document.contains(trigger)) trigger.focus()
    }
  }, [])
  return <motion.dialog
    ref={dialog} aria-labelledby={id}
    className={drawer ? 'dialog drawer' : 'dialog'}
    initial={{ opacity: 0, x: drawer && !reduced ? -20 : 0, y: !drawer && !reduced ? 8 : 0 }}
    animate={{ opacity: 1, x: 0, y: 0 }}
    exit={{ opacity: 0, x: drawer && !reduced ? -20 : 0, y: !drawer && !reduced ? 8 : 0 }}
    transition={{ duration: reduced ? 0 : .18 }}
    onCancel={(event) => { event.preventDefault(); onClose() }}
    onClick={(event) => { if (event.target === event.currentTarget) onClose() }}>
    <div className="dialog-inner">
      <header><h2 id={id}>{title}</h2><IconButton label="Close dialog" onClick={onClose}><X size={19} /></IconButton></header>
      {children}
    </div>
  </motion.dialog>
}

export function Drawer(props: Omit<Parameters<typeof Dialog>[0], 'drawer'>) {
  return <Dialog {...props} drawer />
}

type Segment<T extends string> = { id: T; label: string }

export function Segmented<T extends string>({ options, value, onChange, label }: { options: Segment<T>[]; value: T; onChange: (value: T) => void; label: string }) {
  return <div className="segments" role="group" aria-label={label}>
    {options.map((option) => <button type="button" key={option.id} aria-pressed={option.id === value} onClick={() => onChange(option.id)}>{option.label}</button>)}
  </div>
}

export function Tabs<T extends string>({ id, options, value, onChange, label, children }: { id: string; options: Segment<T>[]; value: T; onChange: (value: T) => void; label: string; children: ReactNode }) {
  return <>
    <div className="tabs" role="tablist" aria-label={label} onKeyDown={(event) => {
      const index = options.findIndex((option) => option.id === value)
      const key = event.key
      if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(key)) return
      event.preventDefault()
      const next = key === 'Home' ? 0 : key === 'End' ? options.length - 1 : (index + (key === 'ArrowRight' ? 1 : -1) + options.length) % options.length
      onChange(options[next].id)
      event.currentTarget.querySelectorAll('button')[next]?.focus()
    }}>
      {options.map((option) => <button type="button" key={option.id} id={`${id}-${option.id}`} aria-controls={`${id}-panel`} role="tab" tabIndex={option.id === value ? 0 : -1} aria-selected={option.id === value} onClick={() => onChange(option.id)}>{option.label}</button>)}
    </div>
    <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-${value}`} tabIndex={0}>{children}</div>
  </>
}

export function StatCard({ label, value, note }: { label: string; value: string; note: string }) {
  const reduced = useReducedMotion()
  const numeric = Number(value)
  const [display, setDisplay] = useState(value)
  useEffect(() => {
    if (reduced || !Number.isInteger(numeric)) { setDisplay(value); return }
    let frame = 0
    const start = performance.now()
    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / 300)
      setDisplay(String(Math.round(numeric * (1 - (1 - progress) ** 3))))
      if (progress < 1) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [numeric, reduced, value])
  return <article className="stat"><p>{label}</p><strong><span className="sr-only">{value}</span><span aria-hidden="true">{display}</span></strong><small>{note}</small></article>
}

export function DataTable({ caption, columns, rows }: { caption: string; columns: string[]; rows: { id: string; cells: ReactNode[] }[] }) {
  return <div className="table-wrap" tabIndex={0} aria-label={caption} role="region"><table><caption className="sr-only">{caption}</caption><thead><tr>{columns.map((column) => <th key={column} scope="col">{column}</th>)}</tr></thead><tbody>
    {rows.map((row) => <tr key={row.id}>{row.cells.map((cell, index) => <td key={index}>{cell}</td>)}</tr>)}
  </tbody></table></div>
}

export function EmptyState({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return <div className="empty"><span className="empty-icon">{icon}</span><h3>{title}</h3><div>{children}</div></div>
}

export function Skeleton({ label = 'Loading' }: { label?: string }) {
  return <div className="skeleton" role="status"><span className="sr-only">{label}</span><i /><i /><i /></div>
}

export function Toast({ message }: { message: string }) {
  return <div className="toast-region" role="status"><AnimatePresence>{message && <motion.div
    key={message} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="toast">
    <Check size={16} />{message}
  </motion.div>}</AnimatePresence></div>
}

export function Tooltip({ label, children }: { label: string; children: ReactNode }) {
  return <span className="tooltip">{children}<span aria-hidden="true" className="tooltip-content">{label}</span></span>
}

export function Breadcrumbs({ items }: { items: { name: string; to?: string }[] }) {
  return <nav aria-label="Breadcrumb" className="breadcrumbs"><ol>
    {items.map((item, index) => <li key={item.name}>{index > 0 && <ChevronRight size={14} aria-hidden="true" />}{item.to ? <Link to={item.to}>{item.name}</Link> : <span aria-current="page">{item.name}</span>}</li>)}
  </ol></nav>
}

export function SectionHeading({ id, title, description, action }: { id?: string; title: string; description?: string; action?: ReactNode }) {
  return <header className="section-heading"><div><h2 id={id}>{title}</h2>{description && <p>{description}</p>}</div>{action}</header>
}
