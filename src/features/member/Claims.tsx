import { claimMember, claimPolicyId, contractById } from '../../data/policies'
import { useMemberPolicy } from './policySelection'
import { ReimbursementForm } from './ReimbursementForm'
import { householdOf } from '../business/model'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowUpRight, ClipboardList, Download, FileUp, LifeBuoy, Search, TriangleAlert } from 'lucide-react'
import { Badge, Button, EmptyState, InputField, SearchInput, Select } from '../../components/ui'
import { benefitById, claimStatuses, formatDate, isPendingClaim, money, providerById } from '../../data/memberData'
import type { ClaimStatus } from '../../data/memberTypes'
import { Cora } from '../guidance/Cora'
import { useMyCare } from '../../stores/member'
import { Back, MemberTitle, RecordMissing, Status, Timeline, downloadDocument, my } from './shared'

const nextStep: Record<ClaimStatus, string> = {
  Submitted: 'Follow the timeline for the next sample review update.',
  'Under Review': 'Check this timeline for updates to the sample review.',
  'More Information Required': 'Add demo metadata for the requested receipt.',
  Approved: 'Review the sample approved amount and watch the timeline for payment updates.',
  Rejected: 'View the sample outcome and create a demo support request if you have questions.',
  'Payment Processing': 'Review the status in this timeline. This demo does not send payments.',
  Settled: 'Download the demo claim statement for your records.',
  Returned: 'The claims department is reviewing a written requirement.',
  Cancelled: 'This claim has been closed.',
  'Payment On Hold': 'Settlement is on hold. Check the timeline for the next update.',
  'Payment Being Redone': 'A new payment attempt is being prepared.',
}

export function Claims() {
  const claims = useMyCare(state => state.claims)
  const { contract, people } = useMemberPolicy()
  const [params, setParams] = useSearchParams()
  const setFormOpen = (open: boolean) => {
    const next = new URLSearchParams(params)
    if (open) next.set('new', '1')
    else next.delete('new')
    setParams(next, { replace: true })
  }
  const records = claims.filter(claim => claimPolicyId(claim) === contract.id && people.some(person => person.id === claim.memberId))
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('')
  const [stage, setStage] = useState('')
  const [date, setDate] = useState('')
  const [patient, setPatient] = useState('')
  const results = records.filter((record) => (!date || record.submittedAt.startsWith(date)) && (!patient || patient === record.memberId) && (!stage || (stage === 'Submitted') === isPendingClaim(record)) && (!status || record.status === status) && record.id.toLowerCase().includes(query.trim().toLowerCase())).sort((a, b) => b.submittedAt.localeCompare(a.submittedAt))

  return <><MemberTitle title="My Claims" description="Follow reimbursement and claim activity for your household." action={<div className="my-actions"><Button onClick={() => setFormOpen(true)}>Add claim</Button><Link to={my('requests')} className="button button--secondary">My Care Requests</Link></div>} />
    {params.get('new') === '1' && <ReimbursementForm key={contract.id} contract={contract} people={people} onCancel={() => setFormOpen(false)}/>}
    <div className="my-claims-summary" aria-label="Claim totals">
      <div><span className="my-avatar my-avatar--mint"><ClipboardList size={22}/></span><span><strong>{records.length}</strong><small>Total claims</small></span></div>
      <div><span className="my-avatar my-avatar--sky"><FileUp size={22}/></span><span><strong>{records.filter(isPendingClaim).length}</strong><small>In progress</small></span></div>
      <div><span className="my-avatar my-avatar--amber"><TriangleAlert size={22}/></span><span><strong>{records.filter((claim) => claim.missing).length}</strong><small>Need a document</small></span></div>
    </div>
    <div className="my-panel my-claim-filters"><Select label="Claim section" value={stage} onChange={event => setStage(event.target.value)}><option value="">All claims</option><option>Submitted</option><option>Processed</option></Select><SearchInput label="Search claim reference" placeholder="Search claim reference" value={query} onChange={(event) => setQuery(event.target.value)} /><Select label="Claim status" value={status} onChange={(event) => setStatus(event.target.value)}><option value="">All statuses</option>{claimStatuses.map((value) => <option key={value}>{value}</option>)}</Select><InputField label="Submission date" type="date" value={date} onChange={event => setDate(event.target.value)}/><Select label="Claim patient" value={patient} onChange={event => setPatient(event.target.value)}><option value="">All patients</option>{people.map(person => <option key={person.id} value={person.id}>{person.name}</option>)}</Select></div>
    <p className="my-result-count" role="status">{results.length} {results.length === 1 ? 'claim' : 'claims'} found</p>
    {results.length ? <div className="my-stack">{results.map((claim) => <article className="my-panel my-claim-row" key={claim.id}>
      <div><p className="my-eyebrow">{claim.id} · {formatDate(claim.submittedAt)}</p><h2>{claim.type}</h2><p>{people.find(person => person.id === claim.memberId)?.name} · {providerById(claim.providerId)?.name ?? 'No provider linked'}</p></div>
      <div className="my-claim-amount"><span>Requested</span><strong>{money(claim.requested)}</strong>{claim.approved !== undefined && <small>{money(claim.approved)} approved</small>}</div>
      <div className="my-claim-row-end"><Status status={claim.status}/><Link className="my-text-link" aria-label={`View claim ${claim.id}`} to={my('claims/' + claim.id)}>View claim <ArrowUpRight size={15}/></Link></div>
    </article>)}</div> : <div className="my-panel"><EmptyState icon={<Search/>} title="No matching claims"><p>Try another reference or status.</p><Button variant="secondary" onClick={() => { setQuery(''); setStatus(''); setStage(''); setDate(''); setPatient('') }}>Clear filters</Button></EmptyState></div>}
  </>
}

