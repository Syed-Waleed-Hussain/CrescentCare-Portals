import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Building2,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  ClipboardList,
  Clock,
  Download,
  FileCheck,
  FilePlus,
  Files,
  FileText,
  HeartHandshake,
  Hospital,
  LifeBuoy,
  MapPin,
  MessageSquare,
  Phone,
  Plus,
  Receipt,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Upload,
  UserCheck,
  Users,
  WalletCards,
  XCircle
} from 'lucide-react'
import { Badge, Button, Dialog, Drawer, EmptyState, InputField, SearchInput, Select, Toast } from '../../components/ui'
import { coverageActive, demoDate, formatDate, formatTime, memberById, members, money, plan, policy, primary, providerById, providers } from '../../data/memberData'
import type { BenefitId, CareType, Claim, ClaimStatus, DocumentCategory, Encounter, EncounterCategory, EncounterStatus, Member, Provider } from '../../data/memberTypes'
import { useDemo } from '../../stores/demo'
import { facilityEntitlement } from '../../data/entitlements'
import { roster } from '../business/model'
import { useMyCare } from '../../stores/member'
import { isClaim, overdue, pathOf, prioritized, type Case } from '../operations/model'
import { facilityCases, facilityDocuments, facilityEncounters, providerAlerts } from './model'

export const prv = (section = '') => '/portal/provider' + (section ? '/' + section : '')

export function FacilityHeader({ facility }: { facility: Provider }) {
  const { activeFacilityId, setActiveFacility } = useMyCare()
  return (
    <header className="prv-hero">
      <div className="prv-hero-info">
        <small><Hospital size={16} /> CRESCENTCARE PROVIDER CONNECT</small>
        <h1>{facility.name}</h1>
        <p className="prv-hero-tagline">“Less administration. More time for care.”</p>
        <div className="prv-hero-badges">
          <Badge tone="info">{facility.type}</Badge>
          <Badge tone={facility.inNetwork ? 'success' : 'neutral'}>{facility.inNetwork ? 'In Network' : 'Out of Network'}</Badge>
          {facility.cashless && <Badge tone="success">Cashless Facility</Badge>}
          <span><MapPin size={14} /> {facility.city} · {facility.area}</span>
        </div>
      </div>
      <div className="prv-hero-actions">
        <div className="prv-facility-selector">
          <label htmlFor="facility-switch"><Building2 size={15} /> Switch Facility</label>
          <select
            id="facility-switch"
            value={activeFacilityId}
            onChange={(e) => setActiveFacility(e.target.value)}
            className="prv-select-facility"
          >
            {providers.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.type} · {p.city})
              </option>
            ))}
          </select>
        </div>
        <div className="prv-hero-date">
          <CalendarDays size={16} />
          <span>Demo Date: {formatDate(demoDate)}</span>
        </div>
      </div>
    </header>
  )
}

