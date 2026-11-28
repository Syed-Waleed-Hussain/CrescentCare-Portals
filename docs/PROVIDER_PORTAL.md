# CrescentCare Provider Connect (Phase 04)
### Premium Healthcare Provider Portal — Hospitals, Clinics, Labs & Connected Care Workflows

## 1. Overview & Vision

**CrescentCare Provider Connect** is the dedicated operational interface for healthcare facilities, connecting hospitals, outpatient clinics, and diagnostic laboratories with Members and Third-Party Administrator (TPA) operations.

- **Portal Name**: CrescentCare Provider Connect
- **Tagline**: *"Less administration. More time for care."*
- **Guiding Design Principle**: Fast, professional, trustworthy, clear, and calm under high clinical and administrative workload.

Provider Connect integrates directly with the existing shared synthetic domain model established in Phases 01–03. All patient records, pre-authorizations, encounters, claims, documents, and messages share single persistent identifiers across MyCare Member Portal, TPA Operations Portal, and Provider Connect.

---

## 2. Supported Provider Organizations

Provider Connect supports three distinct organization categories with dedicated workflows and tailored terminology:

| Facility Type | Seed Facilities | Operational Focus | Key Desks |
| :--- | :--- | :--- | :--- |
| **Hospital** | `willow-hospital` (Karachi, In-Network, Cashless)<br>`palm-hospital` (Lahore, In-Network, Cashless) | Inpatient admissions, bed allocation, planned surgeries, pre-authorizations, discharge summaries, inpatient claims | Inpatient Admissions, Pre-Auth Queue, Discharge & Billing, Settlement Ledger |
| **Clinic** | `cedar-clinic` (Karachi, In-Network)<br>`orbit-clinic` (Islamabad, Out-of-Network) | Outpatient consultations, general practice, pediatric visits, clinical referrals, consultation invoicing | Daily Visits Desk, Outpatient Encounters, Referral Tracking, Fee Invoicing |
| **Diagnostic Lab** | `lumen-lab` (Karachi, In-Network, Cashless)<br>`birch-lab` (Lahore, In-Network) | Diagnostic test orders, blood chemistry & pathology panels, specimen status, report metadata uploads, diagnostic billing | Test Order Queue, Specimen Processing, Diagnostic Reports, Lab Claims |

### Organization Switcher
The Provider Connect hero features an interactive **Facility Switcher** dropdown in the header, allowing operations staff to switch immediately between facilities. The entire workspace automatically re-scopes to the active facility:
- **Scoping & Privacy**: Facilities only view cases, admissions, claims, and documents assigned to them.
- **Visual Identity**: Badges display facility type, network tier (`In Network` vs `Out of Network`), and direct settlement (`Cashless Facility`).

---

## 3. Information Architecture & Route Map

```
/portal/provider
├── /pulse                 Provider Action Desk (Role-specific Pulse briefing)
├── /eligibility           Member Eligibility Verification (Lookup & benefit schedule)
├── /encounters            Patient Encounters Register (Admissions, visits, lab orders)
│   └── /:record           Encounter Clinical Detail & Status Updater
├── /authorizations        Pre-Authorization Requests Queue (TPA review & follow-up)
│   └── /:record           Case Review, TPA Information Response & Letter Download
├── /cases                 Active Cases Overview (Ongoing clinical care & admissions)
├── /claims                Claims & Billing Operations (Invoice preparation & submission)
│   └── /:record           Itemized Bill Breakdown, TPA Review & Correction Resubmission
├── /documents             Clinical Documents & Reports (Attachments & report metadata)
├── /settlements           Settlement Tracking (Financial ledger, approved vs settled)
├── /communications        TPA Communications Hub (Operational inquiry messaging)
├── /analytics             Provider Analytics (Approval rates, turnaround time, volume)
├── /profile               Facility Profile & Credentials (Specialties & network terms)
└── /settings              Provider Settings (Queue density & demo data controls)
```

---

## 4. Key Workflows & Functional Capabilities

### A. Member Eligibility Verification (`/portal/provider/eligibility`)
- **Instant Search**: Search by synthetic Member ID (`CC-M-1048`), Full Name (`Ahmed Khan`), or Card Reference.
- **Coverage Transparency**: Displays masked identifier (`CC-••••-1048`), relationship, corporate sponsor (`Northstar Studio`), policy validity (`2026-01-01` to `2026-12-31`), and plan tier (`Essential`).
- **Benefit Schedule Inspection**: Itemized benefit limits:
  - Hospitalization: PKR 450,000 per person/year
  - Room and Board: PKR 9,000 per day
  - Doctor & Clinic Visits: PKR 30,000 per person/year
  - Laboratory Tests: PKR 20,000 per person/year
- **Start Encounter Action**: Clicking **"Start Patient Encounter"** launches the encounter creation wizard prefilled with the verified member.
- **Validation**: Unknown IDs (e.g. `CC-M-9999`) trigger a clear validation alert, preventing unauthorized encounter creation.

### B. Patient Encounters (`/portal/provider/encounters`)
- **Encounter Lifecycle**:
  - `Registered` → `In progress` → `Completed` / `Discharged` (or `Cancelled`)
- **Encounter Wizard**:
  - Select verified member.
  - Select encounter category (`Hospital admission`, `Outpatient consultation`, `Diagnostic testing`).
  - Enter visit title and scheduled date.
  - Record non-sensitive clinical care summary.
  - Optional linkage to pre-authorization request.
- **Encounter Details & Action**:
  - Direct action: **"Create Claim for Encounter"** automatically bridges the encounter into the claims billing wizard.
  - Audit event logged upon registration, status change, or discharge.

