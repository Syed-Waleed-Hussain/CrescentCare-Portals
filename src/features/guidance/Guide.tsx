import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Button, InputField, Select } from '../../components/ui'
import { routes, workspaceNavigation, type Role, type RoleId } from '../../data/roles'
import { Cora, useGuidePreferences } from './Cora'

type Lesson = { section: string; title: string; steps: string[]; next: string }
const lessons: Record<RoleId, Lesson[]> = {
  member: [
    { section: 'coverage', title: 'Check coverage before seeking care', steps: ['Open My Coverage and review the policy period and benefit limits.', 'Open My Family to confirm the covered household member.'], next: 'Use Find Care to choose a facility, or open I Need Care to start a request.' },
    { section: 'need-care', title: 'Submit a care request', steps: ['Select the household member and care type.', 'Enter the requested details, select a facility when required and review the checklist.', 'Submit and open the request timeline.'], next: 'TPA Operations reviews the request. Follow updates in My Care Requests.' },
    { section: 'claims', title: 'Follow a claim and respond to requests', steps: ['Open My Claims and choose the claim reference.', 'Review the timeline. If a receipt is requested, add fictional attachment metadata.'], next: 'TPA Operations can resume review after the requested information arrives.' },
    { section: 'utilization', title: 'Compare available limits across policies', steps: ['Choose an active policy and verify its covered members.', 'Compare household and individual balances. Outpatient Plus shares one family limit.'], next: 'Settled eligible claims appear in this ledger after Operations records payment.' },
    { section: 'claims', title: 'Submit a reimbursement with multiple documents', steps: ['Select the policy and open Add claim.', 'Choose an enrolled patient and add the type and file for each document.', 'Preview your selection, then submit to get the claim reference.'], next: 'TPA Operations can find the submission and its metadata by reference.' },
  ],
  hr: [
    { section: 'employees', title: 'Request a dependent addition', steps: ['Find the employee and open Add dependent.', 'Enter an unused fictional identifier, name, date of birth and relationship.', 'Preview, save and submit the request in Enrollment Center.'], next: 'TPA Operations reviews the request. Approved changes become visible in the member household.' },
    { section: 'census', title: 'Validate a census workbook', steps: ['Download the workbook template and use fictional records.', 'Import the workbook, correct invalid or duplicate rows and review the preview.'], next: 'Submit the resulting enrollment draft for TPA review.' },
    { section: 'reports', title: 'Filter and export workforce reports', steps: ['Choose a policy and report type.', 'Search, set any applicable filters, and page through the results.', 'Download the filtered rows as a CSV.'], next: 'Exports include authorized roster and financial fields.' },
  ],
  provider: [
    { section: 'eligibility', title: 'Verify a patient', steps: ['Confirm the active facility, then search by member ID or name.', 'Select the patient and check eligibility and the relevant benefit.'], next: 'Use Pre-Authorizations when the policy requires approval before care.' },
    { section: 'authorizations', title: 'Submit and follow an authorization', steps: ['Verify the patient and select New authorization.', 'Enter the required care details and submit.', 'Open the new reference to follow review.'], next: 'TPA Operations reviews the request and can ask for additional information.' },
    { section: 'claims', title: 'Submit a bill', steps: ['Select the patient and complete the invoice details.', 'Add itemized charges and the required attachment metadata, then submit.'], next: 'TPA Operations reviews the claim. Settlement Tracking shows its payment stage.' },
    { section: 'reports', title: 'Find facility claims and submissions', steps: ['Select the facility and open Facility Claims Reports.', 'Choose a status tab or Submitted Bills, then search by patient or reference.', 'Open the reference to review the case.'], next: 'Payment references appear after Operations records settlement.' },
  ],
  operations: [
    { section: 'queue', title: 'Review an authorization', steps: ['Select a case in Pre-Authorization Desk.', 'Review the eligibility context and case history.', 'Start review, then record an outcome with a reason.'], next: 'The member and assigned provider see the shared status.' },
    { section: 'claims', title: 'Validate and settle a claim', steps: ['Open Claims Operations and select a claim.', 'Review documentation and approved value before confirming the decision.', 'Advance an eligible approved claim through payment processing and settlement.'], next: 'Member and provider timelines receive the recorded settlement status.' },
    { section: 'enrollment', title: 'Review an administrative request', steps: ['Find the submitted request in Administrative Reviews.', 'Review the details and record the decision.'], next: 'Approved changes update the shared records used by HR and MyCare.' },
    { section: 'claims', title: 'Place a payment on hold and retry', steps: ['Find the claim in Payment Processing and place it on hold with a written reason.', 'When the issue is resolved, retry with a note and record settlement.'], next: 'The final payment reference is available in MyCare and Provider.' },
    { section: 'bridge', title: 'Decide a grouped bridge request', steps: ['Switch to Finance Head in Bridge Funding Reviews.', 'Open the grouped request and record approval or rejection for the whole request.'], next: 'The Partner Admin makes the final claim selection if the request was approved.' },
  ],
  insurance: [
    { section: 'claims', title: 'Inspect an assigned claim', steps: ['Open Claims Oversight and choose a claim reference.', 'Review the current status and document completeness.'], next: 'TPA Operations records claim outcomes. Use Escalation Desk for assigned advisory reviews.' },
    { section: 'escalations', title: 'Respond to an escalation', steps: ['Select an assigned item in Escalation Desk.', 'Review the linked claim and use the available actions to provide your response.'], next: 'TPA Operations receives the partner response in the shared work item.' },
    { section: 'finance', title: 'Review the claims ledger', steps: ['Open Financial Performance.', 'Compare requested, approved, outstanding and settled amounts.', 'Use Reports & Exports to download the portfolio summary.'], next: 'The ledger reflects shared claim and settlement records.' },
    { section: 'funding', title: 'Review several claims in one decision', steps: ['Select validated claims in Claims Pool & Funding.', 'Review the total and decision, then submit as Partner Reviewer.', 'Switch to Partner Admin to approve or reject the proposal.'], next: 'Pool approval reserves the combined amount for Operations settlement.' },
    { section: 'funding', title: 'Allocate an approved bridge request', steps: ['Request bridge funding if the pool cannot cover the selected claims.', 'After Finance Head approval, choose the claims the bridge should cover.', 'Confirm the selection. Remaining claims return to pending review.'], next: 'Operations records payment. Paid bridge claims contribute to the amount owed.' },
  ],
}