export function EligibilityVerificationDesk({ onStartEncounter }: { onStartEncounter?: (member: Member) => void }) {
  const {covered,activeFacilityId}=useMyCare()
  const [query, setQuery] = useState('')
  const [selectedMember, setSelectedMember] = useState<Member | null>(null)
  const [searched, setSearched] = useState(false)

  function handleSearch(val: string) {
    setQuery(val)
    setSearched(true)
    if (!val.trim()) {
      setSelectedMember(null)
      return
    }
    const clean = val.trim().toLowerCase()
    const found = roster(covered).find(
      (m) => m.id.toLowerCase() === clean || m.name.toLowerCase().includes(clean) || m.id.toLowerCase().endsWith(clean)
    )
    setSelectedMember(found ?? null)
  }

  const entitled=selectedMember&&facilityEntitlement(activeFacilityId,selectedMember.policyId)
  const active = !!(selectedMember&&entitled&&coverageActive(selectedMember))

  return (
    <section className="prv-panel">
      <h2>Member Coverage & Eligibility Verification</h2>
      <p>Instant simulated eligibility lookup against the synthetic CrescentCare policy register.</p>
      <div className="prv-verification-search">
        <SearchInput
          label="Search Patient by Member ID or Full Name"
          placeholder="e.g. CC-M-1048 or Ahmed Khan"
          value={query}
          onChange={(e) => handleSearch(e.target.value)}
        />
        <div className="prv-quick-samples">
          <span>Demo samples:</span>
          {members.map((m) => (
            <button key={m.id} type="button" className="prv-sample-chip" onClick={() => handleSearch(m.id)}>
              {m.name} ({m.id})
            </button>
          ))}
        </div>
      </div>

      {selectedMember && (
        <div className="prv-verification-result">
          <div className="prv-verification-header">
            <div>
              <span className="prv-tag">VERIFIED DEMO RECORD</span>
              <h3>{selectedMember.name}</h3>
              <p>
                ID: <strong>CC-••••-{selectedMember.id.slice(-4)}</strong> · {selectedMember.relation} · Age {selectedMember.age}
              </p>
            </div>
            <div className="prv-verification-status">
              <Badge tone={active ? 'success' : 'critical'}>
                {active ? (providerById(activeFacilityId)?.cashless?'Eligible for Cashless Care':'Coverage Active · reimbursement review') : entitled?'Coverage Inactive':'Facility relationship unconfigured'}
              </Badge>
              <small>Plan: {plan.name} Tier</small>
            </div>
          </div>

          <div className="prv-verification-grid">
            <div>
              <small>Corporate Sponsor</small>
              <strong>Northstar Studio</strong>
            </div>
            <div>
              <small>Policy Number</small>
              <strong>{policy.id}</strong>
            </div>
            <div>
              <small>Validity Period</small>
              <strong>{formatDate(policy.startsOn)} – {formatDate(policy.endsOn)}</strong>
            </div>
            <div>
              <small>Primary Policyholder</small>
              <strong>{primary.name} ({primary.id})</strong>
            </div>
          </div>

          <div className="prv-benefit-schedule">
            <h4>Applicable Benefit Limits</h4>
            <div className="prv-benefits-table">
              {plan.benefits.map((b) => (
                <div key={b.id} className="prv-benefit-row">
                  <span><strong>{b.name}</strong><small>{b.description}</small></span>
                  <span><strong>{money(b.amount)}</strong><small>{b.unit}</small></span>
                </div>
              ))}
            </div>
          </div>

          <div className="prv-verification-footer">
            <p className="prv-disclaimer">
              <ShieldCheck size={16} /> Synthetic verification response valid for {formatDate(demoDate)}. Pre-authorization required for inpatient admission.
            </p>
            {onStartEncounter ? (
              <Button onClick={() => onStartEncounter(selectedMember)}>
                Start Patient Encounter <ArrowRight size={16} />
              </Button>
            ) : (
              <Link className="button button--primary" to={prv('encounters?member=' + selectedMember.id)}>
                Start Patient Encounter <ArrowRight size={16} />
              </Link>
            )}
          </div>
        </div>
      )}

      {searched && !selectedMember && query.trim() && (
        <div className="prv-empty-alert" role="alert">
          <XCircle size={20} />
          <div>
            <strong>No matching synthetic member found</strong>
            <p>Please check the Member ID or spelling. For demo testing, use CC-M-1048 or Ahmed Khan.</p>
          </div>
        </div>
      )}
    </section>
  )
}

