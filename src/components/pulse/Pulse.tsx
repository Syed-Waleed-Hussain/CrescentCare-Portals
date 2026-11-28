import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertTriangle, ArrowUpRight, Check, ChevronDown, CircleCheck, Info, Sparkles, X } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import type { AlertDisposition, PulseAlert } from '../../data/pulse'
import { routes } from '../../data/roles'
import type { Role } from '../../data/roles'
import { useDemo } from '../../stores/demo'
import { useRoleAlerts } from '../../features/guidance/priorities'
import { demoDate, formatDate } from '../../data/memberData'
import { Badge, Button, EmptyState, IconButton, SectionHeading, Tabs, Toast } from '../ui'

const status = {
  attention: { label: 'Needs attention', tone: 'warning', icon: AlertTriangle },
  positive: { label: 'Positive update', tone: 'success', icon: CircleCheck },
  information: { label: 'Information', tone: 'info', icon: Info },
} as const

function AlertCard({ alert, disposition, featured, onResolve }: { alert: PulseAlert; disposition?: AlertDisposition; featured?: boolean; onResolve: (alert: PulseAlert, disposition: AlertDisposition) => void }) {
  const reduced = useReducedMotion()
  const { label, tone, icon: Icon } = status[alert.severity]
  return <motion.article className={'alert-card alert-'+alert.severity+(featured?' alert-featured':'')} initial={{ opacity: 0, y: reduced ? 0 : 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: reduced ? 0 : .18 }}>
    <span className={`alert-icon badge--${tone}`}><Icon size={21} /></span>
    <div className="alert-main">
      <div className="alert-meta"><Badge tone={tone}>{label}</Badge><span>{alert.priority} priority</span></div>
      <h3>{alert.title}</h3><p>{alert.summary}</p><div className="alert-links">
      <details><summary>Why am I seeing this? <ChevronDown size={15} /></summary><p>{alert.reason}{alert.source && <><br />Record {alert.source.sourceId} · {formatDate(alert.source.at)}</>}</p></details>
      {alert.role && <Link className="my-text-link" to={routes.portal(alert.role, alert.target)}>{disposition ? 'View related record' : alert.action}<ArrowUpRight size={15} /></Link>}
    </div></div>
    <div className="alert-actions">
      {disposition ? <Badge tone={disposition === 'acknowledged' ? 'success' : 'neutral'}>{disposition === 'acknowledged' ? 'Acknowledged' : 'Dismissed'}</Badge> : <>
        <Button variant="secondary" onClick={() => onResolve(alert, 'acknowledged')}><Check size={16} /> Acknowledge</Button>
        <IconButton label={`Dismiss alert: ${alert.title}`} onClick={() => onResolve(alert, 'dismissed')}><X size={17} /></IconButton>
      </>}
    </div>
  </motion.article>
}

type PulseTab = 'current' | 'history'

export function Pulse({ role }: { role: Role }) {
  const [tab, setTab] = useState<PulseTab>('current')
  const [message, setMessage] = useState('')
  const timeout = useRef<number | undefined>(undefined)
  const alertHeading = useRef<HTMLHeadingElement>(null)
  const { dispositions, resolve, memberAlertHistory, operationsAlertHistory } = useDemo()
  const checkpoint = useDemo(state => state.priorCheckpoints[role.id])
  const roleAlerts = useRoleAlerts(role.id)
  const changed=checkpoint?roleAlerts.filter(alert=>alert.source&&alert.source.at>checkpoint):[]
  const current = roleAlerts.filter((alert) => !dispositions[alert.id])
  const history = role.id!=='operations' ? Object.values(memberAlertHistory).filter(alert=>alert.role===role.id).reverse() : Object.values(operationsAlertHistory).reverse()
  const visible = tab === 'current' ? [...current.filter(a=>a.severity!=='positive'),...current.filter(a=>a.severity==='positive')] : history
  const featured = tab==='current' ? visible.find(a=>a.severity==='attention')?.id : undefined
  const attention = roleAlerts.filter((alert) => alert.severity === 'attention').length

  useEffect(() => () => window.clearTimeout(timeout.current), [])

  function handleResolve(alert: PulseAlert, disposition: AlertDisposition) {
    alertHeading.current?.focus()
    resolve(alert, disposition)
    window.clearTimeout(timeout.current)
    setMessage(disposition === 'acknowledged' ? 'Alert acknowledged' : 'Alert dismissed')
    timeout.current = window.setTimeout(() => setMessage(''), 3200)
  }

  return <div className="daily-briefing">
    <header className="workspace-title daily-heading"><p>CrescentCare Daily Briefing <time dateTime={demoDate}>{formatDate(demoDate)}</time></p><h1>{role.briefing}</h1><div>{role.welcome}</div>{role.id === 'member' && <Link className="button button--secondary my-pulse-home" to={routes.portal('member')}>Go to MyCare Home</Link>}{role.id === 'provider' && <Link className="button button--secondary my-pulse-home" to={routes.portal('provider')}>Go to Provider Home</Link>}</header>
    <div className="pulse-banner">
      <span className="pulse-orb"><Sparkles size={30} strokeWidth={1.6} /></span>
      <div><h2>{attention ? 'A few things need your attention' : 'All clear on urgent items'}</h2><p>{attention ? 'Review the sample updates and choose what to open next.' : 'Your workspace has no outstanding urgent alerts.'}</p></div>
      <span className={`pulse-status ${attention ? 'pulse-status--attention' : ''}`}>{attention ? <AlertTriangle size={16} /> : <CircleCheck size={16} />}{attention ? `${attention} needs attention` : 'All clear'}</span>
    </div>

    <div className="pulse-grid">
      <section className="pulse-updates" aria-labelledby="updates-heading">
        <header className="section-heading"><div><h2 id="updates-heading" ref={alertHeading} tabIndex={-1}>Briefing updates</h2><p>Sample activity for this workspace.</p></div></header>
        <Tabs id="briefing" label="Briefing updates" value={tab} onChange={setTab} options={[{ id: 'current', label: `Current (${current.length})` }, { id: 'history', label: `History (${history.length})` }]}>
          {visible.length ? <div className="alert-stack"><AnimatePresence initial={false}>{visible.map((alert) => <AlertCard key={alert.id} featured={alert.id===featured} alert={alert} disposition={dispositions[alert.id]} onResolve={handleResolve} />)}</AnimatePresence></div>
          : <EmptyState icon={<CircleCheck size={24} />} title={tab === 'current' ? 'You’re caught up' : 'No alert history yet'}><p>{tab === 'current' ? 'There are no remaining updates in this briefing.' : 'Acknowledged and dismissed updates will appear here.'}</p></EmptyState>}
        </Tabs>
      </section>
      <aside className="next-actions" aria-labelledby="recommendations">
        <SectionHeading id="recommendations" title="Recommended actions" description="Ordered by priority in this briefing." />
        {current.length ? <ol>{current.slice(0, 3).map((alert) => <li key={alert.id}><Link to={routes.portal(role.id, alert.target)}><span><strong>{alert.action}</strong><small>{alert.priority} priority</small></span><ArrowUpRight size={17} /></Link></li>)}</ol>
        : <p className="muted">You have no outstanding recommendations.</p>}
      <section className="pulse-session" aria-label="Since last login"><h2>Since your last login</h2>{checkpoint?<><p>{changed.length} current briefing updates recorded since your last entry.</p>{changed.slice(0,3).map(a=><p key={a.id}>{a.title}</p>)}</>:<p>This is your first briefing in this browser.</p>}</section>
      </aside>
    </div>
    <Toast message={message} />
  </div>
}
