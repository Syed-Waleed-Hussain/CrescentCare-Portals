import type { BenefitId, CareDraft, CareType, Claim, ClaimStatus, Dependent, Member, MemberRecords, Plan, Policy, PreAuthorization, Provider, ProviderType } from './memberTypes'

export const demoDate = '2026-11-26'
export const employer = { id: 'EMP-NORTHSTAR', name: 'Northstar Studio' }
export const policy: Policy = { id: 'CC-POL-26018', employerId: employer.id, planId: 'essential', startsOn: '2026-01-01', endsOn: '2026-12-31' }
export const plan: Plan = {
  id: 'essential', name: 'Essential',
  benefits: [
    { id: 'hospital', name: 'Hospitalization', amount: 450000, unit: 'per person per policy year', description: 'Eligible inpatient admission and treatment are included in the sample plan.', requirement: 'Scheduled admissions require a demo pre-authorization review.' },
    { id: 'room', name: 'Room and board', amount: 9000, unit: 'per day', description: 'The sample plan provides a daily room allowance during an eligible admission.', requirement: 'A room charge above the allowance can create an out-of-pocket difference in this scenario.' },
    { id: 'clinic', name: 'Doctor and clinic visits', amount: 30000, unit: 'per person per policy year', description: 'Eligible outpatient consultations are included in the sample plan.', requirement: 'Keep an itemized invoice for reimbursement scenarios.' },
    { id: 'lab', name: 'Laboratory tests', amount: 20000, unit: 'per person per policy year', description: 'Eligible diagnostic tests are included in the sample plan.', requirement: 'The sample plan requires a referral for laboratory review.' },
  ],
}
const covered = { planId: plan.id, policyId: policy.id, status: 'Active' } as const
export const primary: Member = { id: 'CC-M-1048', name: 'Ahmed Khan', age: 37, relation: 'Employee', color: 'mint', ...covered }
export const dependents: Dependent[] = [
  { id: 'CC-M-1049', name: 'Sara Khan', age: 35, relation: 'Spouse', color: 'rose', employeeId: primary.id, ...covered },
  { id: 'CC-M-1050', name: 'Ayaan Khan', age: 10, relation: 'Child', color: 'sky', employeeId: primary.id, ...covered },
  { id: 'CC-M-1051', name: 'Maya Khan', age: 7, relation: 'Child', color: 'amber', employeeId: primary.id, ...covered },
]
export const members: Member[] = [primary, ...dependents]
export const memberById = (id: string) => members.find((member) => member.id === id)
export const maskedId = (member: Member) => 'CC–••••–' + member.id.slice(-4)
export const coverageActive = (member: Member, date = demoDate) => member.status === 'Active' && date >= policy.startsOn && date <= policy.endsOn
export const providers: Provider[] = [
  { id: 'willow-hospital', name: 'Willow Quay Hospital', type: 'Hospital', city: 'Karachi', area: 'Harbor Quarter, sample address K-12', contact: 'admissions@willow-quay.example', specialties: ['Cardiology', 'General medicine'], inNetwork: true, cashless: true, services: ['Inpatient admissions', 'Consultations'] },
  { id: 'cedar-clinic', name: 'Cedarline Family Clinic', type: 'Clinic', city: 'Karachi', area: 'Cedar District, sample address K-04', contact: 'desk@cedarline.example', specialties: ['General medicine', 'Pediatrics'], inNetwork: true, cashless: false, services: ['Primary care visits', 'Pediatric consultations'] },
  { id: 'lumen-lab', name: 'Lumen Grove Diagnostics', type: 'Lab', city: 'Karachi', area: 'Grove District, sample address K-31', contact: 'desk@lumen-grove.example', specialties: ['Pathology', 'Diagnostics'], inNetwork: true, cashless: true, services: ['Sample collection', 'Diagnostic testing'] },
  { id: 'palm-hospital', name: 'Palmbridge Medical Centre', type: 'Hospital', city: 'Lahore', area: 'Palm District, sample address L-07', contact: 'admissions@palmbridge.example', specialties: ['General medicine', 'Orthopedics'], inNetwork: true, cashless: true, services: ['Inpatient admissions', 'Orthopedic consultations'] },
  { id: 'orbit-clinic', name: 'Orbit Lane Clinic', type: 'Clinic', city: 'Islamabad', area: 'North Square, sample address I-11', contact: 'desk@orbit-lane.example', specialties: ['Dermatology', 'General medicine'], inNetwork: false, cashless: false, services: ['Specialist consultations'] },
  { id: 'birch-lab', name: 'Birch Vale Lab', type: 'Lab', city: 'Lahore', area: 'Vale District, sample address L-23', contact: 'desk@birch-vale.example', specialties: ['Diagnostics', 'Pathology'], inNetwork: true, cashless: false, services: ['Sample collection', 'Pathology review'] },
]
export const providerById = (id?: string) => providers.find((provider) => provider.id === id)
function providerBenefit(providerType?: ProviderType): BenefitId {
  if (providerType === 'Hospital') return 'hospital'
  return providerType === 'Lab' ? 'lab' : 'clinic'
}

