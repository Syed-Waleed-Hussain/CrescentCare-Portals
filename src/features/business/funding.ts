import type { Claim } from '../../data/memberTypes'

export const fundingActors = ['Partner Reviewer', 'Partner Admin', 'Partner Viewer', 'Portal Administrator'] as const
export type FundingActor = typeof fundingActors[number] | 'TPA Operations' | 'Finance Head'

export type FundingState = 'Pending Review' | 'Pending Approval' | 'Bridge Requested' | 'Bridge Cleared' | 'Pool Funded' | 'Bridge Funded' | 'Returned'
export type FundingAction = 'Propose' | 'Approve proposal' | 'Reject proposal' | 'Withdraw proposal' | 'Fund from pool' | 'Request bridge' | 'Approve bridge' | 'Reject bridge' | 'Allocate bridge'
export type FundingCase = {
  claimId: string
  amount: number
  claimVersion: string
  status: FundingState
  activeGroupId?: string
  history: { id: string; actor: FundingActor; action: FundingAction | 'Send for funding' | GroupCommand['action']; reason: string; at: string }[]
}

export const startingPool = 50000

export function poolMetrics(cases: FundingCase[], claims: Claim[]) {
  let committed = 0
  let poolPaid = 0
  let bridgeOwed = 0
  let bridgeCommitted = 0
  for (const item of cases) {
    const paid = claims.some(claim => claim.id === item.claimId && claim.status === 'Settled')
    if (item.status === 'Bridge Funded') {
      if (paid) bridgeOwed += item.amount
      else bridgeCommitted += item.amount
    }
    if (item.status !== 'Pool Funded') continue
    if (paid) poolPaid += item.amount
    else committed += item.amount
  }
  const balance = startingPool - poolPaid
  return { balance, committed, free: balance - committed, poolPaid, bridgeOwed, bridgeCommitted }
}

export const fundingRules: Record<FundingAction, { actor: FundingActor; from: FundingState; to: FundingState; minimum?: number }> = {
  'Propose': { actor: 'Partner Reviewer', from: 'Pending Review', to: 'Pending Approval' },
  'Approve proposal': { actor: 'Partner Admin', from: 'Pending Approval', to: 'Pool Funded' },
  'Reject proposal': { actor: 'Partner Admin', from: 'Pending Approval', to: 'Pending Review', minimum: 5 },
  'Withdraw proposal': { actor: 'Partner Reviewer', from: 'Pending Approval', to: 'Pending Review' },
  'Fund from pool': { actor: 'Partner Admin', from: 'Pending Review', to: 'Pool Funded' },
  'Request bridge': { actor: 'Partner Admin', from: 'Pending Review', to: 'Bridge Requested', minimum: 10 },
  'Approve bridge': { actor: 'Finance Head', from: 'Bridge Requested', to: 'Bridge Cleared' },
  'Reject bridge': { actor: 'Finance Head', from: 'Bridge Requested', to: 'Pending Review', minimum: 5 },
  'Allocate bridge': { actor: 'Partner Admin', from: 'Bridge Cleared', to: 'Bridge Funded' },
}

export function isFunded(item: FundingCase) {
  return item.status === 'Pool Funded' || item.status === 'Bridge Funded'
}

export function fundingError(item: FundingCase, claim: Claim | undefined, actor: FundingActor, action: FundingAction, reason: string, available: number) {
  if (item.activeGroupId) return 'Open the grouped proposal or bridge request to act on this claim.'
  const rule = fundingRules[action]
  if (rule.actor !== actor || rule.from !== item.status) return 'This identity cannot apply that action to the current funding state.'
  if (!claim || claim.status !== 'Approved' || claim.approved !== item.amount || claim.events.at(-1)?.id !== item.claimVersion) return 'The approved claim changed. Funding is available only for the current validated version.'
  if (reason.trim().length < (rule.minimum ?? 0)) return 'Enter a reason with at least ' + rule.minimum + ' characters.'
  if (rule.to === 'Pool Funded' && item.amount > available) return 'Available pool funds are insufficient. Use the bridge funding workflow.'
  if (action === 'Request bridge' && item.amount <= available) return 'The pool has sufficient available funds for this claim.'
}

