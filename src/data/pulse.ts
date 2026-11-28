import type { RoleId } from './roles'
import type { Notification } from './memberTypes'

export type Severity = 'attention' | 'positive' | 'information'
export type Priority = 'High' | 'Medium' | 'Low'
export type AlertDisposition = 'acknowledged' | 'dismissed'

export type PulseAlert = {
  id: string
  role: RoleId
  title: string
  summary: string
  reason: string
  severity: Severity
  priority: Priority
  action: string
  target: string
  source?: Notification
}

export const alerts: PulseAlert[] = [
  { id: 'hr-roster', role: 'hr', title: 'Three enrollment drafts need review', summary: 'Three sample roster changes are waiting for an eligibility check.', reason: 'The Northstar Studio sample roster contains three draft employee entries with eligibility marked as pending.', severity: 'attention', priority: 'High', action: 'Review enrollment drafts', target: 'enrollment' },
  { id: 'hr-benefits', role: 'hr', title: 'Benefits guides are ready', summary: 'Both sample plans have a guide available for your team.', reason: 'Both plans in the demo group have a guide marked ready in the sample data.', severity: 'positive', priority: 'Low', action: 'Explore plan and benefits', target: 'benefits' },
  { id: 'hr-cycle', role: 'hr', title: 'Check the next enrollment cycle', summary: 'The sample group has a new enrollment cycle coming up.', reason: 'The sample group calendar contains an upcoming cycle.', severity: 'information', priority: 'Medium', action: 'Open enrollment', target: 'enrollment' },
  { id: 'insurance-claim', role: 'insurance', title: 'A claim is waiting for documents', summary: 'One sample claim lacks an itemized invoice.', reason: 'The invoice field for sample claim CC-1042 is marked as missing.', severity: 'attention', priority: 'High', action: 'Preview claims review', target: 'claims' },
  { id: 'insurance-renewal', role: 'insurance', title: 'Two groups are approaching renewal', summary: 'Review plan information for the next sample renewal cycle.', reason: 'Two sample group agreements are marked for the next renewal cycle.', severity: 'information', priority: 'Medium', action: 'Review the sample portfolio', target: 'portfolio' },
  { id: 'insurance-summary', role: 'insurance', title: 'Portfolio summary is ready', summary: 'The sample group records are available for review.', reason: 'The demo portfolio includes coverage summaries for all twelve groups.', severity: 'positive', priority: 'Low', action: 'Open portfolio', target: 'portfolio' },
  { id: 'operations-triage', role: 'operations', title: 'Three work items need an owner', summary: 'Three sample service requests are still in triage.', reason: 'Three records in the sample operations queue lack an assigned owner.', severity: 'attention', priority: 'High', action: 'Preview the work queue', target: 'queue' },
  { id: 'operations-handoff', role: 'operations', title: 'Facility handoff details are ready', summary: 'The sample partner directory now has a contact for each facility.', reason: 'All nine sample partners have a contact record in the demo dataset.', severity: 'positive', priority: 'Low', action: 'Explore the partner network', target: 'network' },
  { id: 'operations-followup', role: 'operations', title: 'Follow-up is due on one request', summary: 'One sample request is ready for a routine status check.', reason: 'The sample request contains a follow-up flag.', severity: 'information', priority: 'Medium', action: 'Open the work queue', target: 'queue' },
  { id: 'provider-document', role: 'provider', title: 'An authorization needs a document', summary: 'One sample request is waiting for a referral note.', reason: 'The sample authorization shows a missing referral attachment.', severity: 'attention', priority: 'High', action: 'Preview authorizations', target: 'authorizations' },
  { id: 'provider-eligibility', role: 'provider', title: 'Eligibility check is ready to review', summary: 'A sample coverage check has a completed response.', reason: 'A coverage check in the Harbor Clinic dataset reached a completed state.', severity: 'positive', priority: 'Low', action: 'Preview eligibility', target: 'eligibility' },
  { id: 'provider-followup', role: 'provider', title: 'Review the facility follow-up list', summary: 'Two sample requests have routine follow-up notes.', reason: 'Two Harbor Clinic sample requests include a follow-up note.', severity: 'information', priority: 'Medium', action: 'Open authorizations', target: 'authorizations' },
]

export const priorityRank: Record<Priority, number> = { High: 0, Medium: 1, Low: 2 }