const glossary = [
  ['Pre-authorization', 'A request for approval before a specified care service. The request and resulting decision have separate statuses.'],
  ['Reimbursement', 'A claim submitted after paying an eligible expense. Supporting documents may be required.'],
  ['Cashless claim', 'A provider submits charges for eligible care under the applicable coverage arrangement.'],
  ['Outstanding approved amount', 'Approved claim value awaiting recorded settlement.'],
  ['Why are transactions fictional?', 'The preview uses browser-local records and simulated decisions. About Environment explains the scope.'],
]

const tourKey = (role: RoleId) => 'crescent-tour-v1-' + role

function savedStep(role: RoleId) {
  const value = Number(localStorage.getItem(tourKey(role)))
  return Number.isInteger(value) && value >= 0 && value <= lessons[role].length ? value : 0
}

export function Guide({ role }: { role: Role }) {
  const [params] = useSearchParams()
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [touring, setTouring] = useState(false)
  const [step, setStep] = useState(() => savedStep(role.id))
  const settings = useGuidePreferences()
  const entries = lessons[role.id]
  const contextual = params.get('from')
  const current = entries[step]
  const directory = workspaceNavigation(role)
  const contextPage = directory.find(item => item.id === contextual)
  const matches = (...terms: string[]) => terms.join(' ').toLowerCase().includes(search.trim().toLowerCase())
  const contextLesson = entries.find(item => item.section === contextual)

  useEffect(() => {
    localStorage.setItem(tourKey(role.id), String(step))
  }, [role.id, step])

  return <>
    <header className="workspace-title"><p>{role.name} · Help</p><h1>Guide &amp; Help Center</h1><div>Find a feature, follow a workflow, or practice in your workspace.</div></header>
    {contextPage && <section className="guide-panel"><h2>Help with {contextPage.name}</h2><p>{contextLesson?.title ?? (contextPage.description || 'Find this feature in the workspace directory.')}</p><Link to={routes.portal(role.id, contextPage.id)}>Return to {contextPage.name}</Link></section>}
    <section className="guide-panel guide-tour">
      <div className="priority-heading"><div><h2>Workspace tour</h2><p>{step} of {entries.length} steps complete</p></div><Cora mood={touring ? (current ? 'welcome' : 'success') : 'idle'}/></div>
      <progress aria-label="Tour progress" value={step} max={entries.length}/>
      {touring && <div aria-live="polite">{current ? <><h3>{current.title}</h3><ol className="guide-workflow">{current.steps.map(text => <li key={text}>{text}</li>)}</ol><p>{current.next}</p><Link to={routes.portal(role.id, current.section)}>Open feature</Link></> : <p>Tour complete. Replay it any time.</p>}</div>}
      <div className="guide-controls">
        {!touring && <Button onClick={() => { if (!current) setStep(0); setTouring(true) }}>{step === 0 ? 'Start tour' : current ? 'Resume tour' : 'Replay tour'}</Button>}
        {touring && current && <Button onClick={() => setStep(step + 1)}>{step === entries.length - 1 ? 'Finish tour' : 'Next step'}</Button>}
        {touring && <Button variant="secondary" onClick={() => setTouring(false)}>Exit tour</Button>}
        {step > 0 && <Button variant="secondary" onClick={() => { setStep(0); setTouring(true) }}>Restart tour</Button>}
      </div>
    </section>
    <div className="guide-controls">
      <InputField label="Search help" type="search" value={search} onChange={event => setSearch(event.target.value)} />
      <Select label="Help category" value={category} onChange={event => setCategory(event.target.value)}>{['All', 'Feature Directory', 'Workflows', 'FAQ and glossary'].map(option => <option key={option}>{option}</option>)}</Select>
    </div>
    {(category === 'All' || category === 'Workflows') && <section className="guide-directory" aria-label="Workflows">{entries.filter(item => matches(item.title, ...item.steps, item.next)).map(item => <article className="guide-card" key={item.title}><h2>{item.title}</h2><ol className="guide-workflow">{item.steps.map(text => <li key={text}>{text}</li>)}</ol><p>{item.next}</p><Link to={routes.portal(role.id, item.section)}>Open feature</Link></article>)}</section>}
    {(category === 'All' || category === 'Feature Directory') && <section className="guide-directory" aria-label="Feature directory">{directory.filter(item => matches(item.name, item.description)).map(item => <article className="guide-card" key={item.id}><h2>{item.name}</h2><p>{item.description}</p><Link to={routes.portal(role.id, item.id)}>Open {item.name}</Link></article>)}</section>}
    {(category === 'All' || category === 'FAQ and glossary') && <section className="guide-panel"><h2>FAQ and glossary</h2>{glossary.filter(([term, definition]) => matches(term, definition)).map(([term, definition]) => <details key={term}><summary>{term}</summary><p>{definition}</p></details>)}</section>}
    <section className="guide-panel"><h2>Portal capability map</h2><p>Explore the five workspaces and their shared guidance tools.</p><a href="/assets/diagrams/portal-capabilities.svg">View the full portal diagram</a><h2>What’s new</h2><p>Priority Briefing opens on role entry. My Priorities reopens it, and Help links to guidance for your current page.</p><h3>Cora preferences</h3><div className="guide-controls"><label><input type="checkbox" checked={settings.hidden} onChange={settings.toggleHidden}/> Hide companion</label><label><input type="checkbox" checked={settings.muted} onChange={settings.toggleMuted}/> Mute companion motion</label></div></section>
  </>
}

export function AboutEnvironment() {
  return <section className="guide-panel"><header className="workspace-title"><h1>About Environment</h1><div>Preview Environment</div></header><ul className="guide-workflow"><li>All personal and insurance records are fictional.</li><li>Transactions and decisions are simulated in this browser.</li><li>Real medical and financial services are disconnected.</li><li>Real authorization requires production infrastructure and authorized staff.</li><li>Portal access and permissions demonstrate workflows and provide no production security boundary.</li></ul></section>
}