export type GroupDecision = 'Pool approval' | 'Bridge funding' | 'Return to claims'
export const groupDecisions: GroupDecision[] = ['Pool approval', 'Bridge funding', 'Return to claims']
type GroupEvent = { actor: FundingActor; action: GroupCommand['action']; reason: string; at: string; amount: number }
export type FundingGroup = {
  id: string
  bridgeId?: string
  poolId: string
  decision: GroupDecision
  members: { id: string; version: string; amount: number }[]
  selected: string[]
  amount: number
  owner: FundingActor
  stage: 'Pending approval' | 'Awaiting Finance Head' | 'Awaiting selection' | 'Approved' | 'Rejected' | 'Withdrawn' | 'Closed'
  history: GroupEvent[]
}
type StartGroup = { action: 'Create group'; decision: GroupDecision; claimIds: string[]; reason: string; requestId: string }
type AdvanceGroup = {
  action: 'Approve group' | 'Reject group' | 'Withdraw group' | 'Approve bridge group' | 'Reject bridge group' | 'Allocate bridge group' | 'Release bridge claim'
  groupId: string
  reason: string
  selectedIds?: string[]
}
export type GroupCommand = StartGroup | AdvanceGroup
export const previewPoolId = 'POOL-HARBOR-01'

function currentValidation(item: FundingCase, claims: Claim[]) {
  const claim = claims.find(claim => claim.id === item.claimId)
  return claim?.status === 'Approved' && claim.approved === item.amount && claim.events.at(-1)?.id === item.claimVersion
}

