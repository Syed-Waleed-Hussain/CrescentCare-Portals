# CrescentCare TPA Operations Command Center (Phase 03)

## Overview

The CrescentCare Third Party Administrator (TPA) Operations Command Center is the central coordination platform connecting Members, Healthcare Providers, Corporate HR Clients, and Insurance Partners. Built with the guiding design principle **"Know what needs attention. Act with confidence."**, it provides an authoritative, elegant, and information-rich operational workspace with shared case review and simulated ledger workflows.

The TPA Portal operates on the shared synthetic domain model established in Phase 01 and Phase 02, ensuring referential consistency, cross-portal state persistence, and bidirectional case progression between MyCare and TPA Operations.

---

## Architecture & Information Hierarchy

```
/portal/operations
├── /pulse                 CrescentCare Operations Pulse (Role-specific briefing)
├── /queue                 Pre-Authorization Desk (Care request queue & review)
│   └── /:record           Pre-Authorization Case Detail & Decision Workbench
├── /claims                Claims Operations (Filterable claims register)
│   └── /:record           Claim Review Detail, Bounds & Document Checklist
├── /members               Member Registry (Household coverage & eligibility)
│   └── /:record           Member Detail & Linked Cases
├── /network               Provider Network (Facility capacity & directory)
│   └── /:record           Provider Operations Detail & Linked Cases
├── /clients               Corporate Clients (Northstar Studio enrollment & claims)
├── /partners              Insurance Partners (Portfolio allocation & underwriting)
├── /inbox                 Communications Center (Multi-stakeholder message hub)
├── /finance               Financial Operations (Requested, approved & settled ledger)
├── /reports               Reports & Analytics (Workload & provider distribution)
├── /audit                 Audit & Activity History (Deterministic event trail)
└── /settings              TPA Settings (Appearance & demo reviewer permissions)
```

---

## Key Screens & Capabilities

### 1. Operations Home (`/portal/operations`)
- **Executive Hero & Greeting**: Contextual welcome (`"Good morning, Operations Team."`) showing the current demo date (`26 Nov 2026`), active backlog, and facility workload.
- **Operational KPIs**: Live derived counts for Active Cases, Pending Pre-Authorizations, Claims Under Review, Cases Requiring Information, Overdue Cases, and Recorded Decisions.
- **Operations Pulse Widget**: Top recommended actions ranked by deterministic urgency (SLA breach or missing information), with direct deep-links to each case.
- **Priority Work Queue**: Three-day SLA thresholding highlighting overdue cases and records awaiting information.
- **Network Snapshot & Workload**: Ranked list of partner facilities by open case volume.
- **Latest Activity & Quick Actions**: Live event stream and one-click navigation across desks.

### 2. Pre-Authorization Desk (`/portal/operations/queue` and `/:record`)
- **Flagship TPA Queue**: Multi-attribute filtering by Status, Provider, Member, Care Type, and Submission Date, with sorting by Operational Priority or Newest First.
- **Case Review Workbench**:
  - Direct visual indicators for treatment category and submission date.
  - Contextual Member eligibility drawer (`"Eligible under Essential on 26 Nov 2026"`).
  - Document metadata checklist reflecting member-submitted records.
  - Review timeline and internal reviewer notes history.
- **Deterministic Action Transitions**:
  - `Submitted` → `Under Review`
  - `Under Review` → `More Information Required`, `Approved`, or `Rejected`
  - `More Information Required` → `Under Review` (resumed upon member response)
- **Controlled Modal Confirmations**:
  - Explicit confirmation dialog for all state transitions.
  - Enforced written reasons for `Rejected` and `More Information Required` actions.
  - Rejection attempts without a written explanation immediately surface validation alerts.
- **Cross-Portal Impact**:
  - When approved, generates a downloadable demo pre-authorization letter (`DOC-CARE-XXXXX`) in the Member's MyCare portal.

### 3. Claims Operations (`/portal/operations/claims` and `/:record`)
- **Claims Register & Financial Banner**: Dynamic summary cards calculating Total Requested, Approved, Settled, and Approved Outstanding amounts.
- **Filterable Claims Table**: Search by reference, provider, member, and claim type.
- **Claim Review Workbench**:
  - Itemized financial breakdown comparing requested vs. approved amounts.
  - Document checklist tracking invoices, diagnostic referrals, and receipts.
  - Missing document indicators (e.g., `"Required: Itemized receipt"`).
- **Simulated Financial Ledger Transitions**:
  - `Submitted` → `Under Review`
  - `Under Review` → `More Information Required`, `Approved`, or `Rejected`
  - `Approved` → `Payment Processing`
  - `Payment Processing` → `Settled`
- **Strict Financial Validation**:
  - Approved amount input enforces whole positive PKR integers (`1 <= amount <= requested`). Negative values and amounts exceeding the requested claim are deterministically rejected with validation messages.

