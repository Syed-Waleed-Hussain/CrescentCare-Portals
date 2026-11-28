import { Link } from 'react-router-dom'
import { Badge } from '../../components/ui'
import { demoDate, formatDate, money, providerById } from '../../data/memberData'
import { claimPolicyId, contracts } from '../../data/policies'
import type { Claim } from '../../data/memberTypes'
import { ledger, partner, type Work } from './model'

const assigned = contracts.filter(contract => contract.insurerId === partner.id)
const claimLink = (id: string) => '/portal/insurance/claims/' + id

export function PartnerBrief({ section, claims, work }: { section: string; claims: Claim[]; work: Work[] }) {
  const totals = ledger(claims)
  const reviews = work.filter(row => row.partnerId === partner.id)
  if (['portfolio', 'accounts', 'policies', 'renewals'].includes(section)) return <section className="ops-panel">
    <h2>{section === 'renewals' ? 'Renewal planning scenarios' : 'Assigned contracts'}</h2>
    {section === 'renewals' && <p>Annual planning estimate uses the recorded claims per elapsed policy day. The high-use scenario assumes 15% higher demand.</p>}
    <div className="guide-directory">{assigned.map(contract => {
      const rows = claims.filter(claim => claimPolicyId(claim) === contract.id)
      const elapsed = Math.max(1, (Date.parse(demoDate) - Date.parse(contract.startsOn)) / 86400000 + 1)
      const annual = ledger(rows).requested * 365 / elapsed
      return <article className="guide-card" key={contract.id}><Badge tone="info">{contract.kind}</Badge><h3>{contract.plan.name}</h3><p>{contract.id} · Through {formatDate(contract.endsOn)}</p>
        <p>{rows.length} recorded claims · {money(ledger(rows).requested)} requested</p>
        {section === 'renewals' ? <p>Annual base {money(Math.round(annual))} · High use {money(Math.round(annual * 1.15))}</p> :
          <p>{contract.plan.benefits.map(benefit => benefit.name).join(' · ')} · {contract.limitBasis} limits</p>}</article>
    })}</div></section>
  if (section === 'activity') return <section className="ops-panel"><h2>Decision timeline</h2>{reviews.flatMap(row => row.events.map((event,index) => ({row,event,index}))).sort((a,b) => b.event.at.localeCompare(a.event.at)).slice(0,12).map(({row,event,index}) =>
    <article className="ops-event" key={row.id + index}><Badge>{event.status}</Badge> <strong>{row.subject}</strong><p>{event.body}</p><small>{formatDate(event.at)} · {event.actor}</small></article>)}</section>
  if (section === 'claims' || section === 'finance' || section === 'network') {
    const groups = [...new Set(claims.map(c => c.providerId))].map(id => ({id, ...ledger(claims.filter(c => c.providerId === id))})).sort((a,b) => b.requested - a.requested)
    return <section className="ops-panel"><h2>Largest sources of billed care</h2>{groups.slice(0,4).map(g => <div className="ops-bar" key={g.id}><span>{providerById(g.id)?.name ?? 'Member reimbursement'} <b>{money(g.requested)}</b></span><meter aria-label="Share of requested value" value={g.requested} max={totals.requested || 1}/></div>)}</section>
  }
  if (section === 'reports') return <section className="ops-panel"><h2>Claims oversight extract</h2><p>{claims.length} assigned cases · Includes policy, requested amount, approved amount and review status.</p><a download="harbor-claims.csv" href={'data:text/csv;charset=utf-8,' + encodeURIComponent(['Claim,Policy,Requested PKR,Approved PKR,Status', ...claims.map(c => [c.id,claimPolicyId(c),c.requested,c.approved,c.status].join(','))].join('\n'))}>Download claims register</a></section>
  if (section === 'settings') return <section className="ops-panel"><h2>Review responsibilities</h2><dl><dt>Partner Reviewer</dt><dd>Checks approved amounts and proposes funding.</dd><dt>Partner Admin</dt><dd>Authorizes pool allocations and requests bridge funding.</dd><dt>Partner Viewer</dt><dd>Inspects the ledger and decision history.</dd></dl><Link to="/portal/insurance/funding">Open funding workspace</Link></section>
  if (section === 'escalations' || section === 'communications') return <section className="ops-panel"><h2>Case correspondence</h2>{reviews.map(row => <article className="ops-event" key={row.id}><strong>{row.subject}</strong><p>{row.events.at(-1)?.body}</p>{row.claimId && <Link to={claimLink(row.claimId)}>Inspect {row.claimId}</Link>}</article>)}</section>
  return null
}
