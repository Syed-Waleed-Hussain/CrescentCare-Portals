import { expect, test } from '@playwright/test'
import { seedMemberRecords } from '../src/data/memberData'
import { applyFundingGroup, poolMetrics, type FundingActor, type FundingCase, type FundingGroup, type GroupCommand } from '../src/features/business/funding'

function setup() {
  const claims = seedMemberRecords().claims.slice(0, 3).map((claim, index) => ({
    ...claim, status: 'Approved' as const, requested: 40000, approved: index === 2 ? 12000 : 30000,
  }))
  let cases: FundingCase[] = claims.map(claim => ({ claimId: claim.id, status: 'Pending Review', amount: claim.approved, claimVersion: claim.events.at(-1)!.id, history: [] }))
  let groups: FundingGroup[] = []
  const run = (command: GroupCommand, actor: FundingActor) => {
    const result = applyFundingGroup({ command, actor, groups, cases, claims, at: '2026-11-26T09:00:00Z' })
    if (typeof result === 'string') return result
    groups = [...groups.filter(item => item.id !== result.group.id), result.group]
    cases = cases.map(item => result.patches.find(patch => patch.claimId === item.claimId) ?? item)
    return result.group
  }
  return { claims, run, cases: () => cases, ids: claims.map(claim => claim.id) }
}

test('grouped proposals require a checker and reserve the combined pool amount once', () => {
  const { run, ids, claims, cases } = setup()
  const request = {
    action: 'Create group', requestId: 'PROPOSAL-1', decision: 'Pool approval', claimIds: [ids[0], ids[2]], reason: '',
  } as const
  expect(run({ ...request, claimIds: [ids[0], ids[0]] }, 'Partner Reviewer')).toMatch('once each')
  expect(run({ ...request, claimIds: [ids[0], 'OTHER-INSURER-1'] }, 'Partner Reviewer')).toMatch('unavailable')
  expect(run({ ...request, claimIds: [...request.claimIds] }, 'Partner Viewer')).toMatch('cannot decide')
  expect(run({ ...request, claimIds: [...request.claimIds] }, 'Partner Reviewer')).toMatchObject({ stage: 'Pending approval', amount: 42000 })
  const approve = { action: 'Approve group', groupId: request.requestId, reason: '' } as const
  expect(run(approve, 'Partner Reviewer')).toMatch('different checker')
  expect(poolMetrics(cases(), claims).free).toBe(50000)
  expect(run(approve, 'Partner Admin')).toMatchObject({ stage: 'Approved' })
  expect(poolMetrics(cases(), claims)).toMatchObject({ committed: 42000, free: 8000 })
  expect(typeof run(approve, 'Partner Admin')).toBe('string')
  expect(poolMetrics(cases(), claims).committed).toBe(42000)
})

test('grouped bridge allocates a subset once, releases before payment and counts only paid amounts owed', () => {
  const { run, ids, claims, cases } = setup()
  const [a, b] = ids
  const request = { action: 'Create group', requestId: 'PROPOSAL-2', decision: 'Bridge funding', claimIds: [a, b], reason: 'Pool cannot cover the grouped claims.' } as const
  expect(run({ ...request, claimIds: [a, b] }, 'Partner Admin')).toMatchObject({ stage: 'Awaiting Finance Head', amount: 60000 })
  expect(run({ action: 'Approve bridge group', groupId: request.requestId, reason: '' }, 'Partner Admin')).toMatch('Finance Head')
  expect(run({ action: 'Approve bridge group', groupId: request.requestId, reason: '' }, 'Finance Head')).toMatchObject({ stage: 'Awaiting selection' })
  const allocate = { action: 'Allocate bridge group', groupId: request.requestId, reason: '', selectedIds: [a] } as const
  expect(run({ ...allocate, selectedIds: [a] }, 'Partner Admin')).toMatchObject({ stage: 'Closed', selected: [a] })
  expect(cases().find(item => item.claimId === b)?.status).toBe('Pending Review')
  expect(poolMetrics(cases(), claims)).toMatchObject({ bridgeOwed: 0, bridgeCommitted: 30000 })
  expect(typeof run({ ...allocate, selectedIds: [b] }, 'Partner Admin')).toBe('string')
  const release = { action: 'Release bridge claim', groupId: request.requestId, reason: 'Wrong allocation', selectedIds: [a] } as const
  const inPayment = claims.map(claim => claim.id === a ? { ...claim, status: 'Payment Processing' as const } : claim)
  const group = { ...request, id: request.requestId, poolId: 'POOL-HARBOR-01', members: [{ id: a, version: cases()[0].claimVersion, amount: 30000 }], selected: [a], amount: 30000, owner: 'Partner Admin', stage: 'Closed', history: [] } satisfies FundingGroup
  expect(applyFundingGroup({ command: { ...release, selectedIds: [a] }, actor: 'Partner Admin', groups: [group], cases: cases(), claims: inPayment, at: '2026-11-26T09:00:00Z' })).toMatch('has not entered payment')
  expect(run({ ...release, selectedIds: [a] }, 'Partner Admin')).toMatchObject({ selected: [] })
  expect(poolMetrics(cases(), claims).bridgeCommitted).toBe(0)
})
