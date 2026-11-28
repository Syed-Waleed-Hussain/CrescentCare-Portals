import type { BenefitId, Claim, Document } from './memberTypes'

export const reimbursementDocumentTypes = ['Invoice', 'Medical Report', 'Lab Report', 'Prescription'] as const
export const reimbursementFormats = { 'application/pdf': 'PDF', 'image/png': 'PNG', 'image/jpeg': 'JPEG' }
export const maxAttachmentBytes = 8 * 1024 * 1024
export const maxReimbursementDocuments = 12
export type ReimbursementDocumentType = typeof reimbursementDocumentTypes[number]
export type ReimbursementAttachment = {
  type: ReimbursementDocumentType
  file: NonNullable<Document['file']>
}
export type ReimbursementSubmission = {
  submissionId: string
  policyId: string
  memberId: string
  benefit: BenefitId
  amount: number
  attachments: ReimbursementAttachment[]
}

export function validReimbursementAttachment({ type, file }: ReimbursementAttachment) {
  return reimbursementDocumentTypes.includes(type) && Object.values(reimbursementFormats).includes(file.format)
    && Number.isSafeInteger(file.bytes) && file.bytes > 0 && file.bytes <= maxAttachmentBytes
}

export function nextClaimReference(claims: Claim[]) {
  const last = claims.reduce((maximum, claim) => {
    const numeric = /^CLM-(\d+)$/.exec(claim.id)
    return numeric ? Math.max(maximum, Number(numeric[1])) : maximum
  }, 26000)
  return 'CLM-' + (last + 1)
}
