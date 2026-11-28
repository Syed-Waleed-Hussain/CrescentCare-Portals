import type { Claim, Document } from './memberTypes'
import { contracts, parentMembers } from './policies'

export function policyShowcase() {
  const claims: Claim[] = []
  const documents: Document[] = []
  const opd = contracts[1]
  const parents = contracts[2]
  for (let month = 1; month <= 11; month++) {
    for (const contract of [opd, parents]) {
      const outpatient = contract.id === opd.id
      const day = (date: number) => '2026-' + String(month).padStart(2, '0') + '-' + String(date).padStart(2, '0') + 'T09:00:00Z'
      const id = 'POLHIST-' + contract.id.slice(-5) + '-' + month
      const memberId = outpatient ? ['CC-M-1048', 'CC-M-1049', 'CC-M-1050'][month % 3] : parentMembers[month % 2].id
      const requested = outpatient ? 1700 + month * 120 : 14000 + month * 850
      const status = month === 11 ? 'More Information Required' : month % 5 === 0 ? 'Rejected' : 'Settled'
      const at = day(5)
      const outcomeAt = day(8)
      const approved = status === 'Settled' ? requested - (outpatient ? 200 : 1000) : undefined
      const payment = status === 'Settled' ? { reference: 'PAY-' + id, recordedAt: outcomeAt } : undefined
      claims.push({
        id, memberId, policyId: contract.id, providerId: outpatient ? 'cedar-clinic' : 'willow-hospital',
        benefit: outpatient ? 'clinic' : 'hospital', type: 'Reimbursement', status, requested, approved, payment,
        submittedAt: at, events: [
          { id: 'submitted', label: 'Submitted', at, note: 'Showcase reimbursement submitted.' },
          { id: 'review', label: 'Under Review', at: day(6), note: 'Operations recorded validation.' },
          ...(approved ? [{ id: 'approved', label: 'Approved', at: day(7), note: 'Approved amount recorded.' }] : []),
          { id: 'outcome', label: status, at: outcomeAt, note: 'Fictional policy ledger outcome.' },
        ],
        ...(status === 'More Information Required' ? { missing: { label: 'Itemized receipt', requestedAt: outcomeAt } } : {}),
      })
      documents.push({ id: 'DOC-' + id, title: 'Claim statement · ' + id, category: 'Claim statements', memberId, claimId: id, date: at })
    }
  }
  return { claims, documents }
}
