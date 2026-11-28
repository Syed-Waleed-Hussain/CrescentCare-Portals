import { useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Check, Sparkles } from 'lucide-react'
import { getRole, roles, routes } from '../../data/roles'
import { useDemo } from '../../stores/demo'
import { Button, Dialog } from '../../components/ui'
import { PublicHeader } from '../../pages/Entry'

export function DemoLogin() {
  const { role: requested } = useParams()
  const navigate = useNavigate()
  const { preferredRole, activeRole, select, enter, reset } = useDemo()
  const [resetOpen, setResetOpen] = useState(false)
  const role = getRole(requested ?? preferredRole) ?? roles[3]
  const Icon = role.icon
  if (requested && !getRole(requested)) return <Navigate to={routes.login()} replace />

  return <>
    <PublicHeader login />
    <main id="main-content" className="site-wrap login-page">
      <Link to={routes.home} className="back-link"><ArrowLeft size={16} /> All portals</Link>
      <div className="login-grid">
        <aside className={`login-intro role-${role.id}`}>
          <span className="login-intro-icon"><Icon size={36} strokeWidth={1.55} /></span>
          <p className="hero-kicker"><span /> CRESCENTCARE WORKSPACES</p>
          <h1>{role.name}<br /> <em>workspace.</em></h1>
          <p>{role.welcome}</p>
          <div className="login-pulse"><Sparkles size={20} /><div><strong>{role.briefing}</strong><small>Your briefing opens as soon as you enter.</small></div></div>
        </aside>
        <section className="login-form" aria-labelledby="login-heading">
          
          <h2 id="login-heading">Enter a workspace</h2>
          <p>Select a role to explore CrescentCare with synthetic sample data. No credentials are needed.</p>
          <fieldset className="login-options">
            <legend>Portal role</legend>
            {roles.map(({ id, name, icon: RoleIcon }) => <label key={id} className={`login-option role-${id}`}>
              <input type="radio" name="demo-role" checked={id === role.id} onChange={() => { select(id); navigate(routes.login(id), { replace: true }) }} />
              <span className="role-icon"><RoleIcon size={17} /></span><span>{name}</span>{id === role.id && <Check size={17} className="login-check" />}
            </label>)}
          </fieldset>
          <Button className="login-submit" onClick={() => { enter(role.id); navigate(routes.portal(role.id, 'pulse')) }}>Enter workspace <ArrowRight size={18} /></Button>
          {(preferredRole || activeRole) && <Button variant="ghost" className="reset-login" onClick={() => setResetOpen(true)}>Load Showcase Dataset</Button>}
        </section>
      </div>
      <Dialog title="Load Showcase Dataset?" id="login-reset" open={resetOpen} onClose={() => setResetOpen(false)}>
        <p>This restores the sample data and clears your saved role, Pulse history, and MyCare activity in this browser.</p>
        <div className="dialog-actions"><Button variant="secondary" onClick={() => setResetOpen(false)}>Cancel</Button><Button onClick={() => { reset(); setResetOpen(false); navigate(routes.login(), { replace: true }) }}>Replace local data</Button></div>
      </Dialog>
    </main>
  </>
}