### 4. Member & Eligibility Lookup (`/portal/operations/members` and `/:record`)
- **Searchable Member Directory**: Filter by policy, enrollment status, and corporate client.
- **Eligibility Explanation**: Explains why a member is eligible or blocked based on policy dates (`2026-01-01` to `2026-12-31`), member status, and corporate employer (`Northstar Studio`).
- **Benefit Schedule Inspection**: Displays policy benefit limits across Hospitalization, Room and Board, Outpatient Clinics, and Diagnostic Labs.
- **Linked Records**: Shows all historical care requests and claims associated with the specific household member.

### 5. Provider Network (`/portal/operations/network` and `/:record`)
- **Facility Directory**: Hospitals, clinics, and diagnostic centers with network status, cashless support, and specialty rosters.
- **Workload Drilldown**: Displays all open claims and care requests routed to the facility.
- **Preparation for Phase 04**: Shared schema stores facility IDs (`willow-hospital`, `cedar-clinic`, `lumen-lab`, `palm-hospital`, `orbit-clinic`, `birch-vale`) used by the Provider Portal to scope demo facility views.

### 6. Corporate Clients (`/portal/operations/clients`)
- **Client Overview**: Administrative view for Northstar Studio (`EMP-NORTHSTAR`).
- **Covered Lives & Policy Summary**: Shows 4 covered lives, active policy `CC-POL-26018`, enrolled plan `Essential`, and total claim volume.
- **Privacy Boundary Compliance**: High-level administrative summaries preserve member diagnostic privacy.

### 7. Insurance Partners (`/portal/operations/partners`)
- **Partner Portfolio View**: Reflects current partner attribution. For unassigned policies, clearly indicates pending underwriter portfolio assignment and links back to the corporate policy register.

### 8. Communications Center (`/portal/operations/inbox`)
- **Simulated Unified Operations Inbox**: Multi-stakeholder selector for Member, Provider, Corporate Client, and Insurance Partner conversations.
- **Role-Aware Confidentiality**:
  - Operations staff can record **Internal Notes** (stored in audit log with private visibility) or send **Replies** visible to the Member.
  - Internal reviewer notes are strictly hidden from the Member's MyCare support interface.
- **Resolution Lifecycle**: One-click actions to mark conversations `Resolved` or `Reopen` closed tickets.

### 9. Financial Operations (`/portal/operations/finance`)
- **Operational Ledger Reconciliation**:
  - Live aggregated totals: Requested, Approved, Settled, and Approved Outstanding.
  - All figures calculated directly from shared synthetic claim records (no hardcoded metrics).
  - Consistent Pakistani Rupee formatting (`PKR X,XXX`).
  - Search and filter controls allow granular financial audit by provider and date.

### 10. Reports & Analytics (`/portal/operations/reports`)
- **Deterministic Workload Analytics**:
  - **Cases by Status**: Visual distribution meters for all recorded statuses across claims and authorizations.
  - **Claims by Provider**: Facility claim volume with direct drilldown links.
  - All charts derived strictly from the shared demo register without synthetic discrepancies.

### 11. Audit & Activity History (`/portal/operations/audit`)
- **Comprehensive Event Log**: Captures every state transition, reviewer note, receipt upload, support reply, and demo reset.
- **Event Metadata**: Records actor (`TPA reviewer`, `Member`, `Demo user`), action type, record ID, previous state, new state, written reason, and precise ISO timestamp.

### 12. TPA Settings (`/portal/operations/settings`)
- **Operational Preferences**: Toggle for Compact Case Rows (`compactQueue`) persisted in local store.
- **Permission & Security Disclosure**: Clear statement explaining frontend demo boundaries and simulation parameters.

---

## Shared data and Provider handoff

Member, household, plan, policy and facility definitions live in `src/data/memberData.ts`. The persisted MyCare store owns claims, care requests, documents, support tickets and reviewer activity. The request ID is the review reference. Legacy authorization references remain available on seeded historical decisions. Reimbursement drafts own a linked claim, which receives the financial decision. A role change preserves both records.

Existing browser records hydrate using the same storage key. Added lists and preferences receive initial defaults from Zustand's top-level merge. Optional ticket replies and estimated charges may be absent from older records. Internal notes are held separately from the timeline shown to households. Browser storage can be edited or reset. Demo role selection supplies UI permissions only.

Provider screens should scope case access by the shared provider ID, show the same decision events and attach document metadata against the existing case. The current workspace also includes Provider Connect. Keep provider, member and operations regression suites together when changing transition rules. HR and insurer views should receive enrollment and portfolio summaries scoped to their organization.

## State Machine & Transitions

### Pre-Authorization Lifecycle
```
[Submitted]
    │
    ▼ (Start review)
[Under Review] ──► (Reject with reason) ──► [Rejected] (Final)
    │     │
    │     └──► (Request information with note) ──► [More Information Required]
    │                                                        │
    │          (Member responds in MyCare)                    │
    └────────────────────────────────────────────────────────┘
    │
    ▼ (Approve)
[Approved] (Generates downloadable pre-authorization letter)
```

