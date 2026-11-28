import { Link } from 'react-router-dom'
import { Activity, ArrowUpRight, ChevronDown, HeartHandshake, Network } from 'lucide-react'
import { motion } from 'motion/react'
import { roles, routes } from '../data/roles'
import { Brand } from '../components/layout/Brand'
import { SectionHeading, ThemeToggle } from '../components/ui'
import { useDemo } from '../stores/demo'

export function PublicHeader({ login = false }: { login?: boolean }) {
  const activeRole = useDemo((state) => state.activeRole)
  return <header className="public-header">
    <div className="site-wrap header-inner">
      <Brand />
      {!login && <nav aria-label="Home navigation" className="public-links"><a href="#ecosystem">Ecosystem</a><a href="#portals">Portals</a></nav>}
      <div className="header-actions"><ThemeToggle />{!login && <Link className="button button--secondary header-demo" to={activeRole ? routes.portal(activeRole) : routes.login()}>{activeRole ? 'Resume workspace' : 'Workspace access'}<ArrowUpRight size={15} /></Link>}</div>
    </div>
  </header>
}

function Ecosystem() {
  return <div className="ecosystem" aria-label="CrescentCare connects employers, insurers, operations, members and providers" role="img">
    <div className="orbit orbit--outer" /><div className="orbit orbit--middle" /><div className="orbit orbit--inner" />
    <div className="orbit-axis orbit-axis--horizontal" /><div className="orbit-axis orbit-axis--vertical" />
    <i className="constellation-dot dot-one" /><i className="constellation-dot dot-two" /><i className="constellation-dot dot-three" /><i className="constellation-dot dot-four" />
    <motion.div className="orbit-core" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: .28 }}><img src="/crescent.svg" alt="" /><span>CrescentCare</span></motion.div>
    {roles.map(({ id, short, icon: Icon }) => <div className={`orbit-node role-${id}`} key={id}><Icon size={17} /><span>{short}</span></div>)}
  </div>
}

export function Entry() {
  const select = useDemo((state) => state.select)
  return <>
    <PublicHeader />
    <main id="main-content" className="site-wrap">
      <section className="hero" id="ecosystem" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="hero-kicker"><span /> ONE CONNECTED HEALTHCARE EXPERIENCE</p>
          <h1 id="hero-title">Healthcare,<br /> beautifully <em>connected.</em></h1>
          <p className="hero-description">One intelligent platform connecting members, employers, insurers, healthcare providers and CrescentCare operations.</p>
          <div className="hero-actions"><a className="button hero-button" href="#portals">Explore the portals <ChevronDown size={17} /></a><Link className="button button--secondary" to="/experience">Guided CEO experience</Link></div>
        </div>
        <Ecosystem />
      </section>
      <section className="portals" id="portals" aria-labelledby="portal-title">
        <SectionHeading id="portal-title" title="Choose your portal" description="Five workspaces, each designed around the people who use it." />
        <div className="role-grid">
          {roles.map(({ id, name, audience, purpose, icon: Icon }) => <Link to={routes.login(id)} onClick={() => select(id)} key={id} className={`role-card role-${id}`} aria-label={`Explore Portal: ${name}`}>
            <span className="role-icon"><Icon size={22} strokeWidth={1.8} /></span>
            <div className="role-card-copy"><p className="role-audience">{audience}</p><h3>{name}</h3><p className="role-purpose">{purpose}</p></div>
            <span className="role-link">Explore Portal <ArrowUpRight size={15} aria-hidden="true" /></span>
          </Link>)}
        </div>
      </section>
      <section aria-label="Platform highlights" className="value-grid">
        {[
          { icon: Network, title: 'Connected Healthcare', body: 'One place for the people and organizations involved in care.' },
          { icon: Activity, title: 'Actionable Intelligence', body: 'A role-specific briefing makes the next step clear.' },
          { icon: HeartHandshake, title: 'Member-First Experience', body: 'Coverage, care and requests in language members can use.' },
        ].map(({ icon: Icon, title, body }) => <article key={title}><Icon size={22} /><div><h3>{title}</h3><p>{body}</p></div></article>)}
      </section>
    </main>
    <footer className="public-footer site-wrap"><Brand /><p>Fictional records · Browser-local preview</p></footer>
  </>
}
