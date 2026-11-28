import { policyCardNumber, type PolicyContract } from '../../data/policies'
import { useMemberPolicy } from './policySelection'
import { useMyCare } from '../../stores/member'
import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Copy, Download, Expand, FileCheck2, Hospital, Printer, ShieldCheck, Users, WalletCards } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import qrcode from 'qrcode-generator'
import { Badge, Button, Dialog, Select, Tabs, Toast } from '../../components/ui'
import { coverageActive, employer, formatDate, maskedId, money, policy, primary } from '../../data/memberData'
import type { Member } from '../../data/memberTypes'
import { Avatar, Detail, MemberTitle, Status, coverageText, downloadText, my } from './shared'

const code = qrcode(0, 'M')
code.addData('CRESCENTCARE DEMO CARD - SAMPLE ONLY')
code.make()
const qrSize = code.getModuleCount()
const qrPath = Array.from({ length: qrSize }, (_, row) => Array.from({ length: qrSize }, (_, column) => code.isDark(row, column) ? `M${column} ${row}h1v1h-1z` : '').join('')).join('')

function HealthCard({ member, contract: policy }: { member: Member; contract: PolicyContract }) {
  const { plan } = policy
  return <div className="my-health-card">
    <div className="my-card-brand"><img src="/crescent-dark.svg" alt="" width="35" height="35" /><strong>CrescentCare</strong><span>DEMO ONLY</span></div>
    <div className="my-card-person"><small>{member.relation} · Digital health card</small><h2>{member.name}</h2><p>{maskedId(member)} · {policyCardNumber(policy, member)}</p></div>
    <div className="my-card-bottom"><dl><div><dt>Plan</dt><dd>{plan.name}</dd></div><div><dt>Policy ID</dt><dd>{policy.id}</dd></div><div><dt>Valid through</dt><dd>{formatDate(policy.endsOn)}</dd></div><div><dt>Coverage</dt><dd>{coverageActive(member) ? 'Active' : 'Inactive'}</dd></div></dl>
      <figure className="my-qr"><svg viewBox={`-4 -4 ${qrSize + 8} ${qrSize + 8}`} role="img" aria-label="Demo QR code with a sample-only message"><rect x="-4" y="-4" width={qrSize + 8} height={qrSize + 8} fill="white"/><path d={qrPath} fill="#122b2d"/></svg><figcaption>Demo QR</figcaption></figure>
    </div>
  </div>
}

function useSelectedMember() {
  const [search, setSearch] = useSearchParams()
  const { contract, people: household } = useMemberPolicy()
  const member = household.find(person => person.id === search.get('member')) ?? household.find(person => person.id === primary.id) ?? household[0]
  return { member, household, contract, select: (id: string) => {
    const params = new URLSearchParams(search)
    params.set('member', id)
    setSearch(params, { replace: true, preventScrollReset: true })
  } }
}

export function Wallet() {
  const { member, household, contract, select } = useSelectedMember()
  const legacy = contract.id === policy.id
  const version=useMyCare(s=>s.cardVersions[member?.id])
  const startWork=useMyCare(s=>s.startWork)
  const [expanded, setExpanded] = useState(false)
  const [notice, setNotice] = useState('')
  const timeout = useRef<number | undefined>(undefined)
  const reduced = useReducedMotion()
  useEffect(() => () => window.clearTimeout(timeout.current), [])

  if (!member) return <MemberTitle title="My Health Card" description="No people are enrolled in this policy."/>
  const selected = member

  async function copy() {
    let message = 'Member ID copied'
    try { await navigator.clipboard.writeText(selected.id) }
    catch { message = 'Clipboard unavailable. Select the demo ID in Card details.' }
    setNotice(message)
    window.clearTimeout(timeout.current)
    timeout.current = window.setTimeout(() => setNotice(''), 3200)
  }

  return <><MemberTitle title="My Health Card" description="Your household’s digital cards, together in one place." />
    <section className="my-panel my-wallet">
      <Tabs id="wallet" label="Family health cards" options={household.map(({ id, name }) => ({ id, label: name.split(' ')[0] }))} value={member.id} onChange={select}>
        <div className="my-wallet-layout">
          <motion.div key={member.id} initial={{ opacity: reduced ? 1 : .4, y: reduced ? 0 : 5 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .2 }} className="my-print-card"><HealthCard member={member} contract={contract}/><p className="my-print-note">Synthetic demo card. For demonstration only.</p></motion.div>
          <div className="my-wallet-actions"><div className="my-eyebrow"><WalletCards size={16}/> Card actions</div><p>Use these sample cards to explore the wallet. The QR code carries a generic demo message.</p>
            <Button variant="secondary" onClick={() => setExpanded(true)}><Expand size={17} /> Expand card</Button>
            <Button variant="secondary" onClick={copy}><Copy size={17} /> Copy member ID</Button>
            <Button variant="secondary" onClick={() => window.print()}><Printer size={17} /> Print or save as PDF</Button>
          </div>
        </div>
        {legacy && <div className="my-card-reissue"><p>Card version {version?.version??1}{version&&' · '+formatDate(version.at)}</p><Button variant="secondary" onClick={()=>setNotice(startWork('Card','Card reissue · '+member.name,[],undefined,{memberId:member.id})||'Demo reissue request submitted to TPA.')}>Request card reissue</Button></div>}
        <Detail title="Card details"><dl className="my-facts"><div><dt>Member ID</dt><dd>{member.id}</dd></div><div><dt>Employer</dt><dd>{employer.name}</dd></div><div><dt>Health code</dt><dd>{policyCardNumber(contract, member)}</dd></div><div><dt>Policy period</dt><dd>{formatDate(contract.startsOn)} – {formatDate(contract.endsOn)}</dd></div></dl><Link className="my-text-link" to={my('support?topic=Card+correction&member=' + member.id)}>Request a card correction</Link></Detail>
      </Tabs>
    </section>
    <Dialog id="health-card-expanded" title="Expanded health card" open={expanded} onClose={() => setExpanded(false)}><HealthCard member={member} contract={contract}/></Dialog>
    <Toast message={notice} />
  </>
}