export const careOptions: Record<CareType, { label: string; description: string; providerType?: ProviderType; benefit: BenefitId; checklist: string[] }> = {
  hospital: { label: 'Hospital admission', description: 'Prepare a planned admission request.', providerType: 'Hospital', benefit: 'hospital', checklist: ['Sample admission recommendation', 'Sample estimated charges'] },
  clinic: { label: 'Doctor / Clinic', description: 'Prepare for an outpatient appointment.', providerType: 'Clinic', benefit: 'clinic', checklist: ['Selected family member', 'Sample appointment information'] },
  lab: { label: 'Laboratory test', description: 'Prepare a diagnostic test request.', providerType: 'Lab', benefit: 'lab', checklist: ['Sample referral', 'Selected lab'] },
  reimbursement: { label: 'Reimbursement claim', description: 'Create a claim for a sample expense.', benefit: 'clinic', checklist: ['Sample itemized invoice', 'Sample paid receipt'] },
}
export const initialDraft: CareDraft = { step: 1, memberId: '', type: '', providerId: '', checklist: false, amount: '' }
export const careBenefit = (type: CareType, provider?: Provider) => benefitById(type === 'reimbursement' ? providerBenefit(provider?.type) : careOptions[type].benefit)
export const claimStatuses: ClaimStatus[] = ['Submitted', 'Under Review', 'More Information Required', 'Approved', 'Rejected', 'Payment Processing', 'Settled', 'Returned', 'Cancelled', 'Payment On Hold', 'Payment Being Redone']
export const isPendingClaim = (claim: Claim) => !['Rejected', 'Settled', 'Cancelled'].includes(claim.status)
const event = (label: string, date: string, note: string) => ({ id: label, label, at: date + 'T09:00:00Z', note })
const seedClaims: { status: ClaimStatus; member: Member; providerId: string; requested: number; approved?: number; day: number }[] = [
  { status: 'More Information Required', member: primary, providerId: 'cedar-clinic', requested: 4800, day: 19 },
  { status: 'Under Review', member: dependents[0], providerId: 'lumen-lab', requested: 7200, day: 17 },
  { status: 'Submitted', member: dependents[1], providerId: 'cedar-clinic', requested: 2500, day: 24 },
  { status: 'Approved', member: dependents[0], providerId: 'willow-hospital', requested: 32000, approved: 30000, day: 14 },
  { status: 'Rejected', member: primary, providerId: 'orbit-clinic', requested: 3600, day: 9 },
  { status: 'Payment Processing', member: dependents[2], providerId: 'birch-lab', requested: 3800, approved: 3800, day: 7 },
  { status: 'Settled', member: primary, providerId: 'cedar-clinic', requested: 2800, approved: 2800, day: 3 },
]
export const preAuthorizations: PreAuthorization[] = [{ id: 'PA-26041', careRequestId: 'CARE-26001', status: 'Approved', decidedAt: '2026-11-22T09:00:00Z' }]

export const showcaseVersion = 1

