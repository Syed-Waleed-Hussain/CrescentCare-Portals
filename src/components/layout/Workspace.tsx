import { useCallback, useLayoutEffect, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { ArrowUpRight, ChevronsUpDown, Menu, PanelLeftClose, PanelLeftOpen, RotateCcw, CircleHelp, Sparkles } from 'lucide-react'
import { Brand } from './Brand'
import { Breadcrumbs, Button, Dialog, Drawer, IconButton, ThemeToggle } from '../ui'
import { guidanceNavigation, roles, routes, workspaceNavigation } from '../../data/roles'
import type { NavigationItem, Role } from '../../data/roles'
import { PriorityBriefing } from '../../features/guidance/PriorityBriefing'
import { useDemo } from '../../stores/demo'
import type { ReactNode } from 'react'

function Sidebar({ role, compact = false, close }: { role: Role; compact?: boolean; close?: () => void }) {
  const Icon = role.icon
  return <>
    {!close && <div className="sidebar-brand"><Brand compact={compact} /></div>}
    <div className={`sidebar-identity role-${role.id}`}><span className="role-icon"><Icon size={19} /></span><div><strong>{role.id === 'member' ? 'MyCare' : role.name}</strong><small>{role.id === 'member' ? 'Member workspace' : 'Workspace'}</small></div></div>
    <nav className="sidebar-nav" aria-label="Workspace navigation">
      {[...workspaceNavigation(role), guidanceNavigation[0]].map(({ id, name, icon: NavIcon }) => <NavLink key={id} end={!id || (role.id === 'provider')} to={routes.portal(role.id, id)} onClick={close} title={compact ? name : undefined} aria-label={name}><NavIcon size={19} /><span>{name}</span></NavLink>)}
    </nav>
    <div className="sidebar-end"><Link to={routes.home} aria-label="All portals" title={compact ? 'All portals' : undefined} onClick={close}><ArrowUpRight size={18} /><span>All portals</span></Link></div>
  </>
}

export function Workspace({ role, section, children }: { role: Role; section?: NavigationItem; children: ReactNode }) {
  const [compact, setCompact] = useState(false)
  const [mobile, setMobile] = useState(false)
  const [dialog, setDialog] = useState<'roles' | 'reset' | null>(null)
  const closeMobile = useCallback(() => setMobile(false), [])
  const navigate = useNavigate()
  const { enter, reset, briefingPending, dismissBriefing } = useDemo()
  const location = useLocation()
  const [entryPath] = useState(location.pathname)
  const [reopenedPath, setReopenedPath] = useState<string>()
  const [dismissed, setDismissed] = useState(false)
  const showBriefing = (briefingPending && !dismissed && location.pathname === entryPath) || reopenedPath === location.pathname
  useLayoutEffect(() => {
    if (location.pathname !== entryPath) {
      setDismissed(true)
      dismissBriefing()
    }
    setReopenedPath(undefined)
  }, [dismissBriefing, entryPath, location.pathname])
  const closeBriefing = () => {
    setDismissed(true)
    dismissBriefing()
    setReopenedPath(undefined)
    document.getElementById('main-content')?.focus()
  }
  const RoleIcon = role.icon
  const workspaceName = role.id === 'member' ? 'MyCare' : role.name
  return <div className={`workspace ${compact ? 'workspace--compact' : ''} ${role.id === 'member' ? 'workspace--mycare' : ''}`}>
    <aside className="desktop-sidebar"><Sidebar role={role} compact={compact} /></aside>
    <Drawer id="workspace-menu" open={mobile} title="Workspace navigation" onClose={closeMobile}><Sidebar role={role} close={closeMobile} /></Drawer>
    <div className="workspace-body">
      <header className="workspace-topbar">
        <div className="topbar-start">
          <span className="desktop-menu"><IconButton label={compact ? 'Expand sidebar' : 'Collapse sidebar'} aria-expanded={!compact} onClick={() => setCompact((value) => !value)}>{compact ? <PanelLeftOpen size={19} /> : <PanelLeftClose size={19} />}</IconButton></span>
          <span className="mobile-menu"><IconButton label="Open workspace navigation" aria-haspopup="dialog" onClick={() => setMobile(true)}><Menu size={21} /></IconButton></span>
          <Breadcrumbs items={[{ name: workspaceName, to: section?.id ? routes.portal(role.id) : undefined }, ...(section?.id ? [{ name: section.name }] : [])]} />
        </div>
        <div className="topbar-actions">
          <ThemeToggle />
          <Button variant="secondary" className={`switcher role-${role.id}`} aria-haspopup="dialog" aria-label="Switch role" onClick={() => setDialog('roles')}><RoleIcon size={17} /><span>{role.name}</span><ChevronsUpDown size={15} /></Button>
        </div>
      </header>
      {sessionStorage.getItem('crescent-experience')&&<div className="workspace-content" style={{paddingBlock:'.5rem'}}><Link className="button button--secondary" to="/experience">Return to guided experience</Link></div>}
      <nav className="workspace-content workspace-guidance-actions" aria-label="Workspace guidance">
        <Link className="workspace-preview-link" to={routes.portal(role.id, 'about')}>Preview Environment</Link>
        <Button variant="ghost" aria-expanded={showBriefing} onClick={() => {
          if (showBriefing) closeBriefing()
          else setReopenedPath(location.pathname)
        }}><Sparkles size={16}/> My Priorities</Button>
        <Link className="button button--ghost" to={routes.portal(role.id, 'guide?from=' + encodeURIComponent(section?.id ?? ''))}><CircleHelp size={16}/> Help</Link>
      </nav>
      <main className="workspace-content" id="main-content" tabIndex={-1}>
        {showBriefing && <PriorityBriefing key={'priority-' + role.id} role={role} onClose={closeBriefing}/>}
        {children}
      </main>
      <footer className="workspace-footer"><span>CrescentCare</span><Button variant="ghost" onClick={() => setDialog('reset')}><RotateCcw size={15} /> Load Showcase Dataset</Button></footer>
    </div>
    <Dialog id="switch-title" title="Switch role" open={dialog === 'roles'} onClose={() => setDialog(null)}>
      <p>Select another workspace to open its Priority Briefing.</p>
      <div className="switch-options">
        {roles.map(({ id, name, icon: Icon }) => <Button key={id} variant={role.id === id ? 'primary' : 'secondary'} disabled={role.id === id} onClick={() => { enter(id); setDialog(null); navigate(routes.portal(id, 'pulse')) }}><Icon size={18} />{name}{role.id === id && <span className="current-role">Current</span>}</Button>)}
      </div>
    </Dialog>
    <Dialog id="workspace-reset" title="Load Showcase Dataset?" open={dialog === 'reset'} onClose={() => setDialog(null)}>
      <p>This replaces your browser’s saved role, Pulse history and workspace records with the starting dataset.</p>
      <div className="dialog-actions"><Button variant="secondary" onClick={() => setDialog(null)}>Cancel</Button><Button onClick={() => { reset(); navigate(routes.login(), { replace: true }) }}>Replace local data</Button></div>
    </Dialog>
  </div>
}
