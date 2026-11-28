import { policyCardNumber } from '../../data/policies'
import { useMemberPolicy } from './policySelection'
import { householdOf } from '../business/model'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { CircleHelp, Download, FileText, LifeBuoy, Search, UserRound, WalletCards } from 'lucide-react'
import { useTheme } from '../../stores/demo'
import { Badge, Button, EmptyState, InputField, SearchInput, Select } from '../../components/ui'
import { employer, formatDate, memberById, plan, primary } from '../../data/memberData'
import type { DocumentCategory, TicketType } from '../../data/memberTypes'
import { useMyCare } from '../../stores/member'
import { Avatar, Detail, MemberTitle, downloadDocument, my } from './shared'

const categories: DocumentCategory[] = ['Digital cards', 'Policy schedule', 'Coverage summary', 'Pre-authorization letters', 'Claim statements', 'Reimbursement receipts']

export function Documents() {
  const [params, setParams] = useSearchParams()
  const {documents:allDocuments,covered}=useMyCare()
  const members=householdOf(covered)
  const documents=allDocuments.filter(d=>members.some(m=>m.id===d.memberId))
  const category = params.get('category') ?? ''
  const member = params.get('member') ?? ''
  function change(key: string, value: string) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }
  const results = documents.filter((record) => (!category || record.category === category) && (!member || record.memberId === member)).sort((a, b) => b.date.localeCompare(a.date))

  return <><MemberTitle title="My Documents" description="Find and download synthetic plan, care and claim documents for your household." />
    <div className="my-panel my-claim-filters"><Select label="Document category" value={category} onChange={(event) => change('category', event.target.value)}><option value="">All categories</option>{categories.map((name) => <option key={name}>{name}</option>)}</Select><Select label="Family member" value={member} onChange={(event) => change('member', event.target.value)}><option value="">All family members</option>{members.map((person) => <option key={person.id} value={person.id}>{person.name}</option>)}</Select></div>
    <p className="my-result-count" role="status">{results.length} {results.length === 1 ? 'document' : 'documents'}</p>
    <div className="my-panel my-documents">{results.length ? <div className="my-document-list">{results.map((record) => {
      const card = record.category === 'Digital cards'
      const Icon = card ? WalletCards : FileText
      return <div key={record.id}><span className="my-avatar my-avatar--mint"><Icon size={21}/></span><span className="my-document-label"><strong>{record.title}</strong><small>{record.category} · {memberById(record.memberId)?.name} · {formatDate(record.date)}</small></span>{card ? <Link to={my('card?member=' + record.memberId)} className="button button--secondary">Open card</Link> : <Button variant="secondary" aria-label={`Download ${record.title}`} onClick={() => downloadDocument(record)}><Download size={16}/> Download</Button>}</div>
    })}</div> : <EmptyState icon={<FileText/>} title="No documents for these filters"><p>Try another category or family member.</p><Button variant="secondary" onClick={() => setParams({})}>Clear filters</Button></EmptyState>}</div>
  </>
}

const ticketTypes: TicketType[] = ['General question', 'Claim help', 'Card correction', 'Dependent addition', 'Member information']
const articles = [
  { title: 'Where do I find my digital health card?', body: 'Open My Health Card and choose a family member to view, print or copy the sample card details.', link: 'card', action: 'Open My Health Card' },
  { title: 'How do I add a receipt to a claim?', body: 'Open a claim marked More Information Required. Select a synthetic receipt to save its format and size in the demo.', link: 'claims', action: 'Open My Claims' },
  { title: 'What does pre-authorization mean?', body: 'In this demo, pre-authorization is a review before a planned admission. You can explore a seeded sample outcome in My Care Requests.', link: 'requests', action: 'Open My Care Requests' },
  { title: 'How do I request a change to my family record?', body: 'Use the support form to request a dependent addition or correction. This saves a ticket for demo review and keeps the existing policy record intact.', link: 'family', action: 'Open My Family' },
  { title: 'How do I check my remaining balance?', body: 'My Coverage shows sample benefits and limits. The demo does not contain a balance ledger.', link: 'coverage', action: 'Open My Coverage' },
]

