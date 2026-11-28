import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Badge, Button, InputField, Select, Tabs } from '../../components/ui'
import { benefitById, careOptions, formatDate, isPendingClaim, maskedId, money, providerById } from '../../data/memberData'
import type { CareRequest, Claim } from '../../data/memberTypes'
import { claimMember, claimPolicyId } from '../../data/policies'
import { useMyCare } from '../../stores/member'
import { roster } from '../business/model'

const categories = [
  { id: 'all', label: 'All Claims' },
  { id: 'paid', label: 'Paid Claims' },
  { id: 'outstanding', label: 'Outstanding Claims' },
  { id: 'rejected', label: 'Rejected Claims' },
  { id: 'requirement', label: 'Requirement Claims' },
  { id: 'preauth', label: 'Pre-Auth Claims' },
  { id: 'bills', label: 'Submitted Bills' },
] as const
type Category = typeof categories[number]['id']
type Row = { claim?: Claim; authorization?: CareRequest }

export function ProviderReports() {
  const { activeFacilityId, claims, requests, covered, encounters } = useMyCare()
  const people = roster(covered)
  const facilityName = providerById(activeFacilityId)?.name ?? 'Active facility'
  const [tab, setTab] = useState<Category>('all')
  const [query, setQuery] = useState('')
  const [diagnosis, setDiagnosis] = useState('')
  const [benefit, setBenefit] = useState('')
  const [date, setDate] = useState('')
  const facilityClaims = claims.filter(claim => claim.providerId === activeFacilityId)
  const facilityRequests = requests.filter(request => request.providerId === activeFacilityId && request.type !== 'reimbursement')
  const rows: Row[] = tab === 'preauth' ? facilityRequests.map(authorization => ({ authorization })) : facilityClaims.filter(claim => {
    if (tab === 'paid') return claim.status === 'Settled'
    if (tab === 'outstanding') return isPendingClaim(claim)
    if (tab === 'rejected') return claim.status === 'Rejected'
    if (tab === 'requirement') return claim.status === 'More Information Required'
    if (tab === 'bills') return claim.events.some(event => event.note.startsWith('Claim invoice submitted by '))
    return true
  }).map(claim => ({ claim, authorization: facilityRequests.find(request => request.id === claim.careRequestId) }))
  const items = rows.flatMap(({ claim, authorization }) => {
    if (!claim && !authorization) return []
    const id = claim?.id ?? authorization!.id
    const received = claim?.submittedAt ?? authorization!.createdAt
    const memberId = claim?.memberId ?? authorization!.memberId
    const patient = claim ? claimMember(claim, people) : people.find(person => person.id === memberId)
    const employee = patient && 'employeeId' in patient ? people.find(person => person.id === patient.employeeId) : patient
    const code = claim?.benefit ?? careOptions[authorization!.type].benefit
    const clinical = authorization?.admissionDetails
    const encounter = encounters.find(item => item.facilityId === activeFacilityId && item.claimId === id)
    const treatment = clinical?.admissionDate ?? encounter?.date
    const lookup = [id, memberId, patient?.name, employee?.name].join(' ').toLowerCase()
    if (!lookup.includes(query.trim().toLowerCase()) || (date && !received.startsWith(date)) ||
      (benefit && benefit !== code) || (diagnosis && !clinical?.initialDiagnosis.toLowerCase().includes(diagnosis.trim().toLowerCase()))) return []
    return [{ id, received, patient, employee, code, clinical, treatment, claim, status: claim?.status ?? authorization!.status }]
  }).sort((a, b) => b.received.localeCompare(a.received) || a.id.localeCompare(b.id))

  return <section className="prv-panel">
    <h2>Facility claims reports</h2><p>{facilityName} · all records shown are assigned to this facility.</p>
    <Tabs id="facility-reports" label="Report status" value={tab} onChange={setTab} options={[...categories]}>
      <div className="guide-controls">
        <InputField type="search" label="Patient or claim search" value={query} onChange={event => setQuery(event.target.value)}/>
        <InputField label="Diagnosis" value={diagnosis} onChange={event => setDiagnosis(event.target.value)}/>
        <InputField label="Received date" type="date" value={date} onChange={event => setDate(event.target.value)}/>
        <Select label="Service code" value={benefit} onChange={event => setBenefit(event.target.value)}><option value="">All services</option>{(['hospital', 'clinic', 'lab'] as const).map(code => <option key={code} value={code}>{benefitById(code).name}</option>)}</Select>
        <Button variant="secondary" onClick={() => { setQuery(''); setDate(''); setDiagnosis(''); setBenefit('') }}>Clear filters</Button>
      </div>
      <p role="status">{items.length} matching records</p>
      <div className="report-table-scroll" role="region" aria-label="Facility report rows" tabIndex={0}><table className="phase09-table">
        <thead><tr>{['Reference', 'Patient and insured', 'Service', 'Treatment', 'Received', 'Status', 'Payable', 'Paid', 'Payment reference'].map(label => <th scope="col" key={label}>{label}</th>)}</tr></thead>
        <tbody>{items.map(item => <tr key={item.id}>
          <th scope="row"><Link to={'/portal/provider/' + (item.claim ? 'claims/' : 'authorizations/') + item.id}>{item.id}</Link></th>
          <td>{item.patient?.name ?? 'Unavailable'} · {item.patient?.relation}<br/>{item.employee?.name} {item.employee && maskedId(item.employee)}</td>
          <td>{benefitById(item.code).name}{item.clinical && <><br/>{item.clinical.initialDiagnosis}</>}</td>
          <td>{item.treatment ? formatDate(item.treatment) : 'Unavailable'}</td>
          <td>{formatDate(item.received)}</td><td><Badge>{item.status}</Badge></td>
          <td>{item.claim ? money(item.claim.approved ?? 0) : '—'}</td>
          <td>{item.claim ? money(item.claim.status === 'Settled' ? item.claim.approved ?? 0 : 0) : '—'}</td>
          <td>{item.claim?.payment ? item.claim.payment.reference + ' · ' + formatDate(item.claim.payment.recordedAt) : '—'}{item.claim && <><br/>{claimPolicyId(item.claim)}</>}</td>
        </tr>)}</tbody>
      </table></div>
      {!items.length && <p>No facility records match the current filters.</p>}
    </Tabs>
  </section>
}