export function EncounterWizard({
  open,
  onClose,
  initialMember,
}: {
  open: boolean
  onClose: () => void
  initialMember?: Member
}) {
  const { activeFacilityId, createEncounter, requests } = useMyCare()
  const facility = providerById(activeFacilityId)
  const [memberId, setMemberId] = useState(initialMember?.id ?? primary.id)
  const defaultCategory: EncounterCategory =
    facility?.type === 'Hospital' ? 'Hospital admission' : facility?.type === 'Lab' ? 'Diagnostic testing' : 'Outpatient consultation'
  const [category, setCategory] = useState<EncounterCategory>(defaultCategory)
  const [type, setType] = useState('')
  const [date, setDate] = useState(demoDate)
  const [description, setDescription] = useState('')
  const [linkedCareReq, setLinkedCareReq] = useState('')
  const [toast, setToast] = useState('')

  const availableRequests = requests.filter((r) => r.memberId === memberId && r.providerId === activeFacilityId)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!memberId || !type.trim() || !description.trim()) return
    const id = createEncounter({
      memberId,
      category,
      type: type.trim(),
      date,
      description: description.trim(),
      careRequestId: linkedCareReq || undefined,
    })
    if (id) {
      setToast('Patient encounter created: ' + id)
      setTimeout(() => {
        onClose()
      }, 700)
    }
  }

  return (
    <Dialog id="encounter-wizard" title="New Patient Encounter" open={open} onClose={onClose}>
      <form onSubmit={handleSubmit} className="prv-form">
        <Select label="Select Verified Member" value={memberId} onChange={(e) => setMemberId(e.target.value)}>
          {members.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name} ({m.id} · {m.relation})
            </option>
          ))}
        </Select>

        <Select label="Encounter Category" value={category} onChange={(e) => setCategory(e.target.value as EncounterCategory)}>
          <option value="Hospital admission">Hospital admission</option>
          <option value="Outpatient consultation">Outpatient consultation</option>
          <option value="Diagnostic testing">Diagnostic testing</option>
        </Select>

        <InputField
          label="Encounter / Visit Title"
          placeholder={category === 'Hospital admission' ? 'e.g. Scheduled Inpatient Admission' : category === 'Diagnostic testing' ? 'e.g. Blood Chemistry & Lipid Profile' : 'e.g. General Consultation'}
          value={type}
          onChange={(e) => setType(e.target.value)}
          required
        />

        <InputField label="Encounter Date" type="date" value={date} onChange={(e) => setDate(e.target.value)} required />

        <InputField
          label="Clinical Care Summary"
          placeholder="Brief operational description of services or scheduled care"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
        />

        {availableRequests.length > 0 && (
          <Select label="Link Pre-Authorization (Optional)" value={linkedCareReq} onChange={(e) => setLinkedCareReq(e.target.value)}>
            <option value="">None / Direct visit</option>
            {availableRequests.map((r) => (
              <option key={r.id} value={r.id}>
                {r.id} ({r.type} · {r.status})
              </option>
            ))}
          </Select>
        )}

        <div className="dialog-actions">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit">Create Encounter</Button>
        </div>
      </form>
      <Toast message={toast} />
    </Dialog>
  )
}

export function NewAuthorizationDialog({
  open,
  onClose,
  initialMemberId,
}: {
  open: boolean
  onClose: () => void
  initialMemberId?: string
}) {
  const { activeFacilityId, submitProviderAuthorization } = useMyCare()
  const facility = providerById(activeFacilityId)
  const defaultCareType: CareType = facility?.type === 'Hospital' ? 'hospital' : facility?.type === 'Lab' ? 'lab' : 'clinic'
  const [memberId, setMemberId] = useState(initialMemberId ?? primary.id)
  const [careType, setCareType] = useState<CareType>(defaultCareType)
  const [amount, setAmount] = useState('')
  const [note, setNote] = useState('')
  const [toast, setToast] = useState('')

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!memberId || !note.trim()) return
    const id = submitProviderAuthorization({
      memberId,
      type: careType,
      note: note.trim() + (amount ? ' (Estimated charges: ' + money(Number(amount)) + ')' : ''),
      estimatedAmount: Number(amount) || undefined,
    })
    if (id) {
      setToast('Pre-authorization submitted to TPA: ' + id)
      setTimeout(() => {
        onClose()
      }, 700)
    }
  }

  return (
    <Dialog id="new-auth-dialog" title="Submit Pre-Authorization Request" open={open} onClose={onClose}>
      <form onSubmit={handleSubmit} className="prv-form">
        <Select label="Patient / Member" value={memberId} onChange={(e) => setMemberId(e.target.value)}>
          {members.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name} ({m.id} · {m.relation})
            </option>
          ))}
        </Select>

        <Select label="Treatment Category" value={careType} onChange={(e) => setCareType(e.target.value as CareType)}>
          <option value="hospital">Hospital admission</option>
          <option value="clinic">Outpatient / Specialist Clinic</option>
          <option value="lab">Diagnostic Laboratory Testing</option>
        </Select>

        <InputField
          label="Estimated Treatment Charges (PKR)"
          type="number"
          placeholder="e.g. 45000"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />

        <InputField
          label="Clinical Justification & Notes"
          placeholder="Describe the medical necessity, planned procedure or admission reason"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          required
        />

        <div className="dialog-actions">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit">Submit Request</Button>
        </div>
      </form>
      <Toast message={toast} />
    </Dialog>
  )
}

