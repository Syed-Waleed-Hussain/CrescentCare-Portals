import { useState } from 'react'
import { Button, InputField, Select } from '../../components/ui'
import { benefitById, claimStatuses, formatDate, money, policy, providerById, providers } from '../../data/memberData'
import type { Claim, Member } from '../../data/memberTypes'
import { claimMember, claimPolicyId, contracts, policyCardNumber, policyMembers } from '../../data/policies'
import { ledger } from './model'

function downloadUrl(rows: (string | number)[][]) {
  const cell = (value: string | number) => {
    const text = String(value)
    const safe = typeof value === 'string' && /^[\s\uFEFF]*[=+@-]/.test(text) ? "'" + text : text
    return '"' + safe.replaceAll('"', '""') + '"'
  }
  return 'data:text/csv;charset=utf-8,' + encodeURIComponent(rows.map(row => row.map(cell).join(',')).join('\r\n'))
}

export function ClaimsTrend({ claims }: { claims: Claim[] }) {
  const [range, setRange] = useState(12)
  const year = policy.startsOn.slice(0, 4)
  const months = Array.from({ length: 12 }, (_, index) => {
    const key = year + '-' + String(index + 1).padStart(2, '0')
    const submitted = claims.filter(claim => claim.submittedAt.startsWith(key))
    const paid = claims.filter(claim => claim.status === 'Settled' && claim.events.some(event => event.label === 'Settled' && event.at.startsWith(key)))
    return {
      key,
      month: new Intl.DateTimeFormat('en', { month: 'short', timeZone: 'UTC' }).format(new Date(key + '-01')),
      submitted: submitted.length,
      paid: paid.length,
      payable: ledger(submitted).approved,
      settled: ledger(paid).settled,
    }
  }).slice(-range)
  const max = Math.max(1, ...months.flatMap(month => [month.payable, month.settled]))
  return <section className="guide-panel">
    <h2>Monthly claims and payments</h2>
    <Select label="Months shown" value={range} onChange={event => setRange(Number(event.target.value))}><option value={12}>Full policy year</option><option value={6}>Last six policy months</option><option value={3}>Last three policy months</option></Select>
    {!months.some(month => month.submitted || month.paid) && <p>No claim activity in this range.</p>}
    <ul className="utilization-months">{months.map(month => <li key={month.key}>
      <span>{month.month}</span><div className="claim-trend-bars"><meter aria-label={month.month + ' payable PKR'} max={max} value={month.payable}/><meter aria-label={month.month + ' paid PKR'} max={max} value={month.settled}/></div>
      <span>{month.submitted} reported · {month.paid} paid<br/>{money(month.payable)} payable · {money(month.settled)} paid</span>
    </li>)}</ul>
  </section>
}

