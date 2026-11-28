import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ChevronDown, Circle, FileText } from 'lucide-react'
import { Badge, EmptyState } from '../../components/ui'
import { routes } from '../../data/roles'
import { benefitById, formatDate, formatTime, memberById, money, plan, policy } from '../../data/memberData'
import type { ClaimEvent, ClaimStatus, Document, Member } from '../../data/memberTypes'
import { useMyCare } from '../../stores/member'

export const my = (section = '') => routes.portal('member', section)

export function MemberTitle({ title, description, action }: { title: string; description: string; action?: ReactNode }) {
  return <header className="my-title"><div><p>MyCare by CrescentCare</p><h1>{title}</h1><div>{description}</div></div>{action}</header>
}

export function Back({ to, children }: { to: string; children: ReactNode }) {
  return <Link className="back-link" to={to}><ArrowLeft size={16} />{children}</Link>
}

export function Avatar({ member }: { member: Member }) {
  return <span className={`my-avatar my-avatar--${member.color}`} aria-hidden="true">{member.name.split(' ').map((part) => part[0]).join('')}</span>
}

export function Status({ status }: { status: ClaimStatus | 'Active' | 'Inactive' }) {
  const tone = status === 'More Information Required' ? 'warning' : status === 'Rejected' ? 'critical' : ['Active', 'Approved', 'Settled'].includes(status) ? 'success' : 'info'
  return <Badge tone={tone}>{status}</Badge>
}

export function Detail({ title, children }: { title: string; children: ReactNode }) {
  return <details className="my-detail"><summary>{title}<ChevronDown size={18} /></summary><div>{children}</div></details>
}

export function RecordMissing({ back, label }: { back: string; label: string }) {
  return <div className="my-panel"><EmptyState icon={<FileText />} title="Record unavailable"><p>Choose an existing record from {label.toLowerCase()}.</p><Link className="button button--secondary" to={back}>Back to {label}</Link></EmptyState></div>
}

export function Timeline({ events }: { events: ClaimEvent[] }) {
  return <ol className="my-timeline">{[...events].reverse().map((event) => <li key={event.id}><Circle size={13} aria-hidden="true" /><div><strong>{event.label}</strong><time dateTime={event.at}>{formatTime(event.at)}</time><p>{event.note}</p></div></li>)}</ol>
}

export function downloadText(filename: string, content: string) {
  const blob = new Blob(['CRESCENTCARE · SYNTHETIC DEMO\n\n', content], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  document.body.append(anchor)
  anchor.click()
  anchor.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function coverageText() {
  return [plan.name + ' plan', 'Policy ' + policy.id, formatDate(policy.startsOn) + ' – ' + formatDate(policy.endsOn), ...plan.benefits.map((benefit) => `${benefit.name}: ${money(benefit.amount)} ${benefit.unit}. ${benefit.requirement}`), 'Remaining balance: Not available in this demo.'].join('\n')
}

export function downloadDocument(record: Document) {
  const { claims, requests } = useMyCare.getState()
  const claim = claims.find((entry) => entry.id === record.claimId)
  const request = requests.find((entry) => entry.id === record.careRequestId)
  const lines = [record.title, record.category, formatDate(record.date), memberById(record.memberId)?.name ?? '', 'Policy ' + policy.id]
  if (record.category === 'Coverage summary' || record.category === 'Policy schedule') lines.push(coverageText())
  if (claim) lines.push(`Claim ${claim.id} · ${claim.status}`, 'Requested ' + money(claim.requested), 'Benefit ' + benefitById(claim.benefit).name)
  if (claim?.approved !== undefined) lines.push('Approved amount ' + money(claim.approved))
  if (request) lines.push(`Care request ${request.id} · Demo ${request.status.toLowerCase()}`)
  if (record.file) lines.push(`Attachment metadata: ${record.file.format}, ${record.file.bytes} bytes. Original file contents are unavailable.`)
  downloadText(`crescentcare-${record.id.toLowerCase()}-demo.txt`, lines.join('\n'))
}