export function NewClaimDialog({
  open,
  onClose,
  initialMemberId,
  initialEncounterId,
}: {
  open: boolean
  onClose: () => void
  initialMemberId?: string
  initialEncounterId?: string
}) {
  const { activeFacilityId, submitProviderClaim, encounters, requests } = useMyCare()
  const facility = providerById(activeFacilityId)
  const defaultBenefit: BenefitId = facility?.type === 'Hospital' ? 'hospital' : facility?.type === 'Lab' ? 'lab' : 'clinic'
  const defaultType: 'Hospitalization' | 'Diagnostics' | 'Reimbursement' =
    facility?.type === 'Hospital' ? 'Hospitalization' : facility?.type === 'Lab' ? 'Diagnostics' : 'Reimbursement'

  const [memberId, setMemberId] = useState(initialMemberId ?? primary.id)
  const [encounterId, setEncounterId] = useState(initialEncounterId ?? '')
  const [careRequestId, setCareRequestId] = useState('')
  const [items, setItems] = useState<{ label: string; amount: number }[]>([
    { label: facility?.type === 'Hospital' ? 'Inpatient Accommodation & Care' : facility?.type === 'Lab' ? 'Diagnostic Testing Panel' : 'Physician Consultation', amount: 3500 },
  ])
  const [toast, setToast] = useState('')
  const [error, setError] = useState('')

  const myEncounters = encounters.filter((e) => e.facilityId === activeFacilityId && e.memberId === memberId)
  const myRequests = requests.filter((r) => r.providerId === activeFacilityId && r.memberId === memberId)

  const totalAmount = items.reduce((s, it) => s + (Number(it.amount) || 0), 0)

  function addItem() {
    setItems([...items, { label: 'Additional clinical service', amount: 1500 }])
  }

  function updateItem(index: number, label: string, amount: number) {
    const next = [...items]
    next[index] = { label, amount }
    setItems(next)
  }

  function removeItem(index: number) {
    if (items.length > 1) {
      setItems(items.filter((_, i) => i !== index))
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!memberId || totalAmount <= 0) {
      setError('Please provide at least one valid line item with a positive PKR amount.')
      return
    }
    const id = submitProviderClaim({
      memberId,
      encounterId: encounterId || undefined,
      careRequestId: careRequestId || undefined,
      benefit: defaultBenefit,
      type: defaultType,
      requested: totalAmount,
      items,
      documents: [
        {
          title: 'Itemized Hospital Bill · ' + facility?.name,
          category: 'Claim statements',
          file: { bytes: 245000, format: 'PDF' },
        },
      ],
    })
    if (id) {
      setToast('Claim invoice submitted: ' + id)
      setTimeout(() => {
        onClose()
      }, 700)
    }
  }

  return (
    <Dialog id="new-claim-dialog" title="Prepare Provider Claim Invoice" open={open} onClose={onClose}>
      <form onSubmit={handleSubmit} className="prv-form">
        <Select label="Patient / Member" value={memberId} onChange={(e) => setMemberId(e.target.value)}>
          {members.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name} ({m.id})
            </option>
          ))}
        </Select>

        {myEncounters.length > 0 && (
          <Select label="Linked Encounter (Optional)" value={encounterId} onChange={(e) => setEncounterId(e.target.value)}>
            <option value="">None / Unlinked</option>
            {myEncounters.map((e) => (
              <option key={e.id} value={e.id}>
                {e.id} · {e.type} ({e.date})
              </option>
            ))}
          </Select>
        )}

        {myRequests.length > 0 && (
          <Select label="Linked Pre-Authorization (Optional)" value={careRequestId} onChange={(e) => setCareRequestId(e.target.value)}>
            <option value="">None / Unlinked</option>
            {myRequests.map((r) => (
              <option key={r.id} value={r.id}>
                {r.id} · {r.type} ({r.status})
              </option>
            ))}
          </Select>
        )}

        <div className="prv-line-items">
          <div className="prv-line-items-header">
            <h4>Bill Line Items</h4>
            <Button type="button" variant="secondary" onClick={addItem}>
              <Plus size={14} /> Add Item
            </Button>
          </div>
          {items.map((item, index) => (
            <div key={index} className="prv-line-item-row">
              <input
                type="text"
                placeholder="Description"
                value={item.label}
                onChange={(e) => updateItem(index, e.target.value, item.amount)}
                className="prv-input"
                required
              />
              <input
                type="number"
                placeholder="Amount (PKR)"
                value={item.amount || ''}
                onChange={(e) => updateItem(index, item.label, Number(e.target.value))}
                className="prv-input prv-amount-input"
                min={1}
                required
              />
              {items.length > 1 && (
                <button type="button" className="prv-remove-btn" onClick={() => removeItem(index)}>
                  &times;
                </button>
              )}
            </div>
          ))}
          <div className="prv-line-items-total">
            <span>Total Claim Invoice Amount:</span>
            <strong>{money(totalAmount)}</strong>
          </div>
        </div>

        {error && <p role="alert" className="prv-error-text">{error}</p>}

        <div className="dialog-actions">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit">Submit Claim to TPA</Button>
        </div>
      </form>
      <Toast message={toast} />
    </Dialog>
  )
}

