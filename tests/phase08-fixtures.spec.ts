import { expect, test } from '@playwright/test'
import { members, providers, seedMemberRecords } from '../src/data/memberData'

test('showcase fixture generation is deterministic and all historical links resolve', () => {
  const baseline = seedMemberRecords()
  const showcase = seedMemberRecords(true)
  expect(showcase).toEqual(seedMemberRecords(true))
  expect(showcase.claims.slice(0, baseline.claims.length)).toEqual(baseline.claims)
  expect(showcase.claims).toHaveLength(baseline.claims.length + 50)
  expect(new Set(showcase.claims.map(claim => claim.id)).size).toBe(showcase.claims.length)
  for (const claim of showcase.claims) {
    expect(members.some(member => member.id === claim.memberId)).toBe(true)
    expect(providers.some(provider => provider.id === claim.providerId)).toBe(true)
    expect(showcase.documents.some(document => document.claimId === claim.id)).toBe(true)
    if (claim.status === 'Settled') expect(claim.approved).toBeGreaterThan(0)
  }
})