export function ClaimDetail({ id }: { id: string }) {
  const { claims, documents, attachReceipt, covered } = useMyCare()
  const [file, setFile] = useState<File | null>(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const claim = claims.find(record => record.id === id)
  const person = claim && claimMember(claim, householdOf(covered))
  const contract = claim && contractById(claimPolicyId(claim))
  if (!claim || !person || !contract) return <RecordMissing back={my('claims')} label="My Claims" />

  function upload(event: React.FormEvent) {
    event.preventDefault()
    if (!file) { setError('Choose a sample PDF, PNG or JPEG.'); return }
    const format = ({ 'application/pdf': 'PDF', 'image/png': 'PNG', 'image/jpeg': 'JPEG' } as Record<string, string>)[file.type]
    if (!format || !file.size || file.size > 8 * 1024 * 1024) { setError('Choose a non-empty PDF, PNG or JPEG of up to 8 MB.'); return }
    if (!attachReceipt(id, { bytes: file.size, format })) { setError('This claim has no open receipt request. Refresh to see its current status.'); return }
    setFile(null)
    setError('')
    setNotice('Receipt metadata received. The claim is now Under Review.')
  }

  return <><Back to={my('claims')}>My Claims</Back><MemberTitle title={claim.id} description={`${claim.type} · ${person.name} · Submitted ${formatDate(claim.submittedAt)}`} action={<div className="my-actions"><Status status={claim.status}/>{claim.missing && <a className="my-text-link" href="#claim-next-step">Go to receipt upload <ArrowUpRight size={15}/></a>}</div>} />
    {notice && <div className="my-success-note priority-heading" role="status"><p>{notice}</p><Cora mood="success"/></div>}
    <div className="my-split">
      <div className="my-stack">
        <section className="my-panel"><h2>Claim timeline</h2><Timeline events={claim.events}/></section>
        <section className="my-panel"><h2>Associated documents</h2><div className="my-document-list">{documents.filter((record) => record.claimId === id).map((record) => <div key={record.id}><span><strong>{record.title}</strong><small>{formatDate(record.date)}{record.file && ` · ${record.file.format} · ${record.file.bytes} bytes`}</small></span><Button variant="secondary" aria-label={`Download ${record.title}`} onClick={() => downloadDocument(record)}><Download size={16}/> Download</Button></div>)}</div></section>
      </div>
      <aside className="my-stack">
        <section className="my-panel my-anchor" id="claim-next-step" tabIndex={-1}><h2>Next step</h2><p>{nextStep[claim.status]}</p>
          {claim.missing && <form className="my-upload" onSubmit={upload}><Badge tone="warning">{claim.missing.label} requested</Badge><label className="field">Choose a sample receipt<input type="file" accept="application/pdf,image/png,image/jpeg" onChange={(event) => { setFile(event.target.files?.[0] ?? null); setError('') }}/></label><p>Only format and size are saved locally. Use a synthetic sample file.</p>{error && <p className="my-error" role="alert">{error}</p>}<Button type="submit"><FileUp size={17}/> Upload missing document</Button></form>}
          <Link className="my-text-link" to={my('support?topic=Claim+help&claim=' + claim.id)}><LifeBuoy size={17}/> Get help with this claim</Link>
        </section>
        <section className="my-panel"><h2>Claim details</h2><dl className="my-facts">
          <div><dt>Current version</dt><dd>{claim.version ?? 1}</dd></div><div><dt>Requested amount</dt><dd>{money(claim.requested)}</dd></div>
          {claim.payment && <div><dt>Settlement reference</dt><dd>{claim.payment.reference} · {formatDate(claim.payment.recordedAt)}</dd></div>}
          <div><dt>Approved amount</dt><dd>{claim.approved !== undefined ? money(claim.approved) : 'Not available'}</dd></div>
          <div><dt>Provider</dt><dd>{providerById(claim.providerId)?.name ?? 'No provider linked'}</dd></div>
          <div><dt>Policy and benefit</dt><dd>{contract.id} · {contract.plan.name} · {benefitById(claim.benefit).name}</dd></div>
        </dl>{claim.priorVersions?.map(version => <details key={version.version}><summary>Version {version.version} · {version.status}</summary><p>{money(version.requested)} requested</p></details>)}
        <Link className="my-text-link" to={my('coverage?policy=' + contract.id + '&member=' + claim.memberId)}>View my coverage</Link></section>
      </aside>
    </div>
  </>
}
