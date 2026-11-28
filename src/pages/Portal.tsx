import { lazy, Suspense } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, Sparkles } from 'lucide-react'
import { Workspace } from '../components/layout/Workspace'
import { Badge, EmptyState, SectionHeading, Skeleton, StatCard } from '../components/ui'
import { coreNavigation, guidanceNavigation, getRole, routes } from '../data/roles'
import type { Role } from '../data/roles'
import { useDemo } from '../stores/demo'

const FundingDesk = lazy(() => import('../features/business/FundingDesk').then(({ FundingDesk }) => ({ default: FundingDesk })))
const Guide = lazy(() => import('../features/guidance/Guide').then(({ Guide }) => ({ default: Guide })))
const AboutEnvironment = lazy(() => import('../features/guidance/Guide').then(({ AboutEnvironment }) => ({ default: AboutEnvironment })))
const Pulse = lazy(() => import('../components/pulse/Pulse').then(({ Pulse }) => ({ default: Pulse })))
const Business = lazy(() => import('../features/business/Business'))
const Operations = lazy(() => import('../features/operations/Operations'))
const MemberScreen = lazy(() => import('../features/member/MemberScreen').then(({ MemberScreen }) => ({ default: MemberScreen })))
const ProviderScreen = lazy(() => import('../features/provider/ProviderScreen'))

function Overview({ role }: { role: Role }) {
  return <>
    <header className="workspace-title"><p>{role.name} workspace</p><h1>Workspace overview</h1><div>{role.welcome}</div></header>
    <div className="stat-grid">{role.metrics.map((metric) => <StatCard key={metric.label} {...metric} />)}</div>
    <div className="overview-pulse"><span className="pulse-orb"><Sparkles size={24} /></span><div><h2>{role.briefing}</h2><p>See current updates and recommended next steps for this demo role.</p></div><Link className="button button--primary" to={routes.portal(role.id, 'pulse')}>Open briefing <ArrowRight size={16} /></Link></div>
    <section aria-labelledby="workspace-sections" className="overview-sections"><SectionHeading id="workspace-sections" title="Explore the workspace" description="Preview what each section is designed to support." />
      <div className="preview-grid">{role.sections.map(({ id, name, icon: Icon, description }) => <Link key={id} className={`preview-card role-${role.id}`} to={routes.portal(role.id, id)}><span className="role-icon"><Icon size={21} /></span><div><h3>{name}</h3><p>{description}</p></div><ArrowUpRight size={16} /></Link>)}</div>
    </section>
  </>
}

export function Portal() {
  const { role: roleId, section: sectionId, record } = useParams()
  const role = getRole(roleId)
  const activeRole = useDemo((state) => state.activeRole)
  if (!role) return <Navigate to={routes.home} replace />
  if (activeRole !== role.id) return <Navigate to={routes.login(role.id)} replace />

  const section = guidanceNavigation.find(item => item.id === sectionId) ?? coreNavigation.find((item) => item.id === sectionId) ?? role.sections.find((item) => item.id === sectionId)
  if (sectionId && !section) return <Navigate to={routes.portal(role.id)} replace />
  if (record && role.id !== 'hr' && role.id !== 'insurance' && role.id !== 'operations' && role.id !== 'provider' && (role.id !== 'member' || !['find-care', 'need-care', 'requests', 'claims'].includes(sectionId ?? ''))) return <Navigate to={routes.portal(role.id, sectionId)} replace />
  const Icon = section?.icon
  return <Workspace key={role.id} role={role} section={section}>
    {sectionId === 'funding' || sectionId === 'bridge' ? <Suspense fallback={<Skeleton label="Loading funding workspace"/>}><FundingDesk key={role.id} finance={sectionId === 'bridge'}/></Suspense> : sectionId === 'guide' ? <Suspense fallback={<Skeleton label="Loading guide"/>}><Guide key={role.id} role={role}/></Suspense> : sectionId === 'about' ? <Suspense fallback={<Skeleton label="Loading environment details"/>}><AboutEnvironment/></Suspense> : sectionId === 'pulse' ? <Suspense fallback={<Skeleton label="Loading Pulse"/>}><Pulse key={role.id} role={role} /></Suspense> : role.id === 'hr' || role.id === 'insurance' ? <Suspense fallback={<Skeleton label="Loading workspace"/>}><Business key={role.id+'/'+sectionId+'/'+record} role={role.id} section={sectionId} record={record}/></Suspense> : role.id === 'operations' ? <Suspense fallback={<Skeleton label="Loading operations"/>}><Operations key={(sectionId??'home')+(record??'')} section={sectionId} record={record}/></Suspense> : role.id === 'member' ? <Suspense fallback={<Skeleton label="Loading MyCare" />}><MemberScreen section={sectionId} record={record} /></Suspense> : role.id === 'provider' ? <Suspense fallback={<Skeleton label="Loading provider" />}><ProviderScreen key={(sectionId??'home')+(record??'')} section={sectionId} record={record} /></Suspense> : section && Icon ? <>
      <header className="workspace-title"><p>{role.name} workspace</p><h1>{section.name}</h1><div>{section.description}</div></header>
      <div className="section-placeholder">
        <Badge tone="info">Phase 01 preview</Badge>
        <EmptyState icon={<Icon size={28} />} title="Workspace preview"><p>Detailed workflows for {section.name.toLowerCase()} are planned for future phases.</p><Link className="button button--secondary" to={routes.portal(role.id)}>Back to overview</Link></EmptyState>
      </div>
    </> : <Overview role={role} />}
  </Workspace>
}
