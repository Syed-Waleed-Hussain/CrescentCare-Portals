import { claimMember } from '../../data/policies'
import { businessAlerts, householdOf, scopedClaims } from '../../features/business/model'
import { deriveMemberAlerts } from '../../features/member/memberPulse'
import { operationsAlerts } from '../../features/operations/model'
import { providerAlerts } from '../../features/provider/model'
import { priorityRank, type PulseAlert } from '../../data/pulse'
import { poolMetrics, isFunded } from '../business/funding'
import { demoDate, money } from '../../data/memberData'
import { routes, type RoleId } from '../../data/roles'
import { useMyCare } from '../../stores/member'

export function useRoleAlerts(role: RoleId): PulseAlert[] {
  const { claims, requests, encounters, activeFacilityId, cardVersions, work, covered, fundingCases, fundingGroups, fundingIdentity } = useMyCare()
  if (role === 'operations') {
    const alerts = operationsAlerts({ claims, requests })
    for (const item of work.filter(item => ['Submitted', 'Clarification answered'].includes(item.status))) {
      const at = item.events.at(-1)!.at
      alerts.push({ id: item.id + '-' + at, role, severity: 'attention', priority: 'Medium',
        title: 'Administrative review pending', summary: item.subject, reason: 'The latest work item status requires an operations review.',
        target: 'enrollment/' + item.id, action: 'Review work item', source: { id: item.id, sourceId: item.id, at } })
    }
    for (const item of fundingCases.filter(item => item.status === 'Bridge Requested')) {
      const at = item.history.at(-1)!.at
      const group = fundingGroups.find(group => group.id === item.activeGroupId)
      if (group && group.members[0].id !== item.claimId) continue
      const sourceId = group?.bridgeId ?? item.claimId
      alerts.push({ id: 'finance-' + sourceId + '-' + at, role, severity: 'attention', priority: 'High',
        title: 'Bridge request awaits Finance Head', summary: money(group?.amount ?? item.amount), reason: 'An insurer requested bridge funding after finding insufficient pool funds.',
        target: group ? 'bridge#group-' + group.id : 'bridge#funding-' + item.claimId, action: 'Review bridge request', source: { id: sourceId, sourceId, at } })
    }
    for (const claim of claims.filter(claim => claim.status === 'Payment On Hold' || claim.status === 'Returned')) {
      const at = claim.events.at(-1)!.at
      const hold = claim.status === 'Payment On Hold'
      alerts.push({ id: claim.id + '-' + claim.status + '-' + at, role, severity: 'attention', priority: 'High',
        title: hold ? 'Payment on hold' : 'Insurer returned claim', summary: claim.id + ' · ' + money(claim.approved ?? claim.requested),
        reason: hold ? 'Operations must resolve the recorded hold before settlement can continue.' : 'An insurer submitted a written requirement for correction or cancellation.',
        target: 'claims/' + claim.id, action: hold ? 'Review payment hold' : 'Review return', source: { id: claim.id, sourceId: claim.id, at } })
    }
    return alerts
  }
  if (role === 'provider') return providerAlerts({ claims, requests, encounters, currentFacilityId: activeFacilityId })
  if (role === 'hr') return businessAlerts(role, work)
  if (role === 'insurance') {
    const assigned = scopedClaims(claims, covered)
    const cases = fundingCases.filter(item => assigned.some(claim => claim.id === item.claimId))
    const { free } = poolMetrics(cases, assigned)
    const alerts = businessAlerts(role, work, assigned)
    for (const item of cases.filter(item => !isFunded(item) && !['Bridge Requested', 'Returned'].includes(item.status))) {
      const at = item.history.at(-1)!.at
      const actionable = fundingIdentity === 'Partner Admin' || (fundingIdentity === 'Partner Reviewer' && item.status === 'Pending Review')
      if (!actionable) continue
      const group = fundingGroups.find(group => group.id === item.activeGroupId)
      if (group && group.members[0].id !== item.claimId) continue
      const sourceId = group?.id ?? item.claimId
      const amount = group?.amount ?? item.amount
      const available = amount <= free
      alerts.push({ id: 'insurer-funding-' + sourceId + '-' + at, role, severity: 'attention', priority: 'High',
        title: item.status === 'Pending Approval' ? 'Funding proposal needs review' : item.status === 'Bridge Cleared' ? 'Bridge approval ready to allocate' : 'Validated claim awaits funding',
        summary: sourceId + ' · ' + money(amount), reason: available ? money(free) + ' is currently free in the claims pool.' : money(free) + ' free in the pool is below the amount under review.',
        target: group ? 'funding#group-' + group.id : 'funding#funding-' + item.claimId, action: 'Review funding', source: { id: sourceId, sourceId, at } })
    }
    return alerts
  }

  const household = householdOf(covered)
  const ids = new Set(household.map(member => member.id))
  const alerts: PulseAlert[] = deriveMemberAlerts({
    claims: claims.filter(claim => !!claimMember(claim, household)),
    requests: requests.filter(request => ids.has(request.memberId)),
  }, household.find(member => member.id === 'CC-M-1048'))
  for (const [id, card] of Object.entries(cardVersions)) {
    if (!ids.has(id) || !work.some(item => item.kind === 'Card' && item.change?.memberId === id && item.status === 'Approved')) continue
    alerts.push({
      id: 'card-' + id + '-' + card.version, role, severity: 'positive', priority: 'Medium',
      title: 'Health card reissue complete', summary: 'Card version ' + card.version,
      reason: 'Operations fulfilled the shared reissue request.', target: 'card?member=' + id,
      action: 'Open updated card', source: { id, sourceId: id, at: card.at },
    })
  }
  return alerts
}

const outcomes: Record<string, string> = {
  claims: 'The claim opens with its current status and available next steps.',
  enrollment: 'The work item opens with its submission history and available actions.',
  escalations: 'The assigned escalation opens with its review history.',
  queue: 'The case opens with policy context and review actions.',
  authorizations: 'The authorization opens with its status and documentation requirements.',
  network: 'The facility opens with its linked cases.',
  coverage: 'Your policy terms and coverage dates open.',
  renewals: 'The policy renewal workspace opens.',
}

export function rankRecommendations(role: RoleId, alerts: PulseAlert[]) {
  const ranked = alerts.filter(alert => alert.source && (
    alert.severity === 'attention' ||
    (alert.severity === 'information' && ['queue', 'claims', 'authorizations', 'renewals', 'policies', 'coverage'].includes(alert.target.split('/')[0]))
  )).sort((a, b) =>
    Number(b.severity === 'attention') - Number(a.severity === 'attention') ||
    priorityRank[a.priority] - priorityRank[b.priority] ||
    a.source!.at.localeCompare(b.source!.at) ||
    a.id.localeCompare(b.id),
  )
  const seen = new Set<string>()
  return ranked.flatMap(alert => {
    const source = alert.source!
    if (seen.has(source.sourceId)) return []
    seen.add(source.sourceId)
    return [{
      ...alert,
      role,
      sourceType: alert.target.split(/[/?#]/)[0],
      sourceId: source.sourceId,
      evidence: source,
      recommendedAction: alert.action,
      targetRoute: routes.portal(role, alert.target),
      generatedAt: demoDate,
      issueVersion: alert.id,
      resolved: false,
      outcome: outcomes[alert.target.split('/')[0]] ?? 'The related workspace opens for review.',
    }]
  })
}
