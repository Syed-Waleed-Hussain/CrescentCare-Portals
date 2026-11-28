import { demoDate, providerById } from '../../data/memberData'
import type { CareRequest, Claim, Document, Encounter, MemberRecords } from '../../data/memberTypes'
import type { PulseAlert } from '../../data/pulse'
import { isClaim, overdue, pathOf, prioritized, type Case } from '../operations/model'

export type FacilityWorkload = {
  facilityId: string
  totalCases: number
  pendingAuthorizations: number
  claimsUnderReview: number
  actionRequired: number
  totalSettledAmount: number
}

export function facilityCases(facilityId: string, { claims, requests }: Pick<MemberRecords, 'claims' | 'requests'>): Case[] {
  const facilityClaims = claims.filter(c => c.providerId === facilityId)
  const facilityRequests = requests.filter(r => r.providerId === facilityId && r.type !== 'reimbursement')
  return [...facilityRequests, ...facilityClaims].sort(prioritized)
}

export function facilityEncounters(facilityId: string, encounters: Encounter[] = []): Encounter[] {
  return encounters.filter(e => e.facilityId === facilityId).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export function facilityDocuments(facilityId: string, documents: Document[] = [], { claims, requests }: Pick<MemberRecords, 'claims' | 'requests'>): Document[] {
  const claimIds = new Set(claims.filter(c => c.providerId === facilityId).map(c => c.id))
  const requestIds = new Set(requests.filter(r => r.providerId === facilityId).map(r => r.id))
  return documents.filter(d => (d.claimId && claimIds.has(d.claimId)) || (d.careRequestId && requestIds.has(d.careRequestId)))
}

export function providerAlerts({
  claims,
  requests,
  encounters = [],
  currentFacilityId,
}: {
  claims: Claim[]
  requests: CareRequest[]
  encounters?: Encounter[]
  currentFacilityId: string
}): PulseAlert[] {
  const facility = providerById(currentFacilityId)
  const facilityName = facility?.name ?? 'Facility'
  const myClaims = claims.filter(c => c.providerId === currentFacilityId)
  const myRequests = requests.filter(r => r.providerId === currentFacilityId && r.type !== 'reimbursement')
  const rows: Case[] = [...myRequests, ...myClaims].sort(prioritized)

  const alertsList: PulseAlert[] = []

  // 1. Cases needing information (Warning / Attention - High)
  const infoReq = rows.filter(r => r.status === 'More Information Required')
  for (const item of infoReq) {
    const last = item.events.at(-1)
    const isClm = isClaim(item)
    alertsList.push({
      id: ['prv-info', item.id, item.status].join('-'),
      role: 'provider',
      severity: 'attention',
      priority: 'High',
      title: 'Action required on ' + item.id,
      summary: (isClm ? 'Claim ' : 'Pre-authorization ') + item.id + ' requires additional information or document attachment.',
      reason: last?.note || 'TPA reviewer requested clarification to continue processing.',
      target: isClm ? 'claims/' + item.id : 'authorizations/' + item.id,
      action: 'Respond to ' + item.id,
      source: { id: item.id, sourceId: item.id, at: last?.at ?? demoDate + 'T09:00:00Z' },
    })
  }

  // 2. Overdue cases (Review window exceeded - High)
  const overdueItems = rows.filter(overdue)
  for (const item of overdueItems) {
    const last = item.events.at(-1)
    alertsList.push({
      id: ['prv-sla', item.id].join('-'),
      role: 'provider',
      severity: 'attention',
      priority: 'High',
      title: 'Review window exceeded: ' + item.id,
      summary: 'Case ' + item.id + ' has been open for 3+ days awaiting operational review.',
      reason: 'The case review duration has exceeded the standard 3-day demo SLA threshold.',
      target: isClaim(item) ? 'claims/' + item.id : 'authorizations/' + item.id,
      action: 'Review case ' + item.id,
      source: { id: item.id, sourceId: item.id, at: last?.at ?? demoDate + 'T09:00:00Z' },
    })
  }

  // 3. Pending pre-authorizations under review (Medium)
  const pendingRequests = myRequests.filter(r => r.status === 'Submitted' || r.status === 'Under Review')
  if (pendingRequests.length > 0) {
    const firstReq = pendingRequests[0]
    alertsList.push({
      id: ['prv-pending-auth', firstReq.id].join('-'),
      role: 'provider',
      severity: 'information',
      priority: 'Medium',
      title: pendingRequests.length + ' pre-authorizations awaiting decision',
      summary: facilityName + ' has ' + pendingRequests.length + ' active authorization requests under review.',
      reason: 'Routine monitoring of submitted admissions and procedures with TPA coordinators.',
      target: 'authorizations',
      action: 'Review authorizations',
      source: { id: firstReq.id, sourceId: firstReq.id, at: firstReq.createdAt },
    })
  } else {
    const existing=myRequests[0]
    alertsList.push({
      id: 'provider-register-'+currentFacilityId+ (existing?.id??'empty'),
      role: 'provider',
      severity: 'information',
      priority: 'Medium',
      title: 'Facility authorization register',
      summary: myRequests.length+' authorization records assigned to this facility.',
      reason: 'The facility action desk monitors pre-authorization documentation requirements.',
      target: 'authorizations',
      action: 'Review authorizations',
    })
  }

  // 4. Eligibility check positive alert
  alertsList.push({
    id: 'provider-eligibility-'+currentFacilityId,
    role: 'provider',
    severity: 'positive',
    priority: 'Low',
    title: 'Eligibility verification desk is online',
    summary: 'Instant coverage check active for ' + facilityName + '.',
    reason: 'The eligibility desk evaluates the selected facility against the demo policy configuration.',
    target: 'eligibility',
    action: 'Verify member',
  })

  // 5. Settled claim update (Positive)
  const settledClaim = myClaims.find(c => c.status === 'Settled')
  if (settledClaim) {
    alertsList.push({
      id: ['prv-settled', settledClaim.id].join('-'),
      role: 'provider',
      severity: 'positive',
      priority: 'Low',
      title: 'Settlement confirmed for ' + settledClaim.id,
      summary: 'Payment settlement completed in the simulated financial ledger.',
      reason: 'TPA operations recorded settlement for ' + (settledClaim.approved ? 'PKR ' + settledClaim.approved.toLocaleString('en-PK') : 'claim') + '.',
      target: 'settlements',
      action: 'Inspect settlements',
      source: { id: settledClaim.id, sourceId: settledClaim.id, at: settledClaim.submittedAt },
    })
  }

  // Ensure minimum 3 alerts for operational completeness and briefing requirements
  if (alertsList.length < 3) {
    alertsList.push({
      id: 'provider-followup-'+currentFacilityId,
      role: 'provider',
      severity: 'information',
      priority: 'Medium',
      title: 'Review the facility follow-up list',
      summary: 'Review active cases and routine service updates for ' + facilityName + '.',
      reason: 'Routine monitoring of facility service queues and clinical documentation.',
      target: 'authorizations',
      action: 'Open authorizations',
    })
  }

  return alertsList
}
