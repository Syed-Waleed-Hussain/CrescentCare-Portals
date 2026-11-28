import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { AlertDisposition, PulseAlert } from '../data/pulse'
import type { RoleId } from '../data/roles'
import { useMyCare } from './member'

type Demo = {
  preferredRole: RoleId | null
  activeRole: RoleId | null
  checkpoints: Partial<Record<RoleId,string>>
  priorCheckpoints: Partial<Record<RoleId,string>>
  dispositionDates: Record<string,string>
  lastOperationsEntry?: string
  previousOperationsEntry?: string
  operationsAlertHistory: Record<string, PulseAlert>
  dispositions: Record<string, AlertDisposition>
  memberAlertHistory: Record<string, PulseAlert>
  briefingPending: boolean
  dismissBriefing: () => void
  select: (role: RoleId) => void
  enter: (role: RoleId) => void
  resolve: (alert: PulseAlert, disposition: AlertDisposition) => void
  reset: () => void
}

export const useDemo = create<Demo>()(persist((set) => ({
  preferredRole: null,
  activeRole: null,
  operationsAlertHistory: {},
  checkpoints:{}, priorCheckpoints:{}, dispositionDates:{},
  dispositions: {},
  memberAlertHistory: {},
  briefingPending: false,
  dismissBriefing: () => set({ briefingPending: false }),
  select: (preferredRole) => set({ preferredRole }),
  enter: (activeRole) => set(state=>({ activeRole, briefingPending: true, preferredRole: activeRole, checkpoints:{...state.checkpoints,[activeRole]:new Date().toISOString()},priorCheckpoints:{...state.priorCheckpoints,[activeRole]:state.checkpoints[activeRole]}, ...(activeRole==='operations'?{previousOperationsEntry:state.lastOperationsEntry,lastOperationsEntry:new Date().toISOString()}:{}) })),
  resolve: (alert, disposition) => set((state) => ({
    operationsAlertHistory: alert.role==='operations'?{...state.operationsAlertHistory,[alert.id]:alert}:state.operationsAlertHistory,
    dispositionDates:{...state.dispositionDates,[alert.id]:new Date().toISOString()},
    dispositions: { ...state.dispositions, [alert.id]: disposition },
    memberAlertHistory: alert.role!=='operations' ? { ...state.memberAlertHistory, [alert.id]: alert } : state.memberAlertHistory,
  })),
  reset: () => {
    useMyCare.getState().reset()
    sessionStorage.removeItem('crescent-experience')
    set({ preferredRole: null, activeRole: null, briefingPending: false, dispositions: {}, memberAlertHistory: {}, operationsAlertHistory:{}, checkpoints:{}, priorCheckpoints:{}, dispositionDates:{}, lastOperationsEntry:undefined, previousOperationsEntry:undefined })
  },
}), {
  name: 'crescent-demo-v1',
  partialize: ({ briefingPending: _pending, ...state }) => state,
}))

type Theme = 'light' | 'dark'
const preference = matchMedia('(prefers-color-scheme: dark)')
let chosenTheme = false
try {
  const saved = localStorage.getItem('crescent-theme')
  chosenTheme = saved === 'light' || saved === 'dark'
} catch {}

function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme
}

export const useTheme = create<{ theme: Theme; toggle: () => void }>((set) => ({
  theme: document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light',
  toggle: () => set((state) => {
    const theme = state.theme === 'dark' ? 'light' : 'dark'
    chosenTheme = true
    applyTheme(theme)
    try { localStorage.setItem('crescent-theme', theme) } catch {}
    return { theme }
  }),
}))

preference.addEventListener('change', ({ matches }) => {
  if (chosenTheme) return
  const theme = matches ? 'dark' : 'light'
  applyTheme(theme)
  useTheme.setState({ theme })
})
