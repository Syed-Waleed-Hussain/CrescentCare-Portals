import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useGuidePreferences = create<{
  hidden: boolean
  muted: boolean
  toggleHidden: () => void
  toggleMuted: () => void
}>()(persist(set => ({
  hidden: false,
  muted: false,
  toggleHidden: () => set(state => ({ hidden: !state.hidden })),
  toggleMuted: () => set(state => ({ muted: !state.muted })),
}), { name: 'crescent-guide-preferences-v1' }))

export function Cora({ mood = 'idle' }: { mood?: 'idle' | 'welcome' | 'attention' | 'success' }) {
  const { hidden, muted } = useGuidePreferences()
  if (hidden) return null
  return <svg className={muted ? 'cora' : 'cora cora--' + mood} viewBox="0 0 80 80" aria-hidden="true">
    <circle cx="40" cy="40" r="37" fill="var(--secondary-action)" />
    <path d="M56 15a27 27 0 1 0 10 40A24 24 0 0 1 56 15Z" fill="var(--primary)" />
    <circle cx="32" cy="43" r="2.1" fill="var(--on-primary)" />
    <circle cx="41" cy="43" r="2.1" fill="var(--on-primary)" />
    <path d="M33 50q4 4 8 0" fill="none" stroke="var(--on-primary)" strokeWidth="1.6" strokeLinecap="round" />
    <path d="m63 23 2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="var(--primary)" />
  </svg>
}
