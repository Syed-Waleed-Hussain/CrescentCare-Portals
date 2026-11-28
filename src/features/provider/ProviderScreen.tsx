import { roster } from '../business/model'
import { AuthorizationWizard } from './AuthorizationWizard'
import { ProviderReports } from './ProviderReports'
import { claimMember, claimPolicyId } from '../../data/policies'
import { ClaimsTrend } from '../business/Reporting'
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
import type { ClaimStatus, EncounterStatus, Member } from '../../data/memberTypes'
import { getRole } from '../../data/roles'
import { useDemo } from '../../stores/demo'
import { useMyCare } from '../../stores/member'
import { dateOf, isClaim, overdue, prioritized, type Case } from '../operations/model'
import { facilityCases, facilityDocuments, facilityEncounters, providerAlerts } from './model'
import {
  DocumentUploadDialog,
  EligibilityVerificationDesk,
  EncounterWizard,
  FacilityHeader,
  NewAuthorizationDialog,
  NewClaimDialog,
  prv
} from './ProviderWorkbench'
import '../../design/provider.css'

const providerPathOf = (c: Case) => (isClaim(c) ? 'claims/' : 'authorizations/') + c.id

export default function ProviderScreen({ section, record }: { section?: string; record?: string }) {
  const {
    activeFacilityId,
    claims,
    requests,
    encounters,
    documents,
    tickets,
    audit,
    respondToProviderCase,
    resubmitProviderClaim,
    providerReplyTicket,
    updateEncounterStatus,
    compactQueue,
    setCompact,
    reset,
  } = useMyCare()

  const facility = providerById(activeFacilityId) ?? providers[0]
  const dispositions = useDemo((s) => s.dispositions)

  // Facility-scoped collections
  const myCases = facilityCases(facility.id, { claims, requests })
  const myEncounters = facilityEncounters(facility.id, encounters)
  const myDocs = facilityDocuments(facility.id, documents, { claims, requests })
  const myClaims = claims.filter((c) => c.providerId === facility.id)
  const myRequests = requests.filter((r) => r.providerId === facility.id && r.type !== 'reimbursement')

  // Modals state
  const [showEncounterWizard, setShowEncounterWizard] = useState(false)
  const [showAuthWizard, setShowAuthWizard] = useState(false)
  const [showClaimWizard, setShowClaimWizard] = useState(false)
  const [showDocUpload, setShowDocUpload] = useState(false)
  const [verifiedMemberForEncounter, setVerifiedMemberForEncounter] = useState<Member | undefined>(undefined)

  // Toast
  const [toast, setToast] = useState('')

  // 1. HOME SCREEN (Daily Action Desk)
  function Home() {
    const alertsList = providerAlerts({ claims, requests, encounters, currentFacilityId: facility.id }).filter((a) => !dispositions[a.id])
    const openCases = myCases.filter((c) => ['Submitted', 'Under Review', 'More Information Required'].includes(c.status))
    const totalSettled = myClaims.reduce((s, c) => s + (c.status === 'Settled' ? c.approved ?? 0 : 0), 0)
    const totalApproved = myClaims.reduce((s, c) => s + (c.approved ?? 0), 0)

    return (
      <>
        <FacilityHeader facility={facility} />

        {/* Quick KPI Bar */}
        <div className="prv-stats-strip">
          <div>
            <small>Active Encounters</small>
            <strong>{myEncounters.filter((e) => e.status === 'In progress').length}</strong>
          </div>
          <div>
            <small>Pending Authorizations</small>
            <strong>{myRequests.filter((r) => r.status === 'Submitted' || r.status === 'Under Review').length}</strong>
          </div>
          <div>
            <small>Claims in Review</small>
            <strong>{myClaims.filter((c) => c.status === 'Under Review').length}</strong>
          </div>
          <div>
            <small>Action Required</small>
            <strong>{myCases.filter((c) => c.status === 'More Information Required').length}</strong>
          </div>
          <div>
            <small>Settled Claims</small>
            <strong>{myClaims.filter((c) => c.status === 'Settled').length}</strong>
          </div>
          <div>
            <small>Total Approved</small>
            <strong>{money(totalApproved)}</strong>
          </div>
        </div>

        {/* Action Desk Pulse & Recommended Actions */}
        <div className="prv-columns">
          <section className="prv-panel prv-briefing-panel">
            <div className="prv-caption"><Sparkles size={16} /> PROVIDER ACTION DESK</div>
            <h2>Recommended Actions</h2>
            {alertsList.length > 0 ? (
              <div className="prv-recommend-list">
                {alertsList.slice(0, 3).map((a) => (
                  <Link key={a.id} className="prv-recommend-item" to={prv(a.target)}>
                    <div className="prv-recommend-meta">
                      <Badge tone={a.priority === 'High' ? 'warning' : a.severity === 'positive' ? 'success' : 'info'}>
                        {a.priority} Priority
                      </Badge>
                      <strong>{a.title}</strong>
                    </div>
                    <p>{a.summary}</p>
                    <span className="prv-inline-action">{a.action} <ArrowUpRight size={14} /></span>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="prv-muted-text">All clear! No pending operational alerts for this facility.</p>
            )}
            <Link className="prv-link-more" to={prv('pulse')}>Open full facility briefing <ArrowRight size={14} /></Link>
          </section>

          {/* Facility Type Specialty View */}
          <section className="prv-panel">
            <div className="prv-caption">
              {facility.type === 'Hospital' ? <Hospital size={16} /> : facility.type === 'Lab' ? <Activity size={16} /> : <UserCheck size={16} />}
              {facility.type === 'Hospital' ? 'INPATIENT & SURGICAL WORKLOAD' : facility.type === 'Lab' ? 'DIAGNOSTIC TEST WORKLOAD' : 'OUTPATIENT CLINIC WORKLOAD'}
            </div>
            <h2>{facility.type === 'Hospital' ? 'Current Admissions' : facility.type === 'Lab' ? 'Pending Lab Orders' : 'Today’s Patient Visits'}</h2>
            {myEncounters.length > 0 ? (
              <div className="prv-encounters-mini-list">
                {myEncounters.slice(0, 4).map((enc) => (
                  <Link key={enc.id} className="prv-enc-item" to={prv('encounters/' + enc.id)}>
                    <div>
                      <strong>{enc.type}</strong>
                      <small>{memberById(enc.memberId)?.name} · {formatDate(enc.date)}</small>
                    </div>
                    <Badge tone={enc.status === 'Completed' || enc.status === 'Discharged' ? 'success' : 'info'}>
                      {enc.status}
                    </Badge>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="prv-muted-text">No active encounters recorded for {facility.name}.</p>
            )}
            <div className="prv-actions-wrap" style={{ marginTop: '1rem' }}>
              <Button onClick={() => setShowEncounterWizard(true)}><Plus size={15} /> New Encounter</Button>
              <Link className="button button--secondary" to={prv('encounters')}>All Encounters</Link>
            </div>
          </section>
        </div>

        {/* Pre-Authorization & Claims Overview */}
        <section className="prv-panel">
          <div className="prv-flex-between">
            <div>
              <h2>Pre-Authorization & Active Cases</h2>
              <p>Operational cases routed to {facility.name} awaiting review or treatment completion.</p>
            </div>
            <Button variant="secondary" onClick={() => setShowAuthWizard(true)}>
              <FilePlus size={15} /> Request Pre-Authorization
            </Button>
          </div>
          {openCases.length > 0 ? (
            <div className="prv-case-grid">
              {openCases.slice(0, 6).map((c) => (
                <Link key={c.id} className="prv-case-card" to={prv(providerPathOf(c))}>
                  <div className="prv-case-card-header">
                    <strong>{c.id}</strong>
                    <Badge tone={c.status === 'More Information Required' ? 'warning' : c.status === 'Approved' ? 'success' : 'info'}>
                      {c.status}
                    </Badge>
                  </div>
                  <p className="prv-case-member">{memberById(c.memberId)?.name}</p>
                  <small className="prv-case-date">{formatDate(dateOf(c))}</small>
                  {isClaim(c) ? (
                    <div className="prv-case-amount">Claimed: {money(c.requested)}</div>
                  ) : (
                    <div className="prv-case-category">{c.type}</div>
                  )}
                </Link>
              ))}
            </div>
          ) : (
            <p className="prv-muted-text">No open operational cases currently awaiting follow-up.</p>
          )}
        </section>

        {/* Quick Operations Actions */}
        <div className="prv-columns">
          <section className="prv-panel">
            <h2>Quick Actions</h2>
            <div className="prv-quick-grid">
              <Link className="prv-quick-tile" to={prv('eligibility')}>
                <ShieldCheck size={20} />
                <strong>Verify Member</strong>
                <small>Check coverage & benefits</small>
              </Link>
              <button type="button" className="prv-quick-tile" onClick={() => setShowEncounterWizard(true)}>
                <UserCheck size={20} />
                <strong>New Encounter</strong>
                <small>Record admission or visit</small>
              </button>
              <button type="button" className="prv-quick-tile" onClick={() => setShowAuthWizard(true)}>
                <ClipboardCheck size={20} />
                <strong>Submit Pre-Auth</strong>
                <small>Send request to TPA</small>
              </button>
              <button type="button" className="prv-quick-tile" onClick={() => setShowClaimWizard(true)}>
                <Receipt size={20} />
                <strong>Prepare Claim</strong>
                <small>Submit clinical invoice</small>
              </button>
              <Link className="prv-quick-tile" to={prv('settlements')}>
                <WalletCards size={20} />
                <strong>Settlements</strong>
                <small>Reconcile payments</small>
              </Link>
              <Link className="prv-quick-tile" to={prv('communications')}>
                <MessageSquare size={20} />
                <strong>TPA Messages</strong>
                <small>Case communications</small>
              </Link>
            </div>
          </section>

          <section className="prv-panel">
            <h2>Recent Facility Activity</h2>
            <div className="prv-timeline-mini">
              {audit
                .slice(0, 5)
                .map((a) => (
                  <div key={a.id} className="prv-audit-item">
                    <small>{formatTime(a.at)} · {a.actor}</small>
                    <strong>{a.action} · {a.record}</strong>
                    {a.reason && <p>{a.reason}</p>}
                  </div>
                ))}
              {audit.length === 0 && <p className="prv-muted-text">No recorded events yet in this session.</p>}
            </div>
          </section>
        </div>
      </>
    )
  }

  // 2. ENCOUNTERS VIEW & DETAIL
  function EncountersView() {
    const [params, setParams] = useSearchParams()
    const q = params.get('q') ?? ''
    const cat = params.get('category') ?? ''
    const stat = params.get('status') ?? ''

    const updateFilter = (k: string, v: string) => {
      const next = new URLSearchParams(params)
      if (v) next.set(k, v)
      else next.delete(k)
      setParams(next, { replace: true })
    }

    const filtered = myEncounters.filter((e) => {
      const member = memberById(e.memberId)
      const matchQ = !q || (e.id + ' ' + e.type + ' ' + (member?.name ?? '')).toLowerCase().includes(q.toLowerCase())
      const matchCat = !cat || e.category === cat
      const matchStat = !stat || e.status === stat
      return matchQ && matchCat && matchStat
    })

    if (record) {
      const enc = myEncounters.find((e) => e.id === record)
      if (!enc) return <div className="prv-panel"><p>Encounter record not found for this facility.</p><Link to={prv('encounters')}>Back to encounters</Link></div>
      const member = memberById(enc.memberId)!
      const linkedReq = requests.find((r) => r.id === enc.careRequestId)
      const linkedClaim = claims.find((c) => c.id === enc.claimId)

      return (
        <>
          <Link className="prv-back-link" to={prv('encounters')}>&larr; Back to Patient Encounters</Link>
          <header className="workspace-title">
            <p>Patient Encounter · {enc.category}</p>
            <h1>{enc.id}</h1>
            <Badge tone={enc.status === 'Completed' || enc.status === 'Discharged' ? 'success' : 'info'}>{enc.status}</Badge>
          </header>

          <div className="prv-columns">
            <section className="prv-panel">
              <h2>Encounter Clinical Overview</h2>
              <p>{enc.type} · Registered on {formatDate(enc.date)}</p>
              <div className="prv-encounter-patient">
                <h3>{member.name}</h3>
                <p>ID: CC-••••-{member.id.slice(-4)} · {member.relation} · Policy {policy.id}</p>
                <Badge tone={coverageActive(member) ? 'success' : 'critical'}>
                  {coverageActive(member) ? 'Active Coverage' : 'Coverage Inactive'}
                </Badge>
              </div>
              <p style={{ marginTop: '1rem' }}><strong>Clinical Summary:</strong> {enc.description}</p>

              {linkedReq && (
                <div className="prv-linked-card">
                  <strong>Linked Pre-Authorization:</strong> {linkedReq.id} ({linkedReq.status})
                  <Link to={prv('authorizations/' + linkedReq.id)}>View Authorization</Link>
                </div>
              )}

              {linkedClaim ? (
                <div className="prv-linked-card">
                  <strong>Linked Claim:</strong> {linkedClaim.id} ({linkedClaim.status} · {money(linkedClaim.requested)})
                  <Link to={prv('claims/' + linkedClaim.id)}>View Claim</Link>
                </div>
              ) : (
                <div style={{ marginTop: '1.25rem' }}>
                  <Button
                    onClick={() => {
                      setShowClaimWizard(true)
                    }}
                  >
                    <Receipt size={15} /> Create Claim for Encounter
                  </Button>
                </div>
              )}

              <div className="prv-actions-wrap" style={{ marginTop: '1.5rem' }}>
                {enc.status === 'In progress' && (
                  <>
                    <Button
                      variant="secondary"
                      onClick={() => {
                        updateEncounterStatus(enc.id, facility.type === 'Hospital' ? 'Discharged' : 'Completed', 'Patient discharge finalized.')
                        setToast('Encounter updated.')
                      }}
                    >
                      <CheckCircle2 size={15} /> {facility.type === 'Hospital' ? 'Discharge Patient' : 'Complete Visit'}
                    </Button>
                    <Button
                      variant="secondary"
                      onClick={() => {
                        updateEncounterStatus(enc.id, 'Cancelled', 'Encounter cancelled by clinic staff.')
                        setToast('Encounter cancelled.')
                      }}
                    >
                      Cancel Visit
                    </Button>
                  </>
                )}
              </div>
            </section>

            <section className="prv-panel">
              <h2>Encounter Timeline</h2>
              <div className="prv-timeline">
                {enc.events.map((ev) => (
                  <div key={ev.id} className="prv-timeline-event">
                    <strong>{ev.label}</strong>
                    <small>{formatTime(ev.at)}</small>
                    <p>{ev.note}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </>
      )
    }

    return (
      <section className="prv-panel">
        <div className="prv-flex-between">
          <div>
            <h2>Patient Encounters Register</h2>
            <p>Active and past patient visits, admissions, and diagnostic orders at {facility.name}.</p>
          </div>
          <Button onClick={() => setShowEncounterWizard(true)}>
            <Plus size={15} /> New Patient Encounter
          </Button>
        </div>

        <div className="prv-filters-bar">
          <SearchInput label="Search Encounters" placeholder="Search ID, title or patient" value={q} onChange={(e) => updateFilter('q', e.target.value)} />
          <Select label="Category" value={cat} onChange={(e) => updateFilter('category', e.target.value)}>
            <option value="">All Categories</option>
            <option value="Hospital admission">Hospital admission</option>
            <option value="Outpatient consultation">Outpatient consultation</option>
            <option value="Diagnostic testing">Diagnostic testing</option>
          </Select>
          <Select label="Status" value={stat} onChange={(e) => updateFilter('status', e.target.value)}>
            <option value="">All Statuses</option>
            <option value="In progress">In progress</option>
            <option value="Completed">Completed</option>
            <option value="Discharged">Discharged</option>
            <option value="Cancelled">Cancelled</option>
          </Select>
        </div>

        {filtered.length > 0 ? (
          <div className="prv-encounters-table">
            {filtered.map((enc) => {
              const m = memberById(enc.memberId)
              return (
                <Link key={enc.id} className="prv-enc-row" to={prv('encounters/' + enc.id)}>
                  <div>
                    <strong>{enc.id}</strong> · {enc.type}
                    <small>{m?.name} ({m?.relation}) · Date: {formatDate(enc.date)}</small>
                  </div>
                  <div className="prv-enc-meta">
                    <Badge tone={enc.status === 'Completed' || enc.status === 'Discharged' ? 'success' : 'info'}>
                      {enc.status}
                    </Badge>
                    <small>{enc.category}</small>
                  </div>
                </Link>
              )
            })}
          </div>
        ) : (
          <p className="prv-muted-text">No encounters match the selected filters.</p>
        )}
      </section>
    )
  }

  // 3. PRE-AUTHORIZATIONS VIEW & DETAIL
  function AuthorizationsView() {
    const [q, setQ] = useState('')
    const [statusFilter, setStatusFilter] = useState('')
    const [responseNote, setResponseNote] = useState('')

    if (record) {
      const auth = myRequests.find((r) => r.id === record)
      if (!auth) return <div className="prv-panel"><p>Pre-authorization record not found for this facility.</p><Link to={prv('authorizations')}>Back to authorizations</Link></div>
      const member = roster(useMyCare.getState().covered).find(person => person.id === auth.memberId)
      if (!member) return <p>Patient record unavailable.</p>
      const docs = documents.filter((d) => d.careRequestId === auth.id)
      const lastEvent = auth.events.at(-1)

      const handleSendResponse = () => {
        if (!responseNote.trim()) return
        respondToProviderCase(auth.id, responseNote)
        setResponseNote('')
        setToast('Clinical clarification submitted to TPA. Case resumed.')
      }

      return (
        <>
          <Link className="prv-back-link" to={prv('authorizations')}>&larr; Back to Pre-Authorizations</Link>
          <header className="workspace-title">
            <p>Pre-Authorization Request · {auth.type}</p>
            <h1>{auth.id}</h1>
            <Badge tone={auth.status === 'Approved' ? 'success' : auth.status === 'More Information Required' ? 'warning' : 'info'}>
              {auth.status}
            </Badge>
          </header>

          <div className="prv-columns">
            <section className="prv-panel">
              <h2>Authorization Case Details</h2>
              {auth.admissionDetails && <p>Admission {auth.admissionDetails.admissionDate} · {auth.admissionDetails.physician} · {auth.admissionDetails.expectedDays} days</p>}
              <p>Submitted on {formatDate(auth.createdAt)} by {facility.name}</p>
              <h3>{member.name}</h3>
              <p>ID: CC-••••-{member.id.slice(-4)} · {member.relation} · Policy {policy.id}</p>
              <Badge tone={coverageActive(member) ? 'success' : 'critical'}>
                {coverageActive(member) ? 'Eligible for Benefits' : 'Ineligible'}
              </Badge>

              {auth.status === 'More Information Required' && (
                <div className="prv-action-required-box">
                  <AlertTriangle size={18} />
                  <div>
                    <strong>TPA Clarification Requested:</strong>
                    <p>{lastEvent?.note || 'Additional clinical information is required by TPA reviewers.'}</p>
                    <div className="prv-response-form">
                      <InputField
                        label="Provider Response / Clinical Clarification"
                        placeholder="Enter the requested clinical information..."
                        value={responseNote}
                        onChange={(e) => setResponseNote(e.target.value)}
                      />
                      <Button onClick={handleSendResponse}><Send size={14} /> Send Response to TPA</Button>
                    </div>
                  </div>
                </div>
              )}

              {auth.status === 'Approved' && (
                <div className="prv-approved-box">
                  <CheckCircle2 size={18} />
                  <div>
                    <strong>Pre-Authorization Approved</strong>
                    <p>The simulated authorization review is complete. Admission or procedure may proceed as planned.</p>
                    <button
                      type="button"
                      className="button button--secondary"
                      onClick={() => setToast('Simulated authorization letter DOC-PA-' + auth.id + ' downloaded.')}
                    >
                      <Download size={14} /> View Demo Authorization Letter
                    </button>
                  </div>
                </div>
              )}

              {auth.status === 'Rejected' && (
                <div className="prv-rejected-box">
                  <XCircle size={18} />
                  <div>
                    <strong>Pre-Authorization Rejected</strong>
                    <p>Reason: {lastEvent?.note || 'Case declined under policy terms.'}</p>
                  </div>
                </div>
              )}

              <div className="prv-doc-checklist">
                <h4>Attached Case Documents</h4>
                {docs.length > 0 ? (
                  docs.map((d) => (
                    <div key={d.id} className="prv-doc-item">
                      <FileCheck size={16} />
                      <span>{d.title}</span>
                      <small>{formatDate(d.date)}</small>
                    </div>
                  ))
                ) : (
                  <p className="prv-muted-text">No document attachments linked yet.</p>
                )}
                <Button variant="secondary" onClick={() => setShowDocUpload(true)}>
                  <Upload size={14} /> Attach Clinical Document
                </Button>
              </div>
            </section>

            <section className="prv-panel">
              <h2>Review Timeline</h2>
              <div className="prv-timeline">
                {[...auth.events].reverse().map((e) => (
                  <div key={e.id} className="prv-timeline-event">
                    <strong>{e.label}</strong>
                    <small>{formatTime(e.at)}</small>
                    <p>{e.note}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </>
      )
    }

    const filtered = myRequests.filter((r) => {
      const m = memberById(r.memberId)
      const matchQ = !q || (r.id + ' ' + (m?.name ?? '')).toLowerCase().includes(q.toLowerCase())
      const matchStatus = !statusFilter || r.status === statusFilter
      return matchQ && matchStatus
    })

    return (
      <section className="prv-panel">
        <div className="prv-flex-between">
          <div>
            <h2>Pre-Authorization Queue</h2>
            {facility.type === 'Hospital' && <Link className="button button--primary" to={prv('authorizations/new')}>New admission authorization</Link>}
            <p>Care authorization requests submitted by {facility.name} to TPA operations.</p>
          </div>
          <Button onClick={() => setShowAuthWizard(true)}>
            <Plus size={15} /> Request Pre-Authorization
          </Button>
        </div>

        <div className="prv-filters-bar">
          <SearchInput label="Search Pre-Authorizations" placeholder="Search reference or patient" value={q} onChange={(e) => setQ(e.target.value)} />
          <Select label="Filter by Status" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">All Statuses</option>
            <option value="Submitted">Submitted</option>
            <option value="Under Review">Under Review</option>
            <option value="More Information Required">More Information Required</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
          </Select>
        </div>

        {filtered.length > 0 ? (
          <div className="prv-cases-list">
            {filtered.map((r) => {
              const m = memberById(r.memberId)
              return (
                <Link key={r.id} className="prv-case-row" to={prv('authorizations/' + r.id)}>
                  <div>
                    <strong>{r.id}</strong> · {r.type}
                    <small>{m?.name} · Submitted: {formatDate(r.createdAt)}</small>
                  </div>
                  <Badge tone={r.status === 'Approved' ? 'success' : r.status === 'More Information Required' ? 'warning' : 'info'}>
                    {r.status}
                  </Badge>
                </Link>
              )
            })}
          </div>
        ) : (
          <p className="prv-muted-text">No pre-authorization requests found matching this view.</p>
        )}
      </section>
    )
  }

  // 4. CLAIMS & BILLING VIEW & DETAIL
  function ClaimsView() {
    const [q, setQ] = useState('')
    const [statusFilter, setStatusFilter] = useState('')
    const [resubmitNote, setResubmitNote] = useState('')

    if (record) {
      const claim = myClaims.find((c) => c.id === record)
      if (!claim) return <div className="prv-panel"><p>Claim record not found for this facility.</p><Link to={prv('claims')}>Back to claims</Link></div>
      const member = claimMember(claim, roster(useMyCare.getState().covered))
      if (!member) return <p>Patient record unavailable.</p>
      const docs = documents.filter((d) => d.claimId === claim.id)
      const lastEvent = claim.events.at(-1)

      const handleResubmit = () => {
        if (!resubmitNote.trim()) return
        resubmitProviderClaim(claim.id, resubmitNote, { bytes: 210000, format: 'PDF' })
        setResubmitNote('')
        setToast('Amended claim resubmitted to TPA.')
      }

      return (
        <>
          <Link className="prv-back-link" to={prv('claims')}>&larr; Back to Claims Register</Link>
          <header className="workspace-title">
            <p>Provider Claim Invoice · {claim.type}</p>
            <h1>{claim.id}</h1>
            <Badge tone={claim.status === 'Settled' ? 'success' : claim.status === 'More Information Required' ? 'warning' : 'info'}>
              {claim.status}
            </Badge>
          </header>

          <div className="prv-columns">
            <section className="prv-panel">
              <h2>Billing & Settlement Summary</h2>
              <div className="prv-amount-breakdown">
                <div>
                  <small>Claimed Amount</small>
                  <strong>{money(claim.requested)}</strong>
                </div>
                <div>
                  <small>Approved by TPA</small>
                  <strong>{claim.approved !== undefined ? money(claim.approved) : 'Pending review'}</strong>
                </div>
                <div>
                  <small>Settlement State</small>
                  <strong>{claim.status === 'Settled' ? 'Settled (' + money(claim.approved ?? 0) + ')' : claim.status === 'Payment Processing' ? 'In Payment Processing' : 'Awaiting Settlement'}</strong>
                </div>
              </div>

              <h3>Patient Information</h3>
              <p>{member.name} (CC-••••-{member.id.slice(-4)}) · {claimPolicyId(claim)}</p>
              <p>Current version {claim.version ?? 1}</p>
              {claim.payment && <p>{claim.payment.reference} · {formatDate(claim.payment.recordedAt)}</p>}
              {claim.priorVersions?.map(version => <details key={version.version}><summary>Version {version.version} · {version.status}</summary><p>{money(version.requested)} requested</p></details>)}

              {claim.status === 'More Information Required' && (
                <div className="prv-action-required-box">
                  <AlertTriangle size={18} />
                  <div>
                    <strong>TPA Objection / Missing Information:</strong>
                    <p>{claim.missing?.label ?? lastEvent?.note ?? 'Missing required documentation.'}</p>
                    <div className="prv-response-form">
                      <InputField
                        label="Correction Details & Attachment Note"
                        placeholder="Explain itemized bill corrections..."
                        value={resubmitNote}
                        onChange={(e) => setResubmitNote(e.target.value)}
                      />
                      <Button onClick={handleResubmit}>
                        <Upload size={14} /> Correct & Resubmit Claim
                      </Button>
                    </div>
                  </div>
                </div>
              )}

              <div className="prv-doc-checklist">
                <h4>Claim Invoices & Statements</h4>
                {docs.map((d) => (
                  <div key={d.id} className="prv-doc-item">
                    <FileText size={16} />
                    <span>{d.title}</span>
                    <small>{formatDate(d.date)}</small>
                  </div>
                ))}
              </div>
            </section>

            <section className="prv-panel">
              <h2>Claim Event Timeline</h2>
              <div className="prv-timeline">
                {[...claim.events].reverse().map((e) => (
                  <div key={e.id} className="prv-timeline-event">
                    <strong>{e.label}</strong>
                    <small>{formatTime(e.at)}</small>
                    <p>{e.note}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </>
      )
    }

    const filtered = myClaims.filter((c) => {
      const m = memberById(c.memberId)
      const matchQ = !q || (c.id + ' ' + (m?.name ?? '')).toLowerCase().includes(q.toLowerCase())
      const matchStatus = !statusFilter || c.status === statusFilter
      return matchQ && matchStatus
    })

    const totalClaimed = myClaims.reduce((s, c) => s + c.requested, 0)
    const totalApproved = myClaims.reduce((s, c) => s + (c.approved ?? 0), 0)
    const totalSettled = myClaims.reduce((s, c) => s + (c.status === 'Settled' ? c.approved ?? 0 : 0), 0)

    return (
      <section className="prv-panel">
        <div className="prv-flex-between">
          <div>
            <h2>Claims & Billing Operations</h2>
            <p>Clinical claim submissions, itemized invoices, and settlement tracking for {facility.name}.</p>
          </div>
          <Button onClick={() => setShowClaimWizard(true)}>
            <Plus size={15} /> Prepare New Claim
          </Button>
        </div>

        <div className="prv-stats-strip" style={{ margin: '1rem 0' }}>
          <div>
            <small>Total Invoiced</small>
            <strong>{money(totalClaimed)}</strong>
          </div>
          <div>
            <small>Approved by TPA</small>
            <strong>{money(totalApproved)}</strong>
          </div>
          <div>
            <small>Settled Value</small>
            <strong>{money(totalSettled)}</strong>
          </div>
          <div>
            <small>Outstanding Balance</small>
            <strong>{money(totalApproved - totalSettled)}</strong>
          </div>
        </div>

        <div className="prv-filters-bar">
          <SearchInput label="Search Claims" placeholder="Search reference or patient" value={q} onChange={(e) => setQ(e.target.value)} />
          <Select label="Filter by Status" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">All Statuses</option>
            <option value="Submitted">Submitted</option>
            <option value="Under Review">Under Review</option>
            <option value="More Information Required">More Information Required</option>
            <option value="Approved">Approved</option>
            <option value="Payment Processing">Payment Processing</option>
            <option value="Settled">Settled</option>
            <option value="Rejected">Rejected</option>
          </Select>
        </div>

        {filtered.length > 0 ? (
          <div className="prv-cases-list">
            {filtered.map((c) => {
              const m = memberById(c.memberId)
              return (
                <Link key={c.id} className="prv-case-row" to={prv('claims/' + c.id)}>
                  <div>
                    <strong>{c.id}</strong> · {c.type}
                    <small>{m?.name} · Invoiced: {formatDate(c.submittedAt)}</small>
                  </div>
                  <div className="prv-claim-row-meta">
                    <strong>{money(c.requested)}</strong>
                    <Badge tone={c.status === 'Settled' ? 'success' : c.status === 'More Information Required' ? 'warning' : 'info'}>
                      {c.status}
                    </Badge>
                  </div>
                </Link>
              )
            })}
          </div>
        ) : (
          <p className="prv-muted-text">No claims match the selected criteria.</p>
        )}
      </section>
    )
  }

  // 5. ACTIVE CASES
  function ActiveCasesView() {
    const activeEncounters = myEncounters.filter((e) => e.status === 'In progress')
    const activeAuths = myRequests.filter((r) => r.status === 'Submitted' || r.status === 'Under Review' || r.status === 'More Information Required')

    return (
      <section className="prv-panel">
        <h2>Active Care Cases</h2>
        <p>Real-time consolidated view of ongoing patient encounters and open pre-authorizations at {facility.name}.</p>

        <div className="prv-columns" style={{ marginTop: '1.25rem' }}>
          <div>
            <h3>Active Clinical Encounters ({activeEncounters.length})</h3>
            {activeEncounters.length > 0 ? (
              <div className="prv-cases-list">
                {activeEncounters.map((e) => (
                  <Link key={e.id} className="prv-case-row" to={prv('encounters/' + e.id)}>
                    <div>
                      <strong>{e.id}</strong> · {e.type}
                      <small>{memberById(e.memberId)?.name} · {formatDate(e.date)}</small>
                    </div>
                    <Badge tone="info">{e.status}</Badge>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="prv-muted-text">No ongoing encounters at this facility.</p>
            )}
          </div>

          <div>
            <h3>Pending Authorizations ({activeAuths.length})</h3>
            {activeAuths.length > 0 ? (
              <div className="prv-cases-list">
                {activeAuths.map((r) => (
                  <Link key={r.id} className="prv-case-row" to={prv('authorizations/' + r.id)}>
                    <div>
                      <strong>{r.id}</strong> · {r.type}
                      <small>{memberById(r.memberId)?.name}</small>
                    </div>
                    <Badge tone={r.status === 'More Information Required' ? 'warning' : 'info'}>{r.status}</Badge>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="prv-muted-text">No active authorizations pending review.</p>
            )}
          </div>
        </div>
      </section>
    )
  }

  // 6. DOCUMENTS & REPORTS
  function DocumentsView() {
    return (
      <section className="prv-panel">
        <div className="prv-flex-between">
          <div>
            <h2>Clinical Documents & Reports</h2>
            <p>Pre-authorization letters, itemized statements, and diagnostic report metadata for {facility.name}.</p>
          </div>
          <Button onClick={() => setShowDocUpload(true)}>
            <Upload size={15} /> Upload Document Metadata
          </Button>
        </div>

        {myDocs.length > 0 ? (
          <div className="prv-docs-grid" style={{ marginTop: '1.25rem' }}>
            {myDocs.map((d) => (
              <div key={d.id} className="prv-doc-card">
                <FileText size={24} />
                <div>
                  <strong>{d.title}</strong>
                  <small>{d.category} · {memberById(d.memberId)?.name}</small>
                  <small>Recorded: {formatDate(d.date)}</small>
                </div>
                <button
                  type="button"
                  className="button button--secondary"
                  onClick={() => setToast('Simulated document ' + d.id + ' downloaded.')}
                >
                  <Download size={14} /> Download
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="prv-muted-text" style={{ marginTop: '1rem' }}>No documents attached to this facility's records yet.</p>
        )}
      </section>
    )
  }

  // 7. SETTLEMENTS
  function SettlementsView() {
    const totalClaimed = myClaims.reduce((s, c) => s + c.requested, 0)
    const totalApproved = myClaims.reduce((s, c) => s + (c.approved ?? 0), 0)
    const totalProcessing = myClaims.reduce((s, c) => s + (c.status === 'Payment Processing' ? c.approved ?? 0 : 0), 0)
    const totalSettled = myClaims.reduce((s, c) => s + (c.status === 'Settled' ? c.approved ?? 0 : 0), 0)
    const outstanding = totalApproved - totalSettled

    return (
      <section className="prv-panel">
        <div className="prv-flex-between">
          <div>
            <h2>Facility Settlement Ledger</h2>
            <p>Reconcile invoiced clinical claims against TPA approved and settled funds.</p>
          </div>
          <a className="button button--secondary" download={facility.id + '-settlements.csv'} href={'data:text/csv;charset=utf-8,' + encodeURIComponent([
            'Claim,Status,Invoiced PKR,Approved PKR,Payment reference,Payment date',
            ...myClaims.map(claim => [claim.id, claim.status, claim.requested, claim.approved ?? '', claim.payment?.reference ?? '', claim.payment?.recordedAt.slice(0, 10) ?? ''].join(',')),
          ].join('\r\n'))}><Download size={15} /> Export Settlement Statement</a>
        </div>

        <div className="prv-stats-strip" style={{ margin: '1.25rem 0' }}>
          <div>
            <small>Total Invoiced</small>
            <strong>{money(totalClaimed)}</strong>
          </div>
          <div>
            <small>Approved by TPA</small>
            <strong>{money(totalApproved)}</strong>
          </div>
          <div>
            <small>In Payment Processing</small>
            <strong>{money(totalProcessing)}</strong>
          </div>
          <div>
            <small>Settled Funds</small>
            <strong>{money(totalSettled)}</strong>
          </div>
          <div>
            <small>Outstanding Balance</small>
            <strong>{money(outstanding)}</strong>
          </div>
        </div>

        <h3>Itemized Claim Settlements</h3>
        {myClaims.length > 0 ? (
          <div className="prv-cases-list">
            {myClaims.map((c) => (
              <div key={c.id} className="prv-case-row">
                <div>
                  <strong>{c.id}</strong> · {memberById(c.memberId)?.name}
                  <small>Invoice Date: {formatDate(c.submittedAt)} · Claimed: {money(c.requested)}</small>
                  {c.payment && <small>{c.payment.reference} · {formatDate(c.payment.recordedAt)}</small>}
                </div>
                <div className="prv-claim-row-meta">
                  <strong>{c.approved !== undefined ? money(c.approved) : 'Pending review'}</strong>
                  <Badge tone={c.status === 'Settled' ? 'success' : c.status === 'Payment Processing' ? 'info' : 'neutral'}>
                    {c.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="prv-muted-text">No claims in the settlement ledger for this facility.</p>
        )}
      </section>
    )
  }

  // 8. TPA COMMUNICATIONS
  function CommunicationsView() {
    const [msg, setMsg] = useState('')
    const [selectedTicketId, setSelectedTicketId] = useState('')

    const myTickets = tickets.filter((t) => t.providerId === facility.id && (!t.claimId || myClaims.some((c) => c.id === t.claimId)))
    const currentTicket = myTickets.find((t) => t.id === selectedTicketId) ?? myTickets[0]

    const handleSend = () => {
      if (!currentTicket || !msg.trim()) return
      if (!providerReplyTicket(currentTicket.id, msg.trim())) return setToast('This thread is no longer available for replies.')
      setMsg('')
      setToast('Operational inquiry sent to TPA Operations.')
    }

    return (
      <div className="prv-columns">
        <section className="prv-panel">
          <h2>TPA Communications Hub</h2>
          <p>Direct operational messaging channel between {facility.name} and TPA operations coordinators.</p>
          {myTickets.length > 0 ? (
            <div className="prv-ticket-list" style={{ marginTop: '1rem' }}>
              {myTickets.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className={`prv-ticket-btn ${currentTicket?.id === t.id ? 'active' : ''}`}
                  onClick={() => setSelectedTicketId(t.id)}
                >
                  <div>
                    <strong>{t.subject}</strong>
                    <small>{t.id} · {memberById(t.memberId)?.name}</small>
                  </div>
                  <Badge tone={t.status === 'Resolved' ? 'success' : 'info'}>{t.status}</Badge>
                </button>
              ))}
            </div>
          ) : (
            <p className="prv-muted-text" style={{ marginTop: '1rem' }}>No open communications threads.</p>
          )}
        </section>

        <section className="prv-panel">
          {currentTicket ? (
            <>
              <div className="prv-flex-between">
                <h2>{currentTicket.subject}</h2>
                <Badge tone={currentTicket.status === 'Resolved' ? 'success' : 'info'}>{currentTicket.status}</Badge>
              </div>
              <p>Reference: {currentTicket.id} · Patient: {memberById(currentTicket.memberId)?.name}</p>

              <div className="prv-chat-thread">
                <div className="prv-chat-msg initial">
                  <small>{formatTime(currentTicket.createdAt)} · Initial Inquiry</small>
                  <p>{currentTicket.subject}</p>
                </div>
                {(currentTicket.replies ?? []).map((r, i) => (
                  <div key={i} className="prv-chat-msg reply">
                    <small>{formatTime(r.at)} · Message</small>
                    <p>{r.body}</p>
                  </div>
                ))}
              </div>

              {currentTicket.status !== 'Resolved' && (
                <div className="prv-chat-composer">
                  <InputField
                    label="Reply or Case Inquiry"
                    placeholder="Type an operational message to TPA coordinators..."
                    value={msg}
                    onChange={(e) => setMsg(e.target.value)}
                  />
                  <Button onClick={handleSend}><Send size={15} /> Send to TPA</Button>
                </div>
              )}
            </>
          ) : (
            <EmptyState icon={<MessageSquare size={28} />} title="No conversation selected">
              <p>Select a case message thread to review TPA communications.</p>
            </EmptyState>
          )}
        </section>
      </div>
    )
  }

  // 9. PROVIDER ANALYTICS
  function AnalyticsView() {
    const totalRequests = myRequests.length
    const approvedRequests = myRequests.filter((r) => r.status === 'Approved').length
    const approvalRate = totalRequests ? Math.round((approvedRequests / totalRequests) * 100) + '%' : '—'
    const turnaround = myRequests.flatMap(request => {
      const decision = request.events.find(event => /approved|rejected/i.test(event.label))
      return decision ? [Math.max(0, Date.parse(decision.at) - Date.parse(request.createdAt)) / 3600000] : []
    })
    const averageTurnaround = turnaround.length ? (turnaround.reduce((sum, hours) => sum + hours, 0) / turnaround.length).toFixed(1) + ' hrs' : '—'
    const totalClaims = myClaims.length
    const settledClaims = myClaims.filter((c) => c.status === 'Settled').length

    return (
      <section className="prv-panel">
        <h2>Provider Operational Analytics</h2><ClaimsTrend claims={myClaims}/>
        <p>Simulated operational performance and turnaround indicators for {facility.name}.</p>

        <div className="prv-stats-strip" style={{ margin: '1.25rem 0' }}>
          <div>
            <small>Pre-Auth Approval Rate</small>
            <strong>{approvalRate}</strong>
          </div>
          <div>
            <small>Average SLA Turnaround</small>
            <strong>{averageTurnaround}</strong>
          </div>
          <div>
            <small>Total Invoiced Claims</small>
            <strong>{totalClaims}</strong>
          </div>
          <div>
            <small>Settlement Conversion</small>
            <strong>{totalClaims ? Math.round((settledClaims / totalClaims) * 100) + '%' : '—'}</strong>
          </div>
        </div>

        <div className="prv-columns">
          <div>
            <h3>Pre-Authorization Distribution by Status</h3>
            {['Approved', 'Under Review', 'More Information Required', 'Rejected'].map((st) => {
              const count = myRequests.filter((r) => r.status === st).length
              return (
                <div key={st} className="prv-meter-row">
                  <span>{st}: <b>{count}</b></span>
                  <meter min={0} max={Math.max(1, totalRequests)} value={count} aria-label={st} />
                </div>
              )
            })}
          </div>

          <div>
            <h3>Claims by Status</h3>
            {['Settled', 'Payment Processing', 'Approved', 'Under Review', 'More Information Required'].map((st) => {
              const count = myClaims.filter((c) => c.status === st).length
              return (
                <div key={st} className="prv-meter-row">
                  <span>{st}: <b>{count}</b></span>
                  <meter min={0} max={Math.max(1, totalClaims)} value={count} aria-label={st} />
                </div>
              )
            })}
          </div>
        </div>
      </section>
    )
  }

  // 10. PROFILE & SETTINGS
  function ProfileView() {
    return (
      <section className="prv-panel">
        <h2>Facility Profile & Credentials</h2>
        <p>Institutional record and network participation details for {facility.name}.</p>

        <div className="prv-profile-grid">
          <div>
            <small>Facility Name</small>
            <strong>{facility.name}</strong>
          </div>
          <div>
            <small>Provider Type</small>
            <strong>{facility.type} Facility</strong>
          </div>
          <div>
            <small>Location & City</small>
            <strong>{facility.city} ({facility.area})</strong>
          </div>
          <div>
            <small>Contact Email / Helpdesk</small>
            <strong>{facility.contact}</strong>
          </div>
          <div>
            <small>Network Participation</small>
            <strong>{facility.inNetwork ? 'Preferred Network Provider' : 'Out-of-Network Facility'}</strong>
          </div>
          <div>
            <small>Direct Settlement / Cashless</small>
            <strong>{facility.cashless ? 'Supported (Cashless Facility)' : 'Reimbursement Processing Only'}</strong>
          </div>
        </div>

        <h3 style={{ marginTop: '1.5rem' }}>Accredited Specialties & Clinical Services</h3>
        <div className="prv-tags-wrap">
          {facility.specialties.map((s) => (
            <span key={s} className="prv-chip">{s}</span>
          ))}
          {facility.services.map((s) => (
            <span key={s} className="prv-chip secondary">{s}</span>
          ))}
        </div>
      </section>
    )
  }

  function SettingsView() {
    return (
      <section className="prv-panel">
        <h2>Provider Workspace Settings</h2>
        <p>Manage interface density and workspace controls.</p>

        <div className="prv-settings-group">
          <h3>Display Preferences</h3>
          <label className="prv-toggle-label">
            <input
              type="checkbox"
              checked={compactQueue}
              onChange={(e) => setCompact(e.target.checked)}
            />
            <span>Compact case rows (optimizes screen density for fast hospital triage)</span>
          </label>
        </div>

        <div className="prv-settings-group" style={{ marginTop: '1.5rem' }}>
          <h3>Demo Data Reset</h3>
          <p>Restore all synthetic encounters, authorizations, claims, and facility records to seed values.</p>
          <Button
            variant="secondary"
            onClick={() => {
              reset()
              setToast('Demo data reset to clean seed state.')
            }}
          >
            Reset Demo Records
          </Button>
        </div>
      </section>
    )
  }

  let screen = <Home />
  switch (section) {
    case 'eligibility':
      screen = (
        <EligibilityVerificationDesk
          onStartEncounter={(m) => {
            setVerifiedMemberForEncounter(m)
            setShowEncounterWizard(true)
          }}
        />
      )
      break
    case 'encounters':
      screen = <EncountersView />
      break
    case 'authorizations':
      screen = record === 'new' ? <AuthorizationWizard/> : <AuthorizationsView />
      break
    case 'cases':
      screen = <ActiveCasesView />
      break
    case 'claims':
      screen = <ClaimsView />
      break
    case 'reports':
      screen = <ProviderReports/>
      break
    case 'documents':
      screen = <DocumentsView />
      break
    case 'settlements':
      screen = <SettlementsView />
      break
    case 'communications':
      screen = <CommunicationsView />
      break
    case 'analytics':
      screen = <AnalyticsView />
      break
    case 'profile':
      screen = <ProfileView />
      break
    case 'settings':
      screen = <SettingsView />
      break
    default:
      screen = <Home />
      break
  }

  const roleDef = getRole('provider')
  const sectionDef = roleDef?.sections.find((s) => s.id === section)

  return (
    <div className={'prv ' + (compactQueue ? 'prv-compact' : '')}>
      {sectionDef && !record && (
        <header className="workspace-title">
          <p>Provider Connect · {facility.name}</p>
          <h1>{sectionDef.name}</h1>
          <div>{sectionDef.description}</div>
        </header>
      )}

      {screen}

      <EncounterWizard
        open={showEncounterWizard}
        onClose={() => {
          setShowEncounterWizard(false)
          setVerifiedMemberForEncounter(undefined)
        }}
        initialMember={verifiedMemberForEncounter}
      />

      <NewAuthorizationDialog open={showAuthWizard} onClose={() => setShowAuthWizard(false)} />
      <NewClaimDialog open={showClaimWizard} onClose={() => setShowClaimWizard(false)} />
      <DocumentUploadDialog open={showDocUpload} onClose={() => setShowDocUpload(false)} />

      <Toast message={toast} />
    </div>
  )
}
