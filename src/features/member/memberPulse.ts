import type { PulseAlert } from '../../data/pulse'
import { careOptions, coverageActive, demoDate, formatDate, plan, policy, preAuthorizations, primary } from '../../data/memberData'
import type { MemberRecords, Notification } from '../../data/memberTypes'

type MemberAlert = PulseAlert & { source: Notification }

export function deriveMemberAlerts({ claims, requests }: Pick<MemberRecords, 'claims' | 'requests'>, member=primary): MemberAlert[] {
  const alerts: MemberAlert[] = []
  if (coverageActive(member)) alerts.push({
    id: 'member-policy-' + policy.id + '-' + policy.startsOn, role: 'member', title: 'Your coverage is active',
    summary: `Your ${plan.name} plan is active through ${formatDate(policy.endsOn)}. Your digital card is ready.`,
    reason: 'The demo policy dates and active member record support this update.', severity: 'positive', priority: 'Low',
    target: 'coverage', action: 'View my coverage', source: { id: 'policy-active', sourceId: policy.id, at: policy.startsOn },
  })
  const daysLeft = (Date.parse(policy.endsOn) - Date.parse(demoDate)) / 86400000
  if (daysLeft >= 0 && daysLeft <= 30) alerts.push({
    id: 'member-expiry-' + policy.id + '-' + policy.endsOn, role: 'member', title: 'Your demo policy period ends soon',
    summary: `The policy period ends on ${formatDate(policy.endsOn)}.`, reason: 'The selected demo date falls within 30 days of the policy end date.',
    severity: 'information', priority: 'Medium', target: 'coverage', action: 'Check policy dates',
    source: { id: 'policy-expiry', sourceId: policy.id, at: policy.endsOn },
  })
  for (const claim of claims) {
    if (claim.status !== 'More Information Required' || !claim.missing) continue
    alerts.push({
      id: `member-receipt-${claim.id}-${claim.missing.requestedAt}`, role: 'member', title: 'A claim needs a receipt',
      summary: `${claim.id} is waiting for an itemized receipt.`, reason: 'The claim has an open document requirement in this demo.',
      severity: 'attention', priority: 'High', target: 'claims/' + claim.id, action: 'Add receipt',
      source: { id: 'claim-document', sourceId: claim.id, at: claim.missing.requestedAt },
    })
  }
  for (const request of requests) {
    const authorization = preAuthorizations.find((record) => record.careRequestId === request.id)
    const approved = request.status === 'Approved'
    const at = request.events.at(-1)?.at ?? request.createdAt
    alerts.push({
      id: `member-request-${request.id}-${request.status}-${at}`, role: 'member',
      title: approved ? 'Pre-authorization approved' : request.status === 'Submitted' ? 'Your care request was submitted' : request.status,
      summary: `${careOptions[request.type].label} · ${request.id}`,
      reason: approved ? 'The sample request includes a linked pre-authorization decision.' : request.events.at(-1)?.note ?? request.status,
      severity: approved ? 'positive' : request.status === 'More Information Required' ? 'attention' : 'information', priority: 'Medium', target: 'requests/' + request.id,
      action: approved ? 'View pre-authorization' : request.status === 'More Information Required' ? 'Respond to care request' : 'Track my care request',
      source: { id: 'care-status', sourceId: authorization?.id ?? request.id, at },
    })
  }
  return sortAlerts(alerts)
}

const rank = { High: 0, Medium: 1, Low: 2 }
function sortAlerts(alerts: MemberAlert[]) {
  return alerts.sort((a, b) => rank[a.priority] - rank[b.priority] || b.source.at.localeCompare(a.source.at))
}