export function Support() {
  const [params] = useSearchParams()
  const { claims:allClaims, tickets:allTickets, createTicket,covered } = useMyCare()
  const members=householdOf(covered)
  const claims=allClaims.filter(c=>members.some(m=>m.id===c.memberId))
  const tickets=allTickets.filter(t=>!t.providerId && members.some(m=>m.id===t.memberId))
  const initialClaim = claims.find((claim) => claim.id === params.get('claim'))
  const initialTopic = ticketTypes.find((topic) => topic === params.get('topic'))
  const [type, setType] = useState<TicketType>(initialClaim ? 'Claim help' : initialTopic ?? 'General question')
  const [member, setMember] = useState(initialClaim?.memberId ?? memberById(params.get('member') ?? '')?.id ?? primary.id)
  const [claimId, setClaim] = useState(initialClaim?.id ?? '')
  const [subject, setSubject] = useState('')
  const [query, setQuery] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const filtered = articles.filter((article) => `${article.title} ${article.body}`.toLowerCase().includes(query.trim().toLowerCase()))

  function submit(event: React.FormEvent) {
    event.preventDefault()
    if ((type === 'Claim help' && !claimId) || !subject.trim()) { setError('Enter a sample subject and select a claim when requesting claim help.'); return }
    const id = createTicket({ memberId: member, type, claimId: type === 'Claim help' ? claimId : undefined, subject: subject.trim().slice(0, 100) })
    if (!id) { setError('Check the family member and linked claim.'); return }
    setMessage(`${id} · Submitted for review — Demo.`)
    setSubject('')
    setError('')
  }

  return <><MemberTitle title="Support Center" description="Find an answer or create a request for this workspace."/>
    <div className="my-split my-support-grid">
      <section className="my-panel"><div className="my-panel-head"><h2>Frequently asked questions</h2><CircleHelp size={22}/></div><SearchInput label="Search help articles" placeholder="Search help articles" value={query} onChange={(event) => setQuery(event.target.value)}/>{filtered.map((article) => <Detail title={article.title} key={article.title}><p>{article.body}</p><Link className="my-text-link" to={my(article.link)}>{article.action}</Link></Detail>)}
        {!filtered.length && <EmptyState icon={<Search/>} title="No matching help articles"><p>Try another search.</p></EmptyState>}
      </section>
      <section className="my-panel"><div className="my-panel-head"><h2>Contact support</h2><LifeBuoy size={22}/></div><p>Use sample details only. Requests appear in this browser’s ticket history.</p>
        <form className="my-support-form" onSubmit={submit} noValidate>
          <Select label="Request type" value={type} onChange={(event) => { setType(event.target.value as TicketType); setError('') }}>{ticketTypes.map((topic) => <option key={topic}>{topic}</option>)}</Select>
          <Select label="Family member" value={member} onChange={(event) => { setMember(event.target.value); setClaim('') }}>{members.map((person) => <option value={person.id} key={person.id}>{person.name}</option>)}</Select>
          {type === 'Claim help' && <Select label="Linked claim" value={claimId} onChange={(event) => setClaim(event.target.value)}><option value="">Choose a claim</option>{claims.filter((claim) => claim.memberId === member).map((claim) => <option value={claim.id} key={claim.id}>{claim.id} · {claim.type}</option>)}</Select>}
          <InputField label="Sample subject" value={subject} maxLength={100} onChange={(event) => setSubject(event.target.value)}/>
          {error && <p className="my-error" role="alert">{error}</p>}
          <Button type="submit">Submit demo ticket</Button>
          {message && <p className="my-success-note" role="status">{message}</p>}
        </form>
      </section>
    </div>
    <section className="my-panel my-tickets"><h2>Ticket history</h2>{tickets.length ? <div className="my-document-list">{tickets.map((ticket) => <div key={ticket.id}><span><strong>{ticket.subject}</strong>{ticket.replies?.map(reply=><small key={reply.at}>{reply.actor??'Care team'} reply · {reply.body}</small>)}<small>{ticket.id} · {ticket.type} · {formatDate(ticket.createdAt)}{ticket.claimId && ` · ${ticket.claimId}`}</small></span><Badge tone="info">{ticket.status} — Demo.</Badge></div>)}</div> : <EmptyState icon={<LifeBuoy/>} title="No support tickets yet"><p>Submitted requests will appear here.</p></EmptyState>}</section>
  </>
}

export function Profile() {
  const { contract, people } = useMemberPolicy()
  const { preferences, setPreferences } = useMyCare()
  const { theme, toggle } = useTheme()
  return <><MemberTitle title="Profile and Settings" description="Review your profile and make MyCare feel right for you."/>
    <div className="my-split"><section className="my-panel my-family-detail"><Avatar member={primary}/><h2>{primary.name}</h2><p>{primary.relation} · {employer.name}</p><dl className="my-facts"><div><dt>Member ID</dt><dd>{primary.id}</dd></div><div><dt>Plan</dt><dd>{contract.plan.name}</dd></div><div><dt>Policy</dt><dd>{contract.kind} · {contract.id}</dd></div><div><dt>Policy period</dt><dd>{formatDate(contract.startsOn)} – {formatDate(contract.endsOn)}</dd></div></dl><Link className="my-text-link" to={my('support?topic=Member+information&member=' + primary.id)}><UserRound size={17}/> Request profile correction</Link></section>
      <section className="my-panel"><h2>People on this policy</h2>
      {people.map(person => <Detail key={person.id} title={person.name + ' · ' + person.relation}><p>{person.age} years · {contract.plan.name}</p><Link className="my-text-link" to={my('card?policy=' + contract.id + '&member=' + person.id)}>Open health card</Link><p>{policyCardNumber(contract, person)}</p></Detail>)}
      </section><section className="my-panel"><h2>Display preferences</h2><div className="my-preference"><span><strong>Appearance</strong><small>Applies across CrescentCare.</small></span><Button variant="secondary" onClick={toggle}>{theme === 'light' ? 'Use dark theme' : 'Use light theme'}</Button></div>
        <label className="my-preference"><span><strong>Recent activity on home</strong><small>Show your latest claim and care events.</small></span><input type="checkbox" checked={preferences.showActivity} onChange={(event) => setPreferences({ ...preferences, showActivity: event.target.checked })}/></label>
        <label className="my-preference"><span><strong>Informational prompts on home</strong><small>Show routine reminders in your home briefing.</small></span><input type="checkbox" checked={preferences.reminderCards} onChange={(event) => setPreferences({ ...preferences, reminderCards: event.target.checked })}/></label>
        <p className="my-muted">Preferences are saved in this browser.</p>
      </section>
    </div>
  </>
}
