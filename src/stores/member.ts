import { applyFundingGroup, fundingActors, fundingError, fundingRules, isFunded, poolMetrics, type FundingAction, type FundingActor, type FundingCase, type FundingGroup, type GroupCommand } from '../features/business/funding'
import { facilityEntitlement } from '../data/entitlements'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { careBenefit, careOptions, initialDraft, members, providerById, seedMemberRecords } from '../data/memberData'
import type { AdmissionDetails, BenefitId, CareDraft, CareRequest, CareType, Claim, Document, DocumentCategory, Encounter, EncounterCategory, EncounterStatus, MemberRecords, SupportTicket } from '../data/memberTypes'

import { useDemo } from './demo'
import { isClaim, transitions, type Audit } from '../features/operations/model'
import type { ClaimStatus } from '../data/memberTypes'

import { ageOf, partner, scopedClaims, validate, type MemberChange, householdOf, roster, type Covered, type Work, type CensusRow } from '../features/business/model'
import { demoDate, policy } from '../data/memberData'
import { claimMember, contractById, policyMembers } from '../data/policies'
import { policyShowcase } from '../data/policyShowcase'
import { maxReimbursementDocuments, nextClaimReference, validReimbursementAttachment, type ReimbursementSubmission } from '../data/reimbursement'

type Preferences = { showActivity: boolean; reminderCards: boolean }

type MyCare = MemberRecords & {
  memberPolicyId: string
  selectMemberPolicy: (policyId: string) => void
  submitReimbursement: (input: ReimbursementSubmission) => string | undefined
  fundingCases: FundingCase[]
  fundingGroups: FundingGroup[]
  fundingIdentity: typeof fundingActors[number]
  setFundingIdentity: (identity: typeof fundingActors[number]) => void
  sendForFunding: (id: string) => string | undefined
  advanceFunding: (id: string, action: FundingAction, reason: string, actor: FundingActor) => string | undefined
  decideFundingGroup: (command: GroupCommand, actor: FundingActor) => string | undefined
  cardVersions: Record<string,{version:number;at:string}>
  covered: Covered[]
  work: Work[]
  startWork: (kind:Work['kind'],subject:string,rows?:CensusRow[],claimId?:string,change?:MemberChange)=>string
  advanceWork: (id:string,next:string,body:string)=>string
  encounters: Encounter[]
  activeFacilityId: string
  setActiveFacility: (id: string) => void
  createEncounter: (input: { memberId: string; category: EncounterCategory; type: string; date: string; description: string; careRequestId?: string }) => string | undefined
  updateEncounterStatus: (id: string, status: EncounterStatus, note?: string) => boolean
  submitProviderAuthorization: (input: { memberId: string; type: CareType; note: string; estimatedAmount?: number; details?: AdmissionDetails; attachments?: { title: string; file: NonNullable<Document['file']> }[] }) => string | undefined
  respondToProviderCase: (id: string, note: string) => boolean
  submitProviderClaim: (input: { memberId: string; encounterId?: string; careRequestId?: string; benefit: BenefitId; type: 'Reimbursement' | 'Hospitalization' | 'Diagnostics'; requested: number; items?: { label: string; amount: number }[]; documents?: { title: string; category: DocumentCategory; file?: { bytes: number; format: string } }[] }) => string | undefined
  resubmitProviderClaim: (claimId: string, additionalNote: string, file?: { bytes: number; format: string }) => boolean
  providerReplyTicket: (id: string, body: string) => boolean
  addDocumentMetadata: (input: { title: string; category: DocumentCategory; memberId: string; claimId?: string; careRequestId?: string; file?: { bytes: number; format: string } }) => string
  audit: Audit[]
  compactQueue: boolean
  respondToRequest: (id:string, body:string)=>boolean
  setCompact: (value: boolean) => void
  review: (id: string, next: ClaimStatus | 'Internal note', reason: string, amount?: number) => string | undefined
  communicate: (id: string, action: 'Reply'|'Internal note'|'Resolve'|'Reopen', body: string) => boolean
  draft: CareDraft; favorites: string[]; preferences: Preferences
  updateDraft: (change: Partial<CareDraft>) => void
  startDraft: (draft: Partial<CareDraft>) => void
  submitDraft: () => string | undefined
  toggleFavorite: (id: string) => void
  attachReceipt: (claimId: string, file: NonNullable<Document['file']>) => boolean
  createTicket: (input: Pick<SupportTicket, 'type' | 'memberId' | 'claimId' | 'subject'>) => string | undefined
  setPreferences: (preferences: Preferences) => void
  reset: () => void
}