export function applyFundingGroup({
  command, actor, groups, cases, claims, at,
}: {
  command: GroupCommand; actor: FundingActor; groups: FundingGroup[]; cases: FundingCase[]; claims: Claim[]; at: string
}): string | { group: FundingGroup; patches: FundingCase[]; returned: string[] } {
  const reason = command.reason.trim()
  const free = poolMetrics(cases, claims).free
  let group: FundingGroup
  let nextStatus: FundingState
  let affected: string[]
  const returned: string[] = []
  if (command.action === 'Create group') {
    if (actor !== 'Partner Admin' && actor !== 'Partner Reviewer') return 'This identity cannot decide claims.'
    if (!command.requestId || groups.some(item => item.id === command.requestId)) return 'This decision has already been submitted.'
    const ids = new Set(command.claimIds)
    if (!ids.size || ids.size !== command.claimIds.length) return 'Select eligible claims once each.'
    const items = cases.filter(item => ids.has(item.claimId) && item.status === 'Pending Review' && !item.activeGroupId && currentValidation(item, claims))
    if (items.length !== ids.size) return 'The selection includes an unavailable or outdated claim.'
    const amount = items.reduce((sum, item) => sum + item.amount, 0)
    if (command.decision === 'Pool approval' && amount > free) return 'The selected amount exceeds the free pool balance.'
    if (command.decision === 'Bridge funding' && (reason.length < 10 || amount <= free)) return 'Bridge funding requires insufficient pool funds and a reason of at least 10 characters.'
    if (command.decision === 'Return to claims' && reason.length < 5) return 'Enter a written requirement of at least 5 characters.'
    const stage = actor === 'Partner Reviewer' ? 'Pending approval'
      : command.decision === 'Bridge funding' ? 'Awaiting Finance Head' : 'Approved'
    nextStatus = stage === 'Pending approval' ? 'Pending Approval' : command.decision === 'Bridge funding' ? 'Bridge Requested'
      : command.decision === 'Return to claims' ? 'Returned' : 'Pool Funded'
    group = {
      id: command.requestId, poolId: previewPoolId, decision: command.decision, stage, owner: actor,
      ...(stage === 'Awaiting Finance Head' ? { bridgeId: 'BRG-' + command.requestId } : {}),
      members: items.map(item => ({ id: item.claimId, version: item.claimVersion, amount: item.amount })),
      selected: nextStatus === 'Pool Funded' ? [...ids] : [], amount, history: [],
    }
    affected = [...ids]
  } else {
    const existing = groups.find(item => item.id === command.groupId)
    if (!existing || existing.poolId !== previewPoolId || !existing.members.every(member => claims.some(claim => claim.id === member.id))) return 'Funding group unavailable.'
    group = { ...existing }
    affected = group.members.map(item => item.id)
    const valid = group.members.every(member => cases.some(item => item.claimId === member.id &&
      item.activeGroupId === group.id && item.claimVersion === member.version && currentValidation(item, claims)))
    if (command.action === 'Release bridge claim') {
      const id = command.selectedIds?.[0]
      if (actor !== 'Partner Admin' || group.stage !== 'Closed' || !id || command.selectedIds?.length !== 1 ||
        !group.selected.includes(id) || !cases.some(item => item.claimId === id && item.status === 'Bridge Funded' && item.activeGroupId === group.id && currentValidation(item, claims))) {
        return 'Only a funded claim that has not entered payment can be released.'
      }
      affected = [id]
      group.selected = group.selected.filter(value => value !== id)
      nextStatus = 'Pending Review'
    } else {
      if (!valid) return 'A claim changed after this group was created.'
      switch (command.action) {
        case 'Approve group':
          if (actor !== 'Partner Admin' || group.owner === actor || group.stage !== 'Pending approval') return 'A different checker must approve a pending proposal.'
          if (group.decision === 'Pool approval' && group.amount > free) return 'The selected amount exceeds the free pool balance.'
          if (group.decision === 'Bridge funding' && group.amount <= free) return 'The pool can now cover the selection. Reject or withdraw the proposal before making a new decision.'
          group.stage = group.decision === 'Bridge funding' ? 'Awaiting Finance Head' : 'Approved'
          if (group.stage === 'Awaiting Finance Head') group.bridgeId = 'BRG-' + group.id
          nextStatus = group.decision === 'Bridge funding' ? 'Bridge Requested' : group.decision === 'Return to claims' ? 'Returned' : 'Pool Funded'
          if (nextStatus === 'Pool Funded') group.selected = affected
          break
        case 'Reject group':
        case 'Withdraw group':
          if (group.stage !== 'Pending approval' ||
            (command.action === 'Reject group' ? actor !== 'Partner Admin' || actor === group.owner || reason.length < 5 : actor !== group.owner)) {
            return 'Use the correct identity and give a rejection reason of at least 5 characters.'
          }
          group.stage = command.action === 'Reject group' ? 'Rejected' : 'Withdrawn'
          nextStatus = 'Pending Review'
          break
        case 'Approve bridge group':
        case 'Reject bridge group':
          if (actor !== 'Finance Head' || group.stage !== 'Awaiting Finance Head' || (command.action === 'Reject bridge group' && reason.length < 5)) return 'Finance Head can decide pending requests. Rejection requires at least 5 characters.'
          group.stage = command.action === 'Approve bridge group' ? 'Awaiting selection' : 'Rejected'
          nextStatus = command.action === 'Approve bridge group' ? 'Bridge Cleared' : 'Pending Review'
          break
        case 'Allocate bridge group': {
          const ids = new Set(command.selectedIds)
          if (actor !== 'Partner Admin' || group.stage !== 'Awaiting selection' || !ids.size ||
            ids.size !== command.selectedIds?.length || [...ids].some(id => !affected.includes(id))) {
            return 'Choose one or more eligible claims from the approved bridge request.'
          }
          group.stage = 'Closed'
          group.selected = [...ids]
          nextStatus = 'Bridge Funded'
          break
        }
      }
    }
  }
  const decisionReason = nextStatus === 'Returned' ? group.history[0]?.reason || reason : reason
  group.history = [...group.history, { actor, action: command.action, reason, at, amount: group.members.filter(item => affected.includes(item.id)).reduce((sum, item) => sum + item.amount, 0) }]
  const patches = cases.filter(item => affected.includes(item.claimId)).map(item => {
    const status = command.action === 'Allocate bridge group' && !group.selected.includes(item.claimId) ? 'Pending Review' : nextStatus
    if (status === 'Returned') returned.push(item.claimId)
    return {
      ...item, status, activeGroupId: status === 'Pending Review' || status === 'Returned' ? undefined : group.id,
      history: [...item.history, { id: group.id + '-' + group.history.length + '-' + item.claimId, actor, action: command.action, reason: decisionReason, at }],
    }
  })
  return { group, patches, returned }
}
