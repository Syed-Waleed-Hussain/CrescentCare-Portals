import { useState } from 'react'
import { Select } from '../../components/ui'
import { formatDate, money } from '../../data/memberData'
import { claimPolicyId, type PolicyContract } from '../../data/policies'
import type { Claim, Member } from '../../data/memberTypes'
import { useMyCare } from '../../stores/member'
import { useMemberPolicy } from './policySelection'
import { MemberTitle } from './shared'

export function Utilization() {
  const claims = useMyCare(state => state.claims)
  const { contract, people } = useMemberPolicy()
  return <PolicyUtilization key={contract.id} contract={contract} household={people} claims={claims}/>
}

function PolicyUtilization({ contract: policy, household, claims }: {
  contract: PolicyContract
  household: Member[]
  claims: Claim[]
}) {
  const annualBenefits = policy.plan.benefits.filter(benefit => benefit.id !== 'room')
  const shared = policy.limitBasis === 'household'
  const [memberId, setMemberId] = useState('')
  const selected = household.filter(member => !memberId || member.id === memberId)
  const ids = new Set(selected.map(member => member.id))
  const enrolled = new Set(household.map(member => member.id))
  const validBenefits = new Set(annualBenefits.map(benefit => benefit.id))
  const policyPayments = claims.flatMap(claim => {
    if (claimPolicyId(claim) !== policy.id || claim.status !== 'Settled' || !enrolled.has(claim.memberId) || !validBenefits.has(claim.benefit) || !claim.approved) return []
    const paidOn = (claim.payment?.recordedAt ?? claim.events.filter(event => event.label === 'Settled').at(-1)?.at)?.slice(0, 10)
    if (!paidOn || paidOn < policy.startsOn || paidOn > policy.endsOn) return []
    return [{ claim, paidOn, amount: claim.approved }]
  })
  const paid = policyPayments.filter(row => ids.has(row.claim.memberId))
  const benefits = annualBenefits.map(benefit => {
    const used = paid.filter(row => row.claim.benefit === benefit.id).reduce((total, row) => total + row.amount, 0)
    const limit = benefit.amount * (shared ? 1 : selected.length)
    const householdUsed = policyPayments.filter(row => row.claim.benefit === benefit.id).reduce((total, row) => total + row.amount, 0)
    const remaining = shared ? Math.max(0, limit - householdUsed) : selected.reduce((sum, person) => {
      const usedByPerson = paid.filter(row => row.claim.memberId === person.id && row.claim.benefit === benefit.id).reduce((total, row) => total + row.amount, 0)
      return sum + Math.max(0, benefit.amount - usedByPerson)
    }, 0)
    return { ...benefit, used, limit, remaining }
  })
  const used = benefits.reduce((sum, benefit) => sum + benefit.used, 0)
  const remaining = benefits.reduce((sum, benefit) => sum + benefit.remaining, 0)
  const limit = benefits.reduce((sum, benefit) => sum + benefit.limit, 0)
  const percentage = (value: number) => limit ? (value / limit * 100).toFixed(1) + '%' : '0%'
  const months = Array.from({ length: 12 }, (_, index) => {
    const month = policy.startsOn.slice(0, 4) + '-' + String(index + 1).padStart(2, '0')
    const amount = paid.filter(row => row.paidOn.startsWith(month)).reduce((sum, row) => sum + row.amount, 0)
    return { month, label: new Intl.DateTimeFormat('en', { month: 'short', timeZone: 'UTC' }).format(new Date(month + '-01')), amount }
  })

  return <>
    <MemberTitle title="Benefit Utilization" description={policy.kind + ' · ' + policy.id + ' · ' + formatDate(policy.startsOn) + ' to ' + formatDate(policy.endsOn)} />
    <section className="my-panel">
      <Select label="Covered member" value={memberId} onChange={event => setMemberId(event.target.value)}><option value="">Household total</option>{household.map(member => <option value={member.id} key={member.id}>{member.name}</option>)}</Select>
      <div className="utilization-summary">
        <div className="utilization-ring" style={{ background: 'conic-gradient(var(--primary) ' + Math.min(100, limit ? used / limit * 100 : 0) + '%, var(--secondary-action) 0)' }}><strong>{percentage(used)}</strong></div>
        <dl className="my-facts"><div><dt>Annual limit</dt><dd>{money(limit)}</dd></div><div><dt>Utilized</dt><dd>{money(used)} · {percentage(used)}</dd></div><div><dt>Remaining</dt><dd>{money(remaining)} · {percentage(remaining)}</dd></div></dl>
      </div>
      <p>{shared ? 'The household shares one annual limit. Individual spending still draws from that household balance.' : 'The household total combines individual annual limits. The daily room allowance appears in My Coverage.'} Only settled approved amounts count as utilization.</p>
    </section>
    <section className="my-panel"><h2>Benefit breakdown</h2><dl className="my-facts">{benefits.map(benefit => <div key={benefit.id}><dt>{benefit.name}</dt><dd>{money(benefit.used)} used · {money(benefit.remaining)} of {money(benefit.limit)} available</dd></div>)}</dl></section>
    <section className="my-panel"><h2>Monthly settled spending</h2>{!used && <p>No settled spending for this selection.</p>}<ul className="utilization-months">{months.map(month => <li key={month.month}><span>{month.label}</span><meter aria-label={month.label + ' settled spending in PKR'} min={0} max={Math.max(1, ...months.map(row => row.amount))} value={month.amount}/><strong>{money(month.amount)}</strong></li>)}</ul></section>
  </>
}