### C. Pre-Authorization Requests (`/portal/provider/authorizations`)
- **New Authorization Wizard**:
  - Select patient and treatment category.
  - Enter estimated treatment charges (whole PKR).
  - Provide clinical justification and procedure notes.
  - Generates `CARE-XXXXX` and synchronizes to the TPA Pre-Authorization Desk.
- **Case Detail & Bidirectional TPA Response**:
  - When TPA sets status to `More Information Required`, Provider Connect highlights the objection note and presents a **"Provider Response / Clinical Clarification"** composer.
  - Submitting clarification transitions the case back to `Under Review` on both Provider and TPA portals.
  - When approved by TPA, pre-authorization displays `Approved` and enables a **"View Demo Authorization Letter"** download.

### D. Claims & Billing Operations (`/portal/provider/claims`)
- **New Claim Invoice Wizard**:
  - Select patient and optionally link encounter or authorization.
  - Multi-line item billing table (room charges, physician fees, lab tests, medications).
  - Dynamic sum calculation in whole PKR.
  - Optional document metadata attachment.
  - Submits claim (`CLM-XXXXX`) directly to TPA Claims Operations.
- **TPA Objection & Resubmission Workflow**:
  - If TPA requests missing documentation (e.g. itemized receipt), the claim displays `More Information Required` with the objection note.
  - Provider can attach correction metadata and click **"Correct & Resubmit Claim"**, advancing the claim back to `Under Review`.
- **Settlement Protection**: Settled claims are locked and marked immutable.

### E. Settlement Tracking (`/portal/provider/settlements`)
- **Reconciliation Strip**:
  - Total Invoiced
  - Approved by TPA
  - In Payment Processing
  - Settled Funds
  - Outstanding Balance
- **Itemized Ledger**: Lists all facility claims with explicit settlement badges.
- **Export**: One-click demo export of institutional settlement statements.

### F. Documents & TPA Communications
- **Documents (`/portal/provider/documents`)**:
  - Management of admission records, diagnostic reports, discharge summaries, and billing statements.
  - Dialog for uploading safe document metadata (file format, size in bytes, category).
- **Communications (`/portal/provider/communications`)**:
  - Operational messaging channel between facility staff and TPA coordinators.
  - **Confidentiality Boundary**: TPA's private internal reviewer notes are strictly excluded from Provider Connect; only public TPA responses are displayed.

---

## 5. CrescentCare Pulse for Providers

The Provider Action Desk derives real-time insights based on the active facility's records:
1. **Critical (`attention`, `High`)**: Cases in `More Information Required` awaiting facility response or documents.
2. **Warning (`attention`, `High`)**: Cases exceeding the 3-day demo review SLA.
3. **Information (`information`, `Medium`)**: Active pre-authorizations under review with TPA.
4. **Positive (`positive`, `Low`)**: Confirmed claim settlements or approvals recorded in the simulated ledger.
5. **Direct Navigation**: Clicking any recommended action navigates directly to the filtered desk or exact case.

---

## 6. Cross-Portal Verification Scenarios

### Scenario A: Member Care Request → Provider Review → TPA Approval
1. Member Ahmed Khan requests admission in MyCare for Willow Quay Hospital (`CARE-26002`).
2. Provider enters Provider Connect, sees `CARE-26002`, verifies coverage, and tracks authorization.
3. TPA reviewer requests additional radiology documentation.
4. Provider opens `CARE-26002`, enters radiology findings, and submits response.
5. TPA approves pre-authorization.
6. Provider sees `Approved` and downloads the demo authorization letter.
7. Member views MyCare: status updates to `Approved` with letter available.

### Scenario B: Provider Claim Invoice → TPA Settlement
1. Provider prepares claim for PKR 12,000 for patient Sara Khan.
2. TPA Claims Desk receives `CLM-XXXXX` under `Submitted`.
3. TPA starts review, approves PKR 12,000, transitions to `Payment Processing`, and records `Settled`.
4. Provider Settlement Ledger reflects PKR 12,000 in settled funds.
5. Member MyCare claims timeline updates to `Settled`.

### Scenario C: Facility Isolation & Scoping
1. Willow Quay Hospital inspects its claims: sees `CLM-26004`.
2. Cedarline Clinic's claim `CLM-26001` is strictly omitted from Willow Quay Hospital's views.
3. Switching facility to Cedarline Clinic displays `CLM-26001` and omits `CLM-26004`.

---

## 7. Responsive Matrix & Accessibility

- **Tested Viewports**: `375px` (Mobile phone), `768px` (Tablet), `1024px` (Laptop), `1440px` (Desktop).
- **Themes**: Full compliance in both Light and Dark themes.
- **Mobile Adaptations**:
  - Stacked hero with full-width facility selector.
  - Multi-column metric strips reflow to 2-column mobile grids.
  - Horizontal scrollbar prevention (`scrollWidth <= viewportWidth + 1`).
  - Minimum 44px touch targets.
  - `prefers-reduced-motion` compliance.

---

## 8. Verification & Test Commands

To execute all 56 Playwright tests across all workspaces:
```powershell
$env:PLAYWRIGHT_CHANNEL='chrome'; npx playwright test
```

To run provider tests specifically:
```powershell
$env:PLAYWRIGHT_CHANNEL='chrome'; npx playwright test tests/provider.spec.ts
```

---

## 9. Phase 05 Handoff: HR / Corporate Client Portal

The shared data model is now prepared for Phase 05:
- Corporate client entity `EMP-NORTHSTAR` (`Northstar Studio`) is indexed across all enrolled employees (`Ahmed Khan`, `Sara Khan`, `Ayaan Khan`, `Maya Khan`).
- Aggregate claim totals and utilization metrics are ready for employer benefits reporting with strict privacy protection (individual medical diagnosis data omitted).