export function Coverage() {
  const { member, household, contract, select } = useSelectedMember()
  const { plan } = contract
  if (!member) return <MemberTitle title="My Coverage" description="No people are enrolled in this policy."/>
  return <><MemberTitle title="My Coverage" description="See what your plan includes, which limits apply, and when a review is required." action={<Button variant="secondary" onClick={() => downloadText(contract.id === policy.id ? 'crescentcare-essential-coverage-summary-demo.txt' : contract.id + '-coverage-preview.txt', contract.id === policy.id ? coverageText() : ['CrescentCare Preview Environment', contract.id + ' · ' + contract.kind, ...plan.benefits.map(b => b.name + ' · ' + money(b.amount) + ' ' + b.unit)].join('\n'))}><Download size={17} /> Download summary</Button>} />
    <div className="my-panel my-coverage-banner">
      <div className="my-coverage-main"><span className="my-avatar my-avatar--mint"><ShieldCheck size={25}/></span><div><p className="my-eyebrow">{employer.name} · Corporate policy</p><h2>{plan.name} plan</h2><p>{contract.id} · {formatDate(contract.startsOn)} – {formatDate(contract.endsOn)}</p></div><Status status={coverageActive(member) ? 'Active' : 'Inactive'} /></div>
      <Select label="View coverage for" value={member.id} onChange={(event) => select(event.target.value)}>{household.map((person) => <option key={person.id} value={person.id}>{person.name} ({person.relation})</option>)}</Select>
    </div>
    <div className="my-split">
      <section className="my-panel" aria-labelledby="my-benefits"><div className="my-panel-head"><h2 id="my-benefits">Your plan benefits</h2><Hospital size={22} /></div>
        {plan.benefits.map((benefit) => <div className="my-benefit" key={benefit.id}><div><h3>{benefit.name}</h3><strong>{money(benefit.amount)}</strong><span> {benefit.unit}</span></div><p>{benefit.description}</p><Detail title="What does this mean?"><p>{benefit.requirement}</p></Detail></div>)}
      </section>
      <aside className="my-stack">
        <section className="my-panel"><div className="my-panel-head"><h2>Family coverage</h2><Users size={21} /></div><p>{household.filter((person) => coverageActive(person)).length} people are covered by this policy.</p><Link className="my-text-link" to={my('family')}>See covered family members</Link></section>
        <section className="my-panel"><div className="my-panel-head"><h2>Limits and conditions</h2><FileCheck2 size={21} /></div><p><Link className="my-text-link" to={my('utilization')}>Review benefit utilization and remaining balances</Link></p><Detail title="Approvals and exclusions"><p>Scheduled admissions require demo review. Non-covered items and charges above a stated limit are excluded in this sample scenario. The directory labels sample network participation separately.</p></Detail></section>
      </aside>
    </div>
  </>
}

export function Family() {
  const { member, household, contract, select } = useSelectedMember()
  const { plan } = contract
  if (!member) return <MemberTitle title="My Family" description="No people are enrolled in this policy."/>
  return <><MemberTitle title="My Family" description="See the people on your plan and manage requests about their information." action={<Link className="button button--secondary" to={my('support?topic=Dependent+addition')}>Request dependent addition</Link>} />
    <div className="my-split my-family-layout">
      <section className="my-panel"><div className="my-panel-head"><h2>Covered household</h2><Badge tone="success">{household.filter((person) => coverageActive(person)).length} active</Badge></div>
        <div className="my-family-list" role="group" aria-label="Select a family member">{household.map((person) => <button key={person.id} type="button" aria-pressed={member.id === person.id} onClick={() => select(person.id)}><Avatar member={person} /><span><strong>{person.name}</strong><small>{person.relation}</small></span><Status status={coverageActive(person) ? 'Active' : 'Inactive'} /></button>)}</div>
      </section>
      <section className="my-panel my-family-detail" key={member.id} aria-label="Selected family member"><Avatar member={member} /><h2>{member.name}</h2><p>{member.relation} · Age {member.age}</p>
        <dl className="my-facts"><div><dt>Plan</dt><dd>{plan.name}</dd></div><div><dt>Coverage</dt><dd><Status status={coverageActive(member) ? 'Active' : 'Inactive'} /></dd></div></dl>
        <div className="my-actions"><Link className="button button--primary" to={my('card?member=' + member.id)}>View digital card</Link><Link className="button button--secondary" to={my('support?topic=Member+information&member=' + member.id)}>Report incorrect information</Link><Link className="my-text-link" to={my('support?topic=Card+correction&member=' + member.id)}>Request card correction</Link></div>
      </section>
    </div>
  </>
}
