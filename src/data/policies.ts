import { plan, policy } from './memberData'
import type { Claim, Member, Plan, Policy } from './memberTypes'

export type PolicyContract = Policy & {
  kind: 'Hospitalization' | 'OPD' | 'Parents hospitalization'
  plan: Plan
  limitBasis: 'individual' | 'household'
  insurerId: string
}

const opdId = 'CC-POL-26021'
const parentsId = 'CC-POL-26024'
const insurerId = 'INS-HARBOR'

export const contracts: PolicyContract[] = [
  { ...policy, kind: 'Hospitalization', plan, limitBasis: 'individual', insurerId },
  {
    ...policy, id: opdId, kind: 'OPD', planId: 'outpatient-plus',
    limitBasis: 'household', insurerId,
    plan: {
      id: 'outpatient-plus', name: 'Outpatient Plus',
      benefits: plan.benefits.filter(benefit => benefit.id === 'clinic' || benefit.id === 'lab')
        .map(benefit => ({ ...benefit, amount: benefit.id === 'clinic' ? 60000 : 30000, unit: 'shared per policy year' })),
    },
  },
  {
    ...policy, id: parentsId, kind: 'Parents hospitalization', planId: 'parents-essential',
    limitBasis: 'individual', insurerId,
    plan: {
      id: 'parents-essential', name: 'Parents Essential',
      benefits: plan.benefits.filter(benefit => benefit.id === 'hospital' || benefit.id === 'room')
        .map(benefit => ({ ...benefit, amount: benefit.id === 'hospital' ? 300000 : 7500 })),
    },
  },
]

export const parentMembers: Member[] = [
  { id: 'CC-P-1052', name: 'Farah Khan', relation: 'Parent', age: 64, status: 'Active', color: 'rose', policyId: parentsId, planId: 'parents-essential' },
  { id: 'CC-P-1053', name: 'Kamal Khan', relation: 'Parent', age: 67, status: 'Active', color: 'sky', policyId: parentsId, planId: 'parents-essential' },
]

const enrollment: Record<string, string[]> = {
  [opdId]: ['CC-M-1048', 'CC-M-1049', 'CC-M-1050'],
  [parentsId]: parentMembers.map(member => member.id),
}

export const contractById = (id: string | null | undefined) => contracts.find(contract => contract.id === id)
export const claimPolicyId = (claim: Claim) => claim.policyId ?? policy.id

export function policyMembers(contract: PolicyContract, legacyMembers: Member[]) {
  const configured = enrollment[contract.id]
  const people = contract.id === parentsId ? parentMembers : legacyMembers
  return people.filter(member => configured ? configured.includes(member.id) : member.policyId === contract.id)
}

export function claimMember(claim: Claim, household: Member[]) {
  const contract = contractById(claimPolicyId(claim))
  return contract && policyMembers(contract, household).find(member => member.id === claim.memberId)
}

export const policyCardNumber = (contract: PolicyContract, member: Member) =>
  contract.id === policy.id ? 'CARD-' + member.id : 'CARD-' + contract.id.slice(-5) + '-' + member.id
