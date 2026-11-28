import { claimPolicyId } from '../../data/policies'
import { useMemberPolicy } from './policySelection'
import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, CircleHelp, ClipboardList, HeartHandshake, MapPin, ShieldCheck, Sparkles, WalletCards } from 'lucide-react'
import { Badge } from '../../components/ui'
import { careOptions, coverageActive, formatDate, isPendingClaim, policy, primary } from '../../data/memberData'
import { useDemo } from '../../stores/demo'
import { useMyCare } from '../../stores/member'
import { deriveMemberAlerts } from './memberPulse'
import { Avatar, my } from './shared'

function CareArt() { return <img className="my-hero-art" src="/care-engraving.svg" alt="" /> }

const shortcuts = [
  { section: 'card', label: 'Show my card', icon: WalletCards, tone: 'mint' },
  { section: 'find-care', label: 'Find a hospital', icon: MapPin, tone: 'sky' },
  { section: 'coverage', label: 'Check coverage', icon: ShieldCheck, tone: 'amber' },
  { section: 'claims', label: 'Track a claim', icon: ClipboardList, tone: 'rose' },
]

export function Home() {
  const { claims:allClaims, requests:allRequests, preferences } = useMyCare()
  const { contract, people: household } = useMemberPolicy()
  const { plan } = contract
  const isLegacy = contract.id === policy.id
  const claims=allClaims.filter(c => claimPolicyId(c) === contract.id && household.some(m => m.id === c.memberId))
  const requests=allRequests.filter(r => isLegacy && household.some(m => m.id === r.memberId))
  const dispositions = useDemo((state) => state.dispositions)
  const remaining = deriveMemberAlerts({ claims, requests }).filter((alert) => !dispositions[alert.id])
  const visible = remaining.filter((alert) => preferences.reminderCards || alert.severity !== 'information')
  const next = visible[0]
  const pending = claims.filter(isPendingClaim).length
  const missing = claims.filter((claim) => claim.missing).length
  const active = household.some(person => coverageActive(person))
  const activity = [
    ...claims.flatMap((claim) => claim.events.slice(-1).map((event) => ({ ...event, key: claim.id, path: 'claims/' + claim.id, member: claim.memberId }))),
    ...requests.flatMap((request) => request.events.slice(-1).map((event) => ({ ...event, key: request.id, path: 'requests/' + request.id, member: request.memberId }))),
  ].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 3)

  return <div className="my-home">
    <section className="my-hero" aria-labelledby="my-home-heading">
      <CareArt />

      <div className="my-hero-copy"><p className="my-hero-label">MYCARE BY CRESCENTCARE</p>
        <h1 id="my-home-heading">Good morning,<br />{primary.name.split(' ')[0]}.</h1>
        <p>{active ? 'Your health coverage is active.' : 'Your coverage needs attention. Open My Coverage for details.'}</p>
        <div className="my-hero-policy"><ShieldCheck size={18} /> <span>{contract.kind} · {plan.name} · Valid through {formatDate(contract.endsOn)}</span></div>
        <div className="my-hero-actions"><Link className="button my-hero-action" to={my(isLegacy ? 'need-care' : 'claims?new=1')}><HeartHandshake size={19} /> {isLegacy ? 'I Need Care' : 'Start a reimbursement'}</Link><Link className="button my-hero-secondary" to={my('card')}><WalletCards size={18} /> Health card</Link></div>
      </div>
      <Link to={my('card')} className="my-hero-wallet" aria-label="Open your digital wallet"><span><WalletCards size={20}/> MyCare wallet</span><strong>{household.find(m=>m.id===primary.id)?.name??primary.name}</strong><small>{plan.name} · {active?'Coverage active':'Review coverage'}</small></Link>
    </section>
    <section className="my-shortcuts" aria-label="Quick actions">{shortcuts.map(({ section, label, icon: Icon, tone }) => <Link key={section} to={my(section === 'find-care' ? 'find-care?type=Hospital' : section)}><span className={`my-avatar my-avatar--${tone}`}><Icon size={19} /></span><strong>{label}</strong><ArrowUpRight size={15} aria-hidden="true" /></Link>)}</section>
    <div className="my-home-grid">
      <section className="my-panel my-home-briefing" aria-labelledby="home-briefing">
        <div className="my-panel-head"><div><p className="my-eyebrow"><Sparkles size={14} /> CrescentCare Pulse</p><h2 id="home-briefing">Your Care Briefing</h2></div><Badge tone={missing ? 'warning' : 'success'}>{missing ? 'Action needed' : 'All Clear'}</Badge></div>
        <div className="my-briefing-summary"><span><strong>{pending}</strong> pending {pending === 1 ? 'claim' : 'claims'}</span><span><strong>{missing}</strong> missing {missing === 1 ? 'document' : 'documents'}</span></div>
        {next ? <div className="my-briefing-next"><h3>{next.title}</h3><p>{next.summary}</p><Link to={my(next.target)} className="my-text-link">{next.action}<ArrowRight size={16} /></Link></div> : <p className="my-muted">You’re caught up on briefing updates.</p>}
        <Link to={my('pulse')} className="my-text-link">Open full briefing <ArrowUpRight size={15} /></Link>
      </section>
      <section className="my-panel" aria-labelledby="home-family"><div className="my-panel-head"><div><p className="my-eyebrow">Your household</p><h2 id="home-family">My Family</h2></div><Link className="my-text-link" to={my('family')}>View family <ArrowUpRight size={15} /></Link></div>
        <ul className="my-family-mini">{household.map((member) => <li key={member.id}><Avatar member={member} /><span><strong>{member.name}</strong><small>{member.relation}</small></span><Badge tone={coverageActive(member) ? 'success' : 'neutral'}>{coverageActive(member) ? 'Active' : 'Inactive'}</Badge></li>)}</ul>
      </section>
      {preferences.showActivity && <section className="my-panel" aria-labelledby="home-activity"><div className="my-panel-head"><h2 id="home-activity">Recent activity</h2><Link className="my-text-link" to={my('requests')}>Care requests <ArrowUpRight size={15} /></Link></div>
        <ol className="my-activity">{activity.map((event) => <li key={event.key}><Link to={my(event.path)}><span><strong>{event.label}</strong><small>{event.key} · {household.find(person => person.id === event.member)?.name}</small></span><time dateTime={event.at}>{formatDate(event.at)}</time></Link></li>)}</ol>
      </section>}
      <section className="my-panel my-support-callout" aria-labelledby="home-support"><CircleHelp size={28} /><h2 id="home-support">Need a hand?</h2><p>Find answers about your health card, requests, and claims.</p><Link className="button button--secondary" to={my('support')}>Visit Support Center</Link></section>
    </div>
  </div>
}