export function WorkforceAnalytics({ claims: allClaims, roster, authorizationCount }: { claims: Claim[]; roster: Member[]; authorizationCount: number }) {
  const [policyId, setPolicyId] = useState('')
  const claims = allClaims.filter(claim => !policyId || claimPolicyId(claim) === policyId)
  const categories = {
    'Total claims': claims.length,
    'Active policies': policyId ? 1 : contracts.length,
    'Paid claims': claims.filter(claim => claim.status === 'Settled').length,
    'Reimbursement': claims.filter(claim => claim.type === 'Reimbursement').length,
    'Pre-authorizations': authorizationCount,
    'Requirement': claims.filter(claim => claim.status === 'More Information Required').length,
    'Rejected': claims.filter(claim => claim.status === 'Rejected').length,
    'Outstanding': claims.filter(claim => claim.status === 'Approved' || claim.status === 'Payment Processing').length,
  }
  const byMember = new Map(contracts.flatMap(contract => policyMembers(contract, roster)).map(member => [member.id, member]))
  const counts = (group: (member: Member) => string) => {
    const groups = new Map<string, Set<string>>()
    const totals = new Map<string, { count: number; amount: number }>()
    for (const claim of claims) {
      const member = byMember.get(claim.memberId)
      if (!member) continue
      const label = group(member)
      if (!groups.has(label)) groups.set(label, new Set())
      groups.get(label)!.add(member.id)
      const previous = totals.get(label) ?? { count: 0, amount: 0 }
      totals.set(label, { count: previous.count + 1, amount: previous.amount + (claim.approved ?? 0) })
    }
    return [...totals].filter(([label]) => groups.get(label)!.size >= 3)
  }
  const providers = [...new Set(claims.map(claim => claim.providerId))].flatMap(id => {
    const provider = providerById(id)
    const records = claims.filter(claim => claim.providerId === id && claim.approved)
    return provider && new Set(records.map(claim => claim.memberId)).size >= 3
      ? [{ id, name: provider.name, payable: ledger(records).approved }] : []
  }).sort((a, b) => b.payable - a.payable).slice(0, 5)
  return <>
    <section className="ops-panel"><h2>Policy claims activity</h2><PolicyFilter value={policyId} onChange={setPolicyId}/><div className="ops-stats">{Object.entries(categories).map(([label, count]) => <div key={label}><small>{label}</small><strong>{count}</strong></div>)}</div></section>
    <section className="ops-panel"><h2>Policy financial analysis</h2><div className="report-table-scroll"><table className="phase09-table"><thead><tr>{['Policy', 'Claims', 'Paid', 'Outstanding', 'Reimbursement', 'Rejected', 'Requirement', 'Payable', 'Paid amount'].map(label => <th scope="col" key={label}>{label}</th>)}</tr></thead><tbody>
      {[...contracts.filter(contract => !policyId || contract.id === policyId).map(contract => ({ label: contract.kind, claims: claims.filter(claim => claimPolicyId(claim) === contract.id) })), { label: 'Total', claims }].map(row => {
        const totals = ledger(row.claims)
        return <tr key={row.label}><th scope="row">{row.label}</th><td>{row.claims.length}</td><td>{row.claims.filter(claim => claim.status === 'Settled').length}</td><td>{row.claims.filter(claim => !['Settled', 'Rejected'].includes(claim.status)).length}</td><td>{row.claims.filter(claim => claim.type === 'Reimbursement').length}</td><td>{row.claims.filter(claim => claim.status === 'Rejected').length}</td><td>{row.claims.filter(claim => claim.status === 'More Information Required').length}</td><td>{money(totals.approved)}</td><td>{money(totals.settled)}</td></tr>
      })}
    </tbody></table></div></section>
    <ClaimsTrend claims={claims}/>
    <section className="ops-panel"><h2>Aggregate claims breakdown</h2><p>Groups representing fewer than three distinct members are suppressed.</p><div className="ops-columns">
      <div><h3>Relationship</h3>{counts(member => member.relation).map(([label, total]) => <p key={label}>{label} · {total.count} claims · {money(total.amount)} payable</p>)}</div>
      <div><h3>Age group</h3>{counts(member => member.age < 18 ? 'Under 18' : member.age < 40 ? '18–39' : '40 and older').map(([label, total]) => <p key={label}>{label} · {total.count} claims · {money(total.amount)} payable</p>)}</div>
      <div><h3>Top providers by payable amount</h3>{providers.map(provider => <p key={provider.id}>{provider.name} · {money(provider.payable)}</p>)}</div>
    </div></section>
  </>
}


const templates = [
  ['OPD claim form', 'Member reference, policy, consultation date, provider, claimed PKR, invoice and prescription.'],
  ['IPD claim form', 'Member reference, policy, facility, admission and discharge dates, itemized charges and discharge summary.'],
  ['Intimation form', 'Member reference, facility, planned admission date and contact for follow-up.'],
  ['Change-of-plan form', 'Employer, employee reference, current plan, requested plan, effective date and reason.'],
  ['Add-dependent form', 'Employee reference, dependent name, relationship, date of birth and requested effective date.'],
  ['Delete-dependent form', 'Employee reference, dependent reference, effective date and requested reason.'],
]

function ReferenceDownloads() {
  return <section className="ops-panel"><h2>Reference downloads</h2><p>Fictional directory and reference templates for practice.</p><ul>
    {(['Hospital', 'Lab'] as const).map(type => <li key={type}><a download={type.toLowerCase() + '-panel.csv'} href={downloadUrl([
      ['Fictional facility', 'City', 'Contact'], ...providers.filter(provider => provider.inNetwork && provider.type === type).map(provider => [provider.name, provider.city, provider.contact]),
    ])}>Download {type.toLowerCase()} panel list</a></li>)}
    {templates.map(([title, fields]) => <li key={title}><a download={title.toLowerCase().replaceAll(' ', '-') + '.txt'} href={'data:text/plain;charset=utf-8,' + encodeURIComponent(title + '\nCrescentCare preview reference template\n\nFields to prepare\n' + fields + '\n\nUse fictional information. Confirm the required documents with the receiving team before submitting.')}>{title}</a></li>)}
  </ul></section>
}