### Claims Lifecycle
```
[Submitted]
    │
    ▼ (Start review)
[Under Review] ──► (Reject with reason) ──► [Rejected] (Final)
    │     │
    │     └──► (Request missing document) ──► [More Information Required]
    │                                                        │
    │          (Member uploads document in MyCare)           │
    └────────────────────────────────────────────────────────┘
    │
    ▼ (Approve with validated PKR amount: 1 <= amount <= requested)
[Approved]
    │
    ▼ (Start payment processing)
[Payment Processing]
    │
    ▼ (Record settlement)
[Settled] (Reconciles into settled financial ledger)
```

---

## CrescentCare Pulse Integration

Operations Pulse computes role-specific operational alerts dynamically from current state:
1. **Review Window Exceeded (`attention`, `High`)**: Cases in `open` state (`Submitted`, `Under Review`, `More Information Required`) older than 3 days relative to the demo anchor date (`2026-11-26`).
2. **Documentation Outstanding (`attention`, `Medium`)**: Cases in `More Information Required` status requiring operational or member follow-up.
3. **Ready for Review (`information`, `Medium`)**: Newly submitted or resumed cases awaiting operational evaluation.
4. **Recent Decision Recorded (`positive`, `Low`)**: Confirmation of latest recorded approval or settlement.

Two or more open cases at one facility also trigger a backlog alert. Its evidence is the current set of case IDs. Actions open the case or facility detail route. Dismissals persist in role-specific history. A new status event or a change in backlog membership creates a new alert identity.

---

## Cross-Portal Verification & Data Consistency

### Verified Scenarios:
- **Scenario A (Care Request Flow)**:
  1. Member Ahmed Khan creates a hospital admission request in MyCare (`CARE-26002`).
  2. TPA Operations queue displays `CARE-26002` under `Submitted`.
  3. TPA moves case to `Under Review`, then requests information: *"Confirm the planned admission date."*
  4. Member views the request in MyCare, enters *"Synthetic admission scheduled for 28 November."*, and submits response.
  5. Case automatically returns to `Under Review` in TPA queue.
  6. TPA reviews and approves the request.
  7. Member refreshes MyCare: status updates to `Approved` and download button for `"View demo letter"` is immediately available.
- **Scenario B (Claim Reimbursement Flow)**:
  1. Member views `CLM-26001` (`More Information Required`).
  2. Member uploads missing receipt metadata (`demo.pdf`).
  3. TPA inspects `CLM-26001`, observes receipt attachment, and initiates approval.
  4. TPA attempts invalid approval amount (`-1`); system prevents action with validation alert.
  5. TPA enters valid approved amount (`PKR 4,000`).
  6. TPA transitions claim through `Payment Processing` to `Settled`.
  7. TPA Financial Operations reflects PKR 4,000 in `Settled` ledger.
  8. Member views `CLM-26001` in MyCare: status reflects `Settled`.

---

## Accessibility & Responsive Matrix

- **Viewports Tested**:
  - `375px` (Mobile phone: stacked rows, mobile-friendly touch targets, horizontal scroll prevention)
  - `768px` (Tablet: adaptive two-column layouts, modal overlays)
  - `1024px` (Small laptop / desktop: full data grids, sidebars)
  - `1440px` (High-density monitor: maximized operational overview)
- **Theme Support**: Verified in both light (`#f6f8f7` canvas, `#ffffff` card surface) and dark (`#0e1822` canvas, `#14232e` surface) themes using shared contrast and focus tokens.
- **Keyboard Navigation**: Dialogs support `Escape` dismissal, focus trapping, and labeled ARIA live regions.

---

## Demo limitations

The ledger models full settlement for the recorded approval. Partial payments, contract terms, underwriting assignments and external delivery are outside this local simulation. The SLA uses the fixed reporting date printed on Operations Home. The session comparison uses browser timestamps. Reset clears the prior activity log and starts a new one with a reset event. Contract and insurer panels display their configuration state until linked data exists.

## Automated Test Verification

Run the complete suite from the project root. It includes the Provider regression tests when present:
```sh
npm run typecheck
npm run build
$env:PLAYWRIGHT_BUILD='1'
$env:PLAYWRIGHT_CHANNEL='chrome'
npx playwright test --workers=2 --timeout=120000
```
1. `tests/demo.spec.ts` (17 tests): Multi-role navigation, theme persistence, role switching, deep link authorization, responsive viewports.
2. `tests/member.spec.ts` (13 tests): MyCare wallet, family health cards, directory, guided care request, receipt upload, support tickets, 15 routes across 4 viewports in dual themes.
3. `tests/operations.spec.ts` (12 tests): End-to-end cross-portal care approval, receipt metadata reconciliation, financial bounds validation, message privacy, 15 TPA routes across 4 viewports in dual themes.