const defaultPreferences = { showActivity: true, reminderCards: true }
const seed = (showcase = false) => {
  const records = seedMemberRecords(showcase)
  const supplemental = showcase ? policyShowcase() : { claims: [], documents: [] }
  return {
    ...records,
    claims: [...records.claims, ...supplemental.claims],
    documents: [...records.documents, ...supplemental.documents],
    encounters: records.encounters ?? [],
    activeFacilityId: 'willow-hospital',
    memberPolicyId: policy.id,
    audit: [] as Audit[],
    cardVersions: {},
    fundingCases: [] as FundingCase[],
    fundingGroups: [] as FundingGroup[],
    fundingIdentity: fundingActors[0] as typeof fundingActors[number],
    covered: [
      {id:'CC-E-2101',name:'Amna Haleem',age:34,relation:'Employee',employeeId:'',department:'Design',planId:policy.planId,policyId:policy.id,status:'Active',color:'mint'},
      {id:'CC-E-2102',name:'Zaid Rafi',age:41,relation:'Employee',employeeId:'',department:'Operations',planId:policy.planId,policyId:policy.id,status:'Active',color:'sky'}
    ] as Covered[],
    work: [
      { id: 'INS-REVIEW-01', claimId: 'CLM-26004', subject: 'Admission invoice reconciliation', status: 'Partner review', body: 'Review the hospital invoice against the admission benefit before the reconciliation meeting.' },
      { id: 'INS-REVIEW-02', claimId: 'CLM-26001', subject: 'Outpatient billing classification', status: 'Completed', body: 'Confirmed the consultation belongs in the outpatient reporting category.' },
    ].map(({ body, ...item }): Work => ({ ...item, kind: 'Escalation', partnerId: 'INS-HARBOR', rows: [],
      events: [{ actor: 'TPA portfolio desk', status: 'Partner review', body: 'Invoice referred for advisory review.', at: '2026-11-24T09:00:00Z' },
        { actor: item.status === 'Completed' ? 'Harbor Mutual' : 'TPA portfolio desk', status: item.status, body, at: '2026-11-25T12:00:00Z' }] })),
    compactQueue: false,
    draft: initialDraft,
    favorites: [],
    preferences: defaultPreferences,
  }
}

export function validateCareStep(draft: CareDraft, step: number) {
  if (step === 1 && !householdOf(useMyCare.getState().covered).some(m=>m.id===draft.memberId&&m.status==='Active')) return 'Choose a family member to continue.'
  if (step === 2 && !draft.type) return 'Choose a type of care to continue.'
  if (step === 3 && draft.type && careOptions[draft.type].providerType && providerById(draft.providerId)?.type !== careOptions[draft.type].providerType) return 'Choose a matching demo provider.'
  if (step === 5 && draft.type === 'reimbursement' && (!/^[0-9]+$/.test(draft.amount) || Number(draft.amount) < 1 || Number(draft.amount) > 9999999)) return 'Enter a sample amount from PKR 1 to PKR 9,999,999.'
  if (step === 5 && !draft.checklist) return 'Confirm that you reviewed the demo checklist.'
}