export function seedMemberRecords(showcase = false): MemberRecords {
  const claims: Claim[] = seedClaims.map(({ status, member, providerId, requested, approved, day }, index) => {
    const id = 'CLM-' + (26001 + index)
    const date = (offset: number) => '2026-11-' + String(day + offset).padStart(2, '0')
    const benefit = providerBenefit(providerById(providerId)?.type)
    const events = [event('Submitted', date(0), 'The sample claim entered the demo queue.')]
    if (status !== 'Submitted') events.push(event('Under Review', date(1), 'The sample record entered document review.'))
    if (approved !== undefined) events.push(event('Approved', date(2), 'The seed scenario records a simulated approval.'))
    if (['Payment Processing', 'Settled'].includes(status)) events.push(event('Payment Processing', date(3), 'The seed scenario records payment preparation.'))
    if (status === 'Settled' || status === 'Rejected' || status === 'More Information Required') events.push(event(status, date(status === 'Settled' ? 4 : 2), status === 'More Information Required' ? 'An itemized receipt is required to continue the demo review.' : 'The seed scenario records the final demo outcome.'))
    return { id, memberId: member.id, providerId, type: benefit === 'lab' ? 'Diagnostics' : benefit === 'hospital' ? 'Hospitalization' : 'Reimbursement', benefit, status, requested, approved, submittedAt: events[0].at, events, payment: status === 'Settled' ? { reference: 'PAY-' + id, recordedAt: events.at(-1)!.at } : undefined, missing: status === 'More Information Required' ? { label: 'Itemized receipt', requestedAt: events.at(-1)!.at } : undefined }
  })
  if (showcase) {
    for (let month = 1; month <= 10; month++) {
      for (const [index, facility] of providers.entries()) {
        if (!facility.inNetwork) continue
        const benefit = providerBenefit(facility.type)
        const requested = (benefit === 'hospital' ? 7800 : 520) + month * 90 + index * 110
        const approved = requested - index * 25
        const date = '2026-' + String(month).padStart(2, '0') + '-'
        const events = [
          event('Submitted', date + '05', 'Historical invoice entered the claim register.'),
          event('Under Review', date + '06', 'Documentation reviewed.'),
          event('Approved', date + '07', 'Approved amount recorded.'),
          event('Payment Processing', date + '08', 'Settlement prepared.'),
          event('Settled', date + '09', 'Fictional settlement recorded.'),
        ]
        const id = 'HIST-' + showcaseVersion + '-' + month + '-' + index
        claims.push({
          id, payment: { reference: 'PAY-' + id, recordedAt: events.at(-1)!.at },
          memberId: members[(month + index) % members.length].id,
          providerId: facility.id, type: benefit === 'hospital' ? 'Hospitalization' : benefit === 'lab' ? 'Diagnostics' : 'Reimbursement',
          benefit, status: 'Settled', requested, approved, submittedAt: events[0].at, events,
        })
      }
    }
  }
  return {
    claims,
    requests: [{ id: 'CARE-26001', memberId: dependents[0].id, providerId: 'willow-hospital', type: 'hospital', status: 'Approved', createdAt: '2026-11-20T09:00:00Z', events: [event('Submitted', '2026-11-20', 'A scheduled admission request was created in the sample scenario.'), event('Pre-authorization approved', '2026-11-22', 'The seeded scenario includes a simulated approval.')] }],
    documents: [
      ...members.map((member) => ({ id: 'CARD-' + member.id, title: 'Digital health card', category: 'Digital cards' as const, memberId: member.id, date: policy.startsOn })),
      { id: 'DOC-POLICY', title: 'Essential policy schedule', category: 'Policy schedule', memberId: primary.id, date: policy.startsOn },
      { id: 'DOC-COVERAGE', title: 'Essential coverage summary', category: 'Coverage summary', memberId: primary.id, date: policy.startsOn },
      { id: 'DOC-PA-26041', title: 'Admission pre-authorization', category: 'Pre-authorization letters', memberId: dependents[0].id, date: '2026-11-22', careRequestId: 'CARE-26001' },
      ...claims.map((claim) => ({ id: 'DOC-' + claim.id, title: 'Claim statement · ' + claim.id, category: 'Claim statements' as const, memberId: claim.memberId, date: claim.submittedAt, claimId: claim.id })),
      { id: 'DOC-RECEIPT', title: 'Sample reimbursement receipt', category: 'Reimbursement receipts', memberId: primary.id, date: '2026-11-03', claimId: 'CLM-26007' },
    ],
    tickets: claims.filter(claim => claim.providerId === 'willow-hospital').slice(0, 1).map(claim => ({
      id: 'OPS-' + claim.id, providerId: claim.providerId, claimId: claim.id, memberId: claim.memberId,
      type: 'Claim help', status: 'Submitted for review', createdAt: claim.submittedAt,
      subject: 'Confirm invoice reconciliation for ' + claim.id,
      replies: [{ actor: 'Willow billing desk', at: claim.submittedAt, body: 'Please confirm the itemized invoice is included in the reconciliation batch.' }],
    })),
    encounters: [
      {
        id: 'ENC-26001',
        facilityId: 'willow-hospital',
        memberId: dependents[0].id,
        category: 'Hospital admission',
        type: 'Scheduled Inpatient Admission',
        date: '2026-11-20',
        description: 'Scheduled cardiology observation and diagnostic evaluation.',
        status: 'In progress',
        careRequestId: 'CARE-26001',
        claimId: 'CLM-26004',
        createdAt: '2026-11-20T09:00:00Z',
        events: [
          { id: 'registered', at: '2026-11-20T09:00:00Z', label: 'Admission Registered', note: 'Patient checked in at Willow Quay Hospital reception.' },
          { id: 'preauth-linked', at: '2026-11-22T09:30:00Z', label: 'Pre-Authorization Linked', note: 'Pre-authorization CARE-26001 confirmed by TPA operations.' },
        ],
      },
      {
        id: 'ENC-26002',
        facilityId: 'cedar-clinic',
        memberId: primary.id,
        category: 'Outpatient consultation',
        type: 'General Practitioner Consultation',
        date: '2026-11-19',
        description: 'Consultation for acute seasonal respiratory symptoms.',
        status: 'Completed',
        claimId: 'CLM-26001',
        createdAt: '2026-11-19T10:15:00Z',
        events: [
          { id: 'registered', at: '2026-11-19T10:15:00Z', label: 'Visit Registered', note: 'Encounter opened at Cedarline Family Clinic reception desk.' },
          { id: 'completed', at: '2026-11-19T11:00:00Z', label: 'Consultation Completed', note: 'Doctor consultation completed with prescription advice.' },
        ],
      },
      {
        id: 'ENC-26003',
        facilityId: 'lumen-lab',
        memberId: dependents[0].id,
        category: 'Diagnostic testing',
        type: 'Diagnostic Blood Chemistry & Pathology',
        date: '2026-11-17',
        description: 'Comprehensive metabolic panel and lipid profile evaluation.',
        status: 'In progress',
        claimId: 'CLM-26002',
        createdAt: '2026-11-17T08:30:00Z',
        events: [
          { id: 'sample-received', at: '2026-11-17T08:30:00Z', label: 'Specimen Collected', note: 'Venous blood samples drawn and registered in laboratory queue.' },
        ],
      },
      {
        id: 'ENC-26004',
        facilityId: 'palm-hospital',
        memberId: primary.id,
        category: 'Hospital admission',
        type: 'Daycare Surgical Procedure',
        date: '2026-11-10',
        description: 'Minor orthopedic outpatient procedure and rehabilitation follow-up.',
        status: 'Discharged',
        createdAt: '2026-11-10T08:00:00Z',
        events: [
          { id: 'admitted', at: '2026-11-10T08:00:00Z', label: 'Admitted', note: 'Patient admitted for scheduled daycare surgery.' },
          { id: 'discharged', at: '2026-11-10T17:00:00Z', label: 'Discharged', note: 'Discharge summary issued with home recovery instructions.' },
        ],
      },
    ],
  }
}
export const benefitById = (id: BenefitId) => plan.benefits.find((benefit) => benefit.id === id)!
const dateFormat = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'Asia/Karachi' })
export const formatDate = (value: string) => dateFormat.format(new Date(value))
export const formatTime = (value: string) => new Intl.DateTimeFormat('en-PK', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Karachi' }).format(new Date(value))
export const money = (value: number) => 'PKR ' + new Intl.NumberFormat('en-PK').format(value)