function PolicyFilter({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return <Select label="Policy" value={value} onChange={event => onChange(event.target.value)}><option value="">All policies</option>{contracts.map(contract => <option key={contract.id} value={contract.id}>{contract.kind} · {contract.id}</option>)}</Select>
}

export function WorkforceReports({ claims, roster }: { claims: Claim[]; roster: Member[] }) {
  const [report, setReport] = useState('group')
  const [selectedPolicy, setSelectedPolicy] = useState('')
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('')
  const [benefit, setBenefit] = useState('')
  const [page, setPage] = useState(0)
  const policies = contracts.filter(contract => !selectedPolicy || contract.id === selectedPolicy)
  const matches = (...fields: string[]) => fields.join(' ').toLowerCase().includes(query.trim().toLowerCase())
  const people = policies.flatMap(contract => policyMembers(contract, roster).map(member => ({ member, contract })))
  const records = claims.filter(claim => (!selectedPolicy || claimPolicyId(claim) === selectedPolicy) &&
    (!status || claim.status === status) && (!benefit || claim.benefit === benefit) &&
    matches(claim.id, claimMember(claim, roster)?.name ?? ''))
  const rows = report === 'group'
    ? [['Policy', 'Covered lives'], ...policies.filter(contract => matches(contract.id, contract.kind)).map(contract => [contract.id, people.filter(row => row.contract.id === contract.id && row.member.status === 'Active').length])]
    : report === 'roster'
      ? [['Policy', 'Member reference', 'Health code', 'Name', 'Relationship', 'Age', 'Coverage'], ...people.filter(({ member, contract }) => matches(member.id, member.name, policyCardNumber(contract, member)))
        .map(({ member, contract }) => [contract.id, member.id, policyCardNumber(contract, member), member.name, member.relation, member.age, member.status])]
      : [['Policy', 'Claim reference', 'Patient', 'Relationship', 'Benefit', 'Status', 'Submitted on', 'Requested PKR', 'Payable PKR'], ...records.filter(claim => report === 'processed'
        ? ['Settled', 'Rejected'].includes(claim.status)
        : claim.type === 'Reimbursement' && !['Rejected', 'Settled'].includes(claim.status))
        .map(claim => {
          const patient = claimMember(claim, roster)
          return [claimPolicyId(claim), claim.id, patient?.name ?? '', patient?.relation ?? '', benefitById(claim.benefit).name, claim.status, formatDate(claim.submittedAt), claim.requested, claim.approved ?? '']
        })]
  const [header, ...body] = rows
  const pageSize = 10
  const pageCount = Math.max(1, Math.ceil(body.length / pageSize))
  const current = Math.min(page, pageCount - 1)
  function clearFilters() {
    setQuery('')
    setStatus('')
    setBenefit('')
    setPage(0)
  }
  const claimReport = report === 'processed' || report === 'reimbursement'
  return <><section className="ops-panel">
    <h2>Group policy summary</h2>
    <div className="ops-filters">
      <PolicyFilter value={selectedPolicy} onChange={value => { setSelectedPolicy(value); setPage(0) }}/>
      <Select label="Report type" value={report} onChange={event => { setReport(event.target.value); clearFilters() }}><option value="group">Group summary</option><option value="roster">Insured persons</option><option value="processed">Processed claims</option><option value="reimbursement">Submitted reimbursement claims</option></Select>
    </div>
    <details open><summary>Report filters</summary><div className="ops-filters">
      <InputField label="Search report" type="search" value={query} onChange={event => { setQuery(event.target.value); setPage(0) }}/>
      {claimReport && <>
        <Select label="Report status" value={status} onChange={event => { setStatus(event.target.value); setPage(0) }}><option value="">All statuses</option>{claimStatuses.map(value => <option key={value}>{value}</option>)}</Select>
        <Select label="Service code" value={benefit} onChange={event => { setBenefit(event.target.value); setPage(0) }}><option value="">All benefits</option>{(['hospital', 'clinic', 'lab'] as const).map(value => <option key={value} value={value}>{benefitById(value).name}</option>)}</Select>
      </>}
      <Button variant="secondary" onClick={clearFilters}>Clear filters</Button>
    </div></details>
    <p role="status">{body.length} rows available</p>
    <div className="report-table-scroll" tabIndex={0} role="region" aria-label="Workforce report rows"><table className="phase09-table">
      <thead><tr>{header.map(label => <th scope="col" key={label}>{label}</th>)}</tr></thead>
      <tbody>{body.slice(current * pageSize, (current + 1) * pageSize).map((row, index) => <tr key={current * pageSize + index}>{row.map((value, column) => <td key={column}>{value}</td>)}</tr>)}</tbody>
    </table></div>
    {!body.length && <p>No records match these filters.</p>}
    <div className="guide-controls">
      <Button variant="secondary" disabled={current === 0} onClick={() => setPage(current - 1)}>Previous</Button>
      <span>Page {current + 1} of {pageCount}</span>
      <Button variant="secondary" disabled={current + 1 >= pageCount} onClick={() => setPage(current + 1)}>Next</Button>
      <a download={'crescentcare-' + report + '.csv'} href={downloadUrl(rows)}>Download CSV</a>
    </div>
  </section><ReferenceDownloads/></>
}
