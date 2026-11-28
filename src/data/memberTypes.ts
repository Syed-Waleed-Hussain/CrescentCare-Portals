export type Member = {
  id: string; name: string; age: number; relation: 'Employee' | 'Spouse' | 'Child' | 'Parent'
  planId: string; policyId: string; status: 'Active' | 'Inactive'; color: string
}
export type Dependent = Member & { relation: 'Spouse' | 'Child'; employeeId: string }
export type Policy = { id: string; employerId: string; planId: string; startsOn: string; endsOn: string }
export type BenefitId = 'hospital' | 'room' | 'clinic' | 'lab'
export type Benefit = { id: BenefitId; name: string; amount: number; unit: string; description: string; requirement: string }
export type Plan = { id: string; name: string; benefits: Benefit[] }
export type ProviderType = 'Hospital' | 'Clinic' | 'Lab'
export type Provider = {
  id: string; name: string; type: ProviderType; city: string; area: string; contact: string
  specialties: string[]; inNetwork: boolean; cashless: boolean; services: string[]
}
export type CareType = 'hospital' | 'clinic' | 'lab' | 'reimbursement'
export type CareDraft = { step: number; memberId: string; type: CareType | ''; providerId: string; checklist: boolean; amount: string }
export type ReviewStatus = 'Submitted' | 'Under Review' | 'More Information Required' | 'Approved' | 'Rejected'
export type ClaimStatus = ReviewStatus | 'Payment Processing' | 'Settled' | 'Returned' | 'Cancelled' | 'Payment On Hold' | 'Payment Being Redone'
export type ClaimEvent = { id: string; label: string; at: string; note: string }
export type Claim = {
  id: string; memberId: string; providerId?: string; benefit: BenefitId
  policyId?: string
  submissionId?: string
  type: 'Reimbursement' | 'Hospitalization' | 'Diagnostics'
  status: ClaimStatus; requested: number; approved?: number; submittedAt: string
  payment?: { reference: string; recordedAt: string }
  paymentAttempts?: { reference: string; state: 'Started' | 'Held' | 'Retried' | 'Paid'; at: string; reason: string }[]
  version?: number
  priorVersions?: { version: number; status: 'Superseded'; requested: number; approved?: number; requirement?: string; events: ClaimEvent[] }[]
  requirement?: string
  missing?: { label: string; requestedAt: string }; events: ClaimEvent[]; careRequestId?: string
}
export type AdmissionDetails = {
  presentingComplaint: string; initialDiagnosis: string; treatment: string; physician: string
  admissionDate: string; expectedDays: number; patientContact: string; sender: string; senderContact: string
}
export type CareRequest = {
  id: string; memberId: string; providerId?: string; type: CareType
  estimatedAmount?: number
  admissionDetails?: AdmissionDetails
  status: ReviewStatus; createdAt: string; events: ClaimEvent[]
}
export type PreAuthorization = { id: string; careRequestId: string; status: 'Approved'; decidedAt: string }
export type EncounterCategory = 'Hospital admission' | 'Outpatient consultation' | 'Diagnostic testing'
export type EncounterStatus = 'Registered' | 'In progress' | 'Completed' | 'Discharged' | 'Cancelled'
export type EncounterEvent = { id: string; at: string; label: string; note: string }
export type Encounter = {
  id: string
  facilityId: string
  memberId: string
  category: EncounterCategory
  type: string
  date: string
  description: string
  status: EncounterStatus
  careRequestId?: string
  claimId?: string
  createdAt: string
  events: EncounterEvent[]
}
export type DocumentCategory = 'Digital cards' | 'Policy schedule' | 'Coverage summary' | 'Pre-authorization letters' | 'Claim statements' | 'Reimbursement receipts' | 'Admission records' | 'Diagnostic reports' | 'Discharge summaries'
export type Document = {
  id: string; title: string; category: DocumentCategory; memberId: string; date: string
  claimId?: string; careRequestId?: string; file?: { bytes: number; format: string }
}
export type TicketType = 'General question' | 'Claim help' | 'Card correction' | 'Dependent addition' | 'Member information'
export type SupportTicket = { providerId?: string; id: string; type: TicketType; memberId: string; claimId?: string; subject: string; createdAt: string; status: 'Submitted for review' | 'Resolved'; replies?: { at: string; body: string; actor?: string }[] }
export type Notification = { id: string; at: string; sourceId: string }
export type MemberRecords = { claims: Claim[]; requests: CareRequest[]; documents: Document[]; tickets: SupportTicket[]; encounters?: Encounter[] }