export const useMyCare = create<MyCare>()(persist((set, get) => ({
  ...seed(),
  selectMemberPolicy: memberPolicyId => {
    if (contractById(memberPolicyId)) set({ memberPolicyId })
  },
  submitReimbursement: input => {
    if (useDemo.getState().activeRole !== 'member') return
    const state = get()
    const contract = contractById(input.policyId)
    if (!contract || demoDate < contract.startsOn || demoDate > contract.endsOn) return
    const patient = policyMembers(contract, householdOf(state.covered)).find(member => member.id === input.memberId)
    if (patient?.status !== 'Active' || !contract.plan.benefits.some(benefit => benefit.id === input.benefit && benefit.id !== 'room')) return
    if (!Number.isSafeInteger(input.amount) || input.amount < 1 || input.amount > 9999999) return
    if (!input.submissionId || !input.attachments.length || input.attachments.length > maxReimbursementDocuments ||
      !input.attachments.every(validReimbursementAttachment)) return
    const existing = state.claims.find(claim => claim.submissionId === input.submissionId)
    if (existing) return existing.memberId === input.memberId && existing.policyId === input.policyId ? existing.id : undefined

    const id = nextClaimReference(state.claims)
    const at = new Date().toISOString()
    const claim: Claim = {
      id, memberId: patient.id, policyId: contract.id, submissionId: input.submissionId, benefit: input.benefit,
      type: 'Reimbursement', status: 'Submitted', requested: input.amount, submittedAt: at,
      events: [{ id: 'submitted', at, label: 'Submitted', note: 'Reimbursement submitted through MyCare.' }],
    }
    const documents: Document[] = input.attachments.map(({ type, file }, index) => ({
      id: id + '-document-' + (index + 1), title: type, category: 'Reimbursement receipts',
      memberId: patient.id, claimId: id, date: at, file: { format: file.format, bytes: file.bytes },
    }))
    set({ claims: [...state.claims, claim], documents: [...state.documents, ...documents] })
    return id
  },
  setFundingIdentity: (fundingIdentity) => {
    if (useDemo.getState().activeRole === 'insurance' && fundingActors.includes(fundingIdentity)) set({ fundingIdentity })
  },
  sendForFunding: (id) => {
    const state = get()
    const claim = scopedClaims(state.claims, state.covered).find(record => record.id === id)
    const previous = state.fundingCases.find(item => item.claimId === id)
    if (useDemo.getState().activeRole !== 'operations' || !claim || claim.status !== 'Approved' ||
      !Number.isSafeInteger(claim.approved) || !claim.approved || claim.approved < 1 || claim.approved > claim.requested ||
      !claim.events.length || (previous && previous.status !== 'Returned')) return 'Choose a validated, unfunded claim assigned to Harbor Mutual.'
    set({ fundingCases: [...state.fundingCases.filter(item => item.claimId !== id), {
      claimId: id, amount: claim.approved, claimVersion: claim.events.at(-1)!.id, status: 'Pending Review',
      history: [...(previous?.history ?? []), { id: 'FUND-' + id + '-' + ((previous?.history.length ?? 0) + 1), actor: 'TPA Operations', action: 'Send for funding', reason: '', at: new Date().toISOString() }],
    }] })
  },
  decideFundingGroup: (command, actor) => {
    const state = get()
    const role = useDemo.getState().activeRole
    if (actor === 'Finance Head' ? role !== 'operations' : role !== 'insurance' || actor !== state.fundingIdentity) return 'Switch to the authorized workspace identity.'
    const claims = scopedClaims(state.claims, state.covered)
    const assigned = new Set(claims.map(claim => claim.id))
    const at = new Date().toISOString()
    const result = applyFundingGroup({
      command, actor, groups: state.fundingGroups, cases: state.fundingCases.filter(item => assigned.has(item.claimId)), claims, at,
    })
    if (typeof result === 'string') return result
    const patches = new Map(result.patches.map(item => [item.claimId, item]))
    const returned = new Set(result.returned)
    const group = result.group
    const claimsAfter = state.claims.map(claim => {
      if (!returned.has(claim.id)) return claim
      const requirement = patches.get(claim.id)!.history.at(-1)!.reason
      return {
        ...claim, requirement, status: 'Returned' as const,
        events: [...claim.events, { id: group.id + '-return', label: 'Returned', at, note: requirement }],
      }
    })
    set({
      fundingGroups: state.fundingGroups.some(item => item.id === group.id)
        ? state.fundingGroups.map(item => item.id === group.id ? group : item) : [...state.fundingGroups, group],
      fundingCases: state.fundingCases.map(item => patches.get(item.claimId) ?? item),
      claims: claimsAfter,
    })
  },
  advanceFunding: (id, action, reason, actor) => {
    const state = get()
    const role = useDemo.getState().activeRole
    if (actor === 'Finance Head' ? role !== 'operations' : role !== 'insurance' || actor !== state.fundingIdentity) return 'Switch to the authorized workspace identity.'
    const claims = scopedClaims(state.claims, state.covered)
    const item = state.fundingCases.find(record => record.claimId === id)
    if (!item) return 'Funding record unavailable.'
    const error = fundingError(item, claims.find(record => record.id === id), actor, action, reason, poolMetrics(state.fundingCases, state.claims).free)
    if (error) return error
    const updated: FundingCase = {
      ...item, status: fundingRules[action].to,
      history: [...item.history, { id: 'FUND-' + id + '-' + (item.history.length + 1), actor, action, reason: reason.trim(), at: new Date().toISOString() }],
    }
    set({ fundingCases: state.fundingCases.map(record => record.claimId === id ? updated : record) })
  },
  setActiveFacility: (activeFacilityId) => set({ activeFacilityId }),
  createEncounter: (input) => {
    const state = get()
    const member=roster(state.covered).find(m=>m.id===input.memberId)
    if(useDemo.getState().activeRole!=='provider'||!member||member.status!=='Active'||!facilityEntitlement(state.activeFacilityId,member.policyId))return undefined
    const at = new Date().toISOString()
    const id = 'ENC-' + (26001 + (state.encounters?.length ?? 0))
    const encounter: Encounter = {
      ...input,
      id,
      facilityId: state.activeFacilityId,
      status: 'In progress',
      createdAt: at,
      events: [
        { id: 'registered', at, label: 'Encounter Registered', note: input.description || 'Registered at facility reception.' }
      ]
    }
    const audit: Audit = {
      id: crypto.randomUUID(),
      at,
      actor: 'Provider reception',
      record: id,
      action: 'Encounter created',
      current: 'In progress',
      reason: input.type + ' (' + input.category + ')'
    }
    set({ encounters: [encounter, ...(state.encounters ?? [])], audit: [audit, ...state.audit] })
    return id
  },
  updateEncounterStatus: (id, status, note) => {
    const state = get()
    const enc = state.encounters.find(e => e.id === id)
    if (!enc) return false
    const at = new Date().toISOString()
    const events = [...enc.events, { id: crypto.randomUUID(), at, label: status, note: note || 'Status updated by facility staff.' }]
    const updated: Encounter = { ...enc, status, events }
    const audit: Audit = {
      id: crypto.randomUUID(),
      at,
      actor: 'Provider staff',
      record: id,
      action: 'Status updated',
      previous: enc.status,
      current: status,
      reason: note
    }
    set({ encounters: state.encounters.map(e => e.id === id ? updated : e), audit: [audit, ...state.audit] })
    return true
  },
  submitProviderAuthorization: (input) => {
    const state = get()
    const member=roster(state.covered).find(m=>m.id===input.memberId)
    if(useDemo.getState().activeRole!=='provider'||!member||member.status!=='Active'||!facilityEntitlement(state.activeFacilityId,member.policyId))return undefined
    const facility = providerById(state.activeFacilityId)
    if (input.details && (facility?.type !== 'Hospital' ||
      !Number.isSafeInteger(input.estimatedAmount) || input.estimatedAmount! < 1 ||
      !Number.isSafeInteger(input.details.expectedDays) || input.details.expectedDays < 1 ||
      !['ID back', 'Health card'].every(title => input.attachments?.some(attachment => attachment.title === title)) ||
      state.requests.some(request => request.memberId === member.id && request.providerId === facility.id &&
        request.admissionDetails?.admissionDate === input.details?.admissionDate && request.status !== 'Rejected'))) return undefined
    const at = new Date().toISOString()
    const id = 'CARE-' + (26001 + state.requests.length)
    const facilityName = facility?.name ?? 'Provider'
    const event = { id: 'submitted', at, label: 'Submitted', note: 'Pre-authorization requested by ' + facilityName + '. ' + input.note }
    const request: CareRequest = {
      id,
      memberId: input.memberId,
      providerId: state.activeFacilityId,
      type: input.type,
      estimatedAmount: input.estimatedAmount,
      admissionDetails: input.details,
      createdAt: at,
      status: 'Submitted',
      events: [event]
    }
    const audit: Audit = {
      id: crypto.randomUUID(),
      at,
      actor: facilityName,
      record: id,
      action: 'Authorization submitted',
      current: 'Submitted',
      reason: input.note || 'Requested by provider'
    }
    const attachments: Document[] = (input.attachments ?? []).map(({ title, file }, index) => ({
      id: id + '-attachment-' + index, title, file, category: 'Admission records', memberId: member.id,
      date: at, careRequestId: id,
    }))
    set({ requests: [...state.requests, request], documents: [...state.documents, ...attachments], audit: [audit, ...state.audit] })
    return id
  },
  respondToProviderCase: (id, note) => {
    if(useDemo.getState().activeRole!=='provider'||!note.trim())return false
    const state = get()
    const facility = providerById(state.activeFacilityId)
    const actor = facility?.name ?? 'Provider staff'
    const at = new Date().toISOString()
    const claim = state.claims.find(c => c.id === id && c.providerId===state.activeFacilityId)
    if (claim && claim.status === 'More Information Required') {
      const updated: Claim = {
        ...claim,
        status: 'Under Review',
        missing: undefined,
        events: [
          ...claim.events,
          { id: crypto.randomUUID(), at, label: 'Under Review', note: 'Provider response: ' + note.trim() }
        ]
      }
      const audit: Audit = {
        id: crypto.randomUUID(),
        at,
        actor,
        record: id,
        action: 'Provider response',
        previous: 'More Information Required',
        current: 'Under Review',
        reason: note.trim()
      }
      set({ claims: state.claims.map(c => c.id === id ? updated : c), audit: [audit, ...state.audit] })
      return true
    }
    const req = state.requests.find(r => r.id === id && r.providerId===state.activeFacilityId)
    if (req && req.status === 'More Information Required') {
      const updated: CareRequest = {
        ...req,
        status: 'Under Review',
        events: [
          ...req.events,
          { id: crypto.randomUUID(), at, label: 'Under Review', note: 'Provider response: ' + note.trim() }
        ]
      }
      const audit: Audit = {
        id: crypto.randomUUID(),
        at,
        actor,
        record: id,
        action: 'Provider response',
        previous: 'More Information Required',
        current: 'Under Review',
        reason: note.trim()
      }
      set({ requests: state.requests.map(r => r.id === id ? updated : r), audit: [audit, ...state.audit] })
      return true
    }
    return false
  },
  submitProviderClaim: (input) => {
    const state = get()
    const member=roster(state.covered).find(m=>m.id===input.memberId)
    if(useDemo.getState().activeRole!=='provider'||!member||member.status!=='Active'||!facilityEntitlement(state.activeFacilityId,member.policyId)||!Number.isSafeInteger(input.requested)||input.requested<1)return undefined
    if(input.encounterId&&!state.encounters.some(e=>e.id===input.encounterId&&e.facilityId===state.activeFacilityId&&e.memberId===member.id))return undefined
    if(input.careRequestId&&!state.requests.some(r=>r.id===input.careRequestId&&r.providerId===state.activeFacilityId&&r.memberId===member.id))return undefined
    const at = new Date().toISOString()
    const id = nextClaimReference(state.claims)
    const facility = providerById(state.activeFacilityId)
    const facilityName = facility?.name ?? 'Provider facility'
    const event = { id: 'submitted', at, label: 'Submitted', note: 'Claim invoice submitted by ' + facilityName + '.' }
    const claim: Claim = {
      id,
      memberId: input.memberId,
      providerId: state.activeFacilityId,
      benefit: input.benefit,
      type: input.type,
      status: 'Submitted',
      requested: input.requested,
      submittedAt: at,
      events: [event],
      careRequestId: input.careRequestId,
    }
    const newDocs: Document[] = (input.documents ?? []).map((d, i) => ({
      id: 'DOC-' + id + '-' + (i + 1),
      title: d.title || ('Provider bill · ' + id),
      category: d.category,
      memberId: input.memberId,
      claimId: id,
      date: at,
      file: d.file,
    }))
    // Also generate official claim statement
    const statement: Document = {
      id: 'DOC-STMT-' + id,
      title: 'Provider billing statement · ' + id,
      category: 'Claim statements',
      memberId: input.memberId,
      claimId: id,
      date: at,
    }
    const audit: Audit = {
      id: crypto.randomUUID(),
      at,
      actor: facilityName,
      record: id,
      action: 'Claim submitted',
      current: 'Submitted',
      reason: 'Requested PKR ' + input.requested.toLocaleString('en-PK')
    }
    // If encounter linked, associate with claim
    const encounters = input.encounterId
      ? state.encounters.map(e => e.id === input.encounterId ? { ...e, claimId: id } : e)
      : state.encounters
    set({
      claims: [...state.claims, claim],
      documents: [...state.documents, statement, ...newDocs],
      encounters,
      audit: [audit, ...state.audit]
    })
    return id
  },
  resubmitProviderClaim: (claimId, additionalNote, file) => {
    const state = get()
    const claim = state.claims.find(c => c.id === claimId)
    if (useDemo.getState().activeRole!=='provider'||!claim || claim.providerId!==state.activeFacilityId||claim.status !== 'More Information Required') return false
    const at = new Date().toISOString()
    const facility = providerById(state.activeFacilityId)
    const actor = facility?.name ?? 'Provider billing'
    const docs = [...state.documents]
    if (file) {
      docs.push({
        id: 'DOC-CORRECTION-' + claimId + '-' + at,
        title: 'Correction attachment · ' + claimId,
        category: 'Claim statements',
        memberId: claim.memberId,
        claimId,
        date: at,
        file
      })
    }
    const updated: Claim = {
      ...claim,
      status: 'Under Review',
      missing: undefined,
      events: [
        ...claim.events,
        { id: crypto.randomUUID(), at, label: 'Under Review', note: 'Claim amended and resubmitted. ' + additionalNote.trim() }
      ]
    }
    const audit: Audit = {
      id: crypto.randomUUID(),
      at,
      actor,
      record: claimId,
      action: 'Claim resubmitted',
      previous: 'More Information Required',
      current: 'Under Review',
      reason: additionalNote.trim()
    }
    set({ claims: state.claims.map(c => c.id === claimId ? updated : c), documents: docs, audit: [audit, ...state.audit] })
    return true
  },
  providerReplyTicket: (id, body) => {
    const state = get()
    const ticket = state.tickets.find(t => t.id === id)
    if (useDemo.getState().activeRole!=='provider'||!ticket||ticket.providerId!==state.activeFacilityId||ticket.status==='Resolved'||(ticket.claimId&&!state.claims.some(c=>c.id===ticket.claimId&&c.providerId===state.activeFacilityId))||!body.trim()) return false
    const at = new Date().toISOString()
    const facility = providerById(state.activeFacilityId)
    const actor = facility?.name ?? 'Provider desk'
    const replies = [...(ticket.replies ?? []), { at, body: body.trim(), actor }]
    const audit: Audit = {
      id: crypto.randomUUID(),
      at,
      actor,
      record: id,
      action: 'Provider inquiry',
      previous: ticket.status,
      current: ticket.status,
      reason: body.trim()
    }
    set({ tickets: state.tickets.map(t => t.id === id ? { ...t, replies } : t), audit: [audit, ...state.audit] })
    return true
  },
  addDocumentMetadata: (input) => {
    const state = get()
    const id = 'DOC-PRV-' + crypto.randomUUID().slice(0, 8)
    const at = new Date().toISOString()
    const doc: Document = { ...input, id, date: at }
    const audit: Audit = {
      id: crypto.randomUUID(),
      at,
      actor: providerById(state.activeFacilityId)?.name ?? 'Provider staff',
      record: id,
      action: 'Document uploaded',
      current: input.category,
      reason: input.title
    }
    set({ documents: [...state.documents, doc], audit: [audit, ...state.audit] })
    return id
  },
  respondToRequest: (id,body) => {
    const state=get(), request=state.requests.find(r=>r.id===id)
    if(useDemo.getState().activeRole!=='member'||request?.status!=='More Information Required'||!householdOf(state.covered).some(m=>m.id===request.memberId)||!body.trim())return false
    const at=new Date().toISOString(),eventId=crypto.randomUUID()
    set({requests:state.requests.map(r=>r.id!==id?r:{...r,status:'Under Review',events:[...r.events,{id:eventId,at,label:'Under Review',note:'Member response: '+body.trim()}]}),audit:[{id:eventId,actor:'Member',at,action:'Information supplied',previous:request.status,current:'Under Review',record:id,reason:body.trim()},...state.audit]})
    return true
  },
  startWork: (kind,subject,rows=[],claimId,change) => {
    const state=get(), role=useDemo.getState().activeRole
    if(!subject.trim())return 'Enter a subject.'
    if(kind==='Escalation'){
      if(role!=='operations'||!scopedClaims(state.claims,state.covered).some(c=>c.id===claimId)||state.work.some(w=>w.claimId===claimId&&w.status!=='Completed'))return 'This claim cannot be escalated.'
    }else if(role!=='hr'&&!(role==='member'&&kind==='Card'&&change))return 'Open the HR workspace.'
    if(change){
      const target=roster(state.covered).find(m=>m.id===change.memberId)
      if(!target||(role==='member'&&target.id!=='CC-M-1048'&&!('employeeId'in target&&target.employeeId==='CC-M-1048')&&!members.some(m=>m.id===target.id)))return 'Member unavailable.'
      if(state.work.some(w=>w.kind===kind&&w.change?.memberId===target.id&&!['Approved','Rejected'].includes(w.status)))return 'A request of this type is already open.'
      if(kind==='Correction'&&(!change.name?.trim()||!change.department?.trim()||!change.dob||!/^\d{4}-\d{2}-\d{2}$/.test(change.dob)||!Number.isFinite(Date.parse(change.dob))||new Date(change.dob).toISOString().slice(0,10)!==change.dob||ageOf(change.dob)<(target.relation==='Child'?0:18)||ageOf(change.dob)>(target.relation==='Child'?25:100)||(change.contact&&!/^[^\s@]+@[^\s@]+\.example$/i.test(change.contact))))return 'Check name, department, relationship age and synthetic .example contact.'
      if(kind==='Coverage'&&(change.planId!==policy.planId||!['Active','Inactive'].includes(change.status??'')))return 'Select a configured plan and coverage status.'
    }
    if(kind==='Enrollment'&&(!rows.length||rows.some(r=>validate(r,rows,state.covered))))return 'Correct the enrollment rows first.'
    const id='ADM-'+crypto.randomUUID().slice(0,8),at=new Date().toISOString(),status=kind==='Escalation'?'Partner review':role==='member'?'Submitted':'Draft'
    set({work:[{id,kind,subject,rows,claimId,change,partnerId:kind==='Escalation'?partner.id:undefined,status,events:[{actor:role!,at,status,body:subject}]},...state.work],audit:[{id:crypto.randomUUID(),record:id,actor:role!,action:status,at},...state.audit]})
    return ''
  },
  advanceWork: (id,next,body) => {
    const state=get(), row=state.work.find(w=>w.id===id), role=useDemo.getState().activeRole
    if(!row)return 'Request unavailable.'
    const rules:Record<string,string[]>=row.kind==='Escalation'?{
      'insurance:Partner review':['Acknowledged','Clarification requested','Completed'],
      'insurance:Acknowledged':['Clarification requested','Completed'],
      'insurance:Clarification answered':['Completed','Clarification requested'],
      'operations:Clarification requested':['Clarification answered']
    }:{
      'hr:Draft':['Submitted'],'hr:More Information Required':['Under Review'],
      'operations:Submitted':['Under Review'],'operations:Under Review':['More Information Required','Approved','Rejected']
    }
    if(!rules[role+':'+row.status]?.includes(next)||(role==='insurance'&&row.partnerId!==partner.id))return 'Action unavailable for this status.'
    if(!['Submitted','Acknowledged','Approved'].includes(next)&&!(next==='Under Review'&&role==='operations')&&!body.trim())return 'Enter a response or reason.'
    const at=new Date().toISOString()
    let {covered,documents,cardVersions}=state
    if(next==='Approved'&&row.kind==='Enrollment'){
      if(demoDate<policy.startsOn||demoDate>policy.endsOn)return 'Requires policy configuration/review.'
      const error=row.rows.map(r=>validate(r,row.rows,covered)).find(Boolean)
      if(error)return error
      const additions:Covered[]=row.rows.map(r=>({id:r.id,name:r.name,age:ageOf(r.dob),relation:r.relation as Covered['relation'],employeeId:r.employeeId,department:r.department,planId:r.planId,policyId:policy.id,status:'Active',color:'mint'}))
      covered=[...covered,...additions]
      documents=[...documents,...additions.map(r=>({id:'CARD-'+r.id,memberId:r.id,title:'Digital health card',date:at,category:'Digital cards' as const}))]
    }
    let history=body.trim()
    if(next==='Approved'&&row.change){
      const {memberId,name,dob,department,contact,status,planId}=row.change
      const current=roster(covered).find(m=>m.id===memberId)
      if(!current)return 'Member unavailable.'
      if(row.kind==='Card'){
        if(current.status!=='Active')return 'Active coverage is required for a demo card.'
        const version=(cardVersions[memberId]?.version??1)+1
        cardVersions={...cardVersions,[memberId]:{version,at}}
        history='Demo card version '+version+' fulfilled for '+memberId
      }else if(row.kind==='Correction'||row.kind==='Coverage'){
        const prior=covered.find(m=>m.id===memberId)
        const employeeId=current.relation==='Employee'?'':prior?.employeeId??'CC-M-1048'
        const updated:Covered={...current,employeeId,department:department??prior?.department??'Studio'}
        if(row.kind==='Correction')Object.assign(updated,{name,dob,age:ageOf(dob!),contact})
        else Object.assign(updated,{status,planId})
        history=row.kind==='Correction'?('Before: '+JSON.stringify({name:current.name,age:current.age,dob:prior?.dob,department:prior?.department,contact:prior?.contact})+' · After: '+JSON.stringify({name,dob,department,contact})):(current.status+' / '+current.planId+' → '+status+' / '+planId)
        covered=[...covered.filter(m=>m.id!==memberId),updated]
      }
    }
    set({covered,documents,cardVersions,work:state.work.map(w=>w.id===id?{...w,status:next,events:[...w.events,{actor:role!,at,status:next,body:history}]}:w),audit:[{id:crypto.randomUUID(),record:id,actor:role!,action:next,at,previous:row.status,current:next,reason:history},...state.audit]})
    return ''
  },
  setCompact: compactQueue => set({compactQueue}),
  review: (id,next,reason,amount) => {
    if (useDemo.getState().activeRole !== 'operations') return 'Enter the TPA demo workspace first.'
    const state=get()
    const row=state.claims.find(r=>r.id===id) ?? state.requests.find(r=>r.id===id && r.type!=='reimbursement')
    if (!row || (next!=='Internal note' && !transitions(row).includes(next))) return 'This action is unavailable for the current status.'
    reason=reason.trim()
    if ((['Rejected','More Information Required','Internal note','Payment On Hold','Payment Being Redone','Cancelled'].includes(next) || row.status === 'Returned') && !reason) return 'Enter a written reason or note.'
    if (isClaim(row) && row.status === 'Returned' && next === 'Under Review' &&
      (!Number.isSafeInteger(amount) || amount! < 1 || amount! > 9999999)) return 'Enter a corrected whole PKR amount from 1 to 9,999,999.'
    if (isClaim(row) && next==='Approved' && (!Number.isSafeInteger(amount) || amount! < 1 || amount! > row.requested)) return 'Enter a whole PKR amount between 1 and the requested amount.'
    if (next === 'Payment Processing' && get().fundingCases.some(item => item.claimId === id && !isFunded(item))) return 'Finish the assigned insurer funding workflow before starting payment.'
    if (isClaim(row) && ['Payment Processing','Settled','Payment Being Redone'].includes(next) && !(row.approved && row.approved > 0 && row.approved <= row.requested)) return 'A valid approved amount is required.'
    const at=new Date().toISOString()
    const entry: Audit={id:crypto.randomUUID(),at,actor:'TPA reviewer',record:id,action:next,previous:row.status,current:next==='Internal note'?row.status:next,reason}
    const audit=[entry,...state.audit]
    if(next==='Internal note'){set({audit});return}
    const events=[...row.events,{id:entry.id,label:next,at,note:reason || 'Recorded by the demo TPA reviewer.'}]
    if(isClaim(row)){
      const attemptState = { 'Payment Processing': 'Started', 'Payment On Hold': 'Held', 'Payment Being Redone': 'Retried', Settled: 'Paid' } as const
      const attempt = attemptState[next as keyof typeof attemptState]
      const previousAttempts = row.paymentAttempts ?? []
      const retryCount = previousAttempts.filter(item => item.state === 'Retried').length
      const reference = attempt === 'Retried' ? 'PAY-' + row.id + '-R' + (retryCount + 1)
        : previousAttempts.at(-1)?.reference ?? 'PAY-' + row.id
      const payment = next === 'Settled' ? { reference, recordedAt: at } : row.payment
      const corrected = row.status === 'Returned' && next === 'Under Review'
      const version = row.version ?? 1
      const priorVersions = corrected ? [...(row.priorVersions ?? []), {
        version, status: 'Superseded' as const, requested: row.requested, approved: row.approved,
        requirement: row.requirement, events: row.events,
      }] : row.priorVersions
      const updated: Claim = {
        ...row, status: next, events: corrected ? [{ ...events.at(-1)!, note: 'Corrected version ' + (version + 1) + '. ' + reason }] : events,
        payment, paymentAttempts: attempt ? [...previousAttempts, { reference, state: attempt, at, reason }] : row.paymentAttempts,
        approved: corrected ? undefined : next === 'Approved' ? amount : row.approved,
        requested: corrected ? amount! : row.requested, version: corrected ? version + 1 : row.version, priorVersions,
        requirement: corrected ? undefined : row.requirement,
        missing: next === 'More Information Required' ? { label: reason, requestedAt: at } : undefined,
      }
      set({audit,claims:state.claims.map(r=>r.id===id?updated:r)})
    }else if(next==='Submitted'||next==='Under Review'||next==='More Information Required'||next==='Approved'||next==='Rejected'){
      const documents=next==='Approved'?[...state.documents,{id:'DOC-'+id,title:'Demo authorization · '+id,category:'Pre-authorization letters' as const,memberId:row.memberId,careRequestId:id,date:at}]:state.documents
      set({audit,documents,requests:state.requests.map(r=>r.id===id?{...r,status:next,events}:r)})
    }
  },
  communicate: (id,action,body) => {
    const state=get(), ticket=state.tickets.find(t=>t.id===id)
    if(useDemo.getState().activeRole!=='operations' || !ticket || (['Reply','Internal note'].includes(action) && !body.trim()) || (action==='Reopen') !== (ticket.status==='Resolved')) return false
    const status=action==='Resolve'?'Resolved':action==='Reopen'?'Submitted for review':ticket.status
    const at=new Date().toISOString()
    set({tickets:state.tickets.map(t=>t.id!==id?t:{...t,status,replies:action==='Reply'?[...(t.replies??[]),{at,body:body.trim(),actor:'TPA reviewer'}]:t.replies}),audit:[{id:crypto.randomUUID(),actor:'TPA reviewer',record:id,action,at,previous:ticket.status,current:status,reason:body.trim()},...state.audit]})
    return true
  },
  updateDraft: (change) => set((state) => ({ draft: { ...state.draft, ...change } })),
  startDraft: (draft) => set({ draft: { ...initialDraft, ...draft } }),
  submitDraft: () => {
    const { draft, claims, requests, documents } = get()
    if (!draft.type || draft.step !== 6 || [1, 2, 3, 5].some((step) => validateCareStep(draft, step))) return
    const at = new Date().toISOString()
    const id = 'CARE-' + (26001 + requests.length)
    const event = { id: 'submitted', at, label: 'Submitted', note: 'Created in this browser for demo review.' }
    const request: CareRequest = { id, memberId: draft.memberId, providerId: draft.providerId || undefined, type: draft.type, createdAt: at, status: 'Submitted', events: [event] }
    if (draft.type === 'reimbursement') {
      const claimId = nextClaimReference(claims)
      const claim: Claim = { id: claimId, careRequestId: id, memberId: draft.memberId, providerId: request.providerId, type: 'Reimbursement', benefit: careBenefit(draft.type, providerById(request.providerId)).id, status: 'Submitted', requested: Number(draft.amount), submittedAt: at, events: [event] }
      const statement: Document = { id: 'DOC-' + claimId, title: 'Claim statement · ' + claimId, category: 'Claim statements', memberId: draft.memberId, claimId, date: at }
      set({ claims: [...claims, claim], documents: [...documents, statement], requests: [...requests, request], draft: initialDraft })
    } else {
      set({ requests: [...requests, request], draft: initialDraft })
    }
    return id
  },
  toggleFavorite: (id) => set(({ favorites }) => ({ favorites: favorites.includes(id) ? favorites.filter((value) => value !== id) : [...favorites, id] })),
  attachReceipt: (claimId, file) => {
    const { claims, documents } = get()
    const claim = claims.find(record => record.id === claimId && claimMember(record, householdOf(get().covered)))
    if (!claim?.missing || claim.status !== 'More Information Required') return false
    const at = new Date().toISOString()
    const attachment: Document = { id: 'DOC-RECEIPT-' + claimId + '-' + at, title: 'Demo receipt attachment', category: 'Reimbursement receipts', date: at, memberId: claim.memberId, claimId, file }
    const updated: Claim = { ...claim, missing: undefined, status: 'Under Review', events: [...claim.events, { id: 'receipt-' + at, label: 'Document metadata received', at, note: 'The browser kept the attachment format and file size.' }, { id: 'review-resumed-' + at, label: 'Under Review', at, note: 'The sample review has resumed.' }] }
    set({ claims: claims.map((record) => record.id === claimId ? updated : record), documents: [...documents, attachment] })
    return true
  },
  createTicket: (input) => {
    const { tickets, claims } = get()
    if (!householdOf(get().covered).some(m=>m.id===input.memberId) || !input.subject.trim() || (input.claimId && !claims.some((claim) => claim.id === input.claimId && claim.memberId === input.memberId))) return
    const id = 'SUP-' + (26001 + tickets.filter(ticket => !ticket.providerId).length)
    const ticket: SupportTicket = { ...input, id, status: 'Submitted for review', createdAt: new Date().toISOString() }
    set({ tickets: [ticket, ...tickets] })
    return id
  },
  setPreferences: (preferences) => set({ preferences }),
  reset: () => set({...seed(true),audit:[{id:crypto.randomUUID(),actor:'Demo user',record:'Workspace',action:'Demo reset',at:new Date().toISOString()}]}),
}), { name: 'crescent-mycare-v1', merge: (persisted, current) => {
  const saved = { ...current, ...(persisted as Partial<MyCare>) }
  saved.tickets = [...saved.tickets, ...current.tickets.filter(ticket => !saved.tickets.some(row => row.id === ticket.id))]
  saved.work = [...saved.work, ...current.work.filter(item => !saved.work.some(row => row.id === item.id))]
  return saved
} }))