export function DocumentUploadDialog({
  open,
  onClose,
}: {
  open: boolean
  onClose: () => void
}) {
  const { activeFacilityId, addDocumentMetadata } = useMyCare()
  const facility = providerById(activeFacilityId)
  const [title, setTitle] = useState('')
  const [memberId, setMemberId] = useState(primary.id)
  const defaultCat: DocumentCategory =
    facility?.type === 'Hospital' ? 'Admission records' : facility?.type === 'Lab' ? 'Diagnostic reports' : 'Claim statements'
  const [category, setCategory] = useState<DocumentCategory>(defaultCat)
  const [fileName, setFileName] = useState('clinical-report.pdf')
  const [toast, setToast] = useState('')

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim()) return
    const id = addDocumentMetadata({
      title: title.trim(),
      category,
      memberId,
      file: { bytes: 182400, format: 'PDF' },
    })
    setToast('Document metadata recorded: ' + id)
    setTimeout(() => {
      onClose()
    }, 700)
  }

  return (
    <Dialog id="upload-doc-dialog" title="Attach Clinical Document Metadata" open={open} onClose={onClose}>
      <form onSubmit={handleSubmit} className="prv-form">
        <InputField label="Document Title" placeholder="e.g. Discharge Summary or Pathology Test Panel" value={title} onChange={(e) => setTitle(e.target.value)} required />
        <Select label="Associated Patient" value={memberId} onChange={(e) => setMemberId(e.target.value)}>
          {members.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name} ({m.id})
            </option>
          ))}
        </Select>
        <Select label="Document Category" value={category} onChange={(e) => setCategory(e.target.value as DocumentCategory)}>
          <option value="Admission records">Admission records</option>
          <option value="Diagnostic reports">Diagnostic reports</option>
          <option value="Discharge summaries">Discharge summaries</option>
          <option value="Pre-authorization letters">Pre-authorization letters</option>
          <option value="Claim statements">Claim statements</option>
        </Select>
        <InputField label="Sample File Name" value={fileName} onChange={(e) => setFileName(e.target.value)} />
        <div className="dialog-actions">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit">Save Document Metadata</Button>
        </div>
      </form>
      <Toast message={toast} />
    </Dialog>
  )
}
