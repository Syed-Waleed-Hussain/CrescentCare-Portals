# CrescentCare frontend roadmap

## Phase 01 · Foundation

- Shared design tokens, dual themes, wordmark, favicon and reusable interface primitives.
- Ecosystem gateway, five role entry paths and browser-local demo sessions.
- Responsive workspace shell, role-specific overview metrics, navigation and section previews.
- Pulse opens immediately after entry and shows role-filtered sample updates, priority, explanations and links. Acknowledgment and dismissal persist locally.
- TypeScript and production builds, Playwright journeys and responsive theme checks.

## Phase 02 · Member Portal

MyCare implements household cards, coverage and family details, a filterable fictional provider directory, a resumable guided journey, care requests and claims, metadata-only receipt uploads, documents, support, and profile preferences. Member Pulse derives record-specific recommendations from the shared synthetic dataset.

## Phase 03 · TPA Operations Command Center

Built a premium, fully interactive TPA Portal for operations staff that connects directly to the existing MyCare Member Portal:
- Operations Home executive dashboard with KPI grid, priority work queue, SLA breach tracking, and facility workload ranking.
- Pre-Authorization Desk with case filtering, member eligibility drawer, document checklist, and deterministic state transitions (Submitted, Under Review, More Information Required, Approved, Rejected) with mandatory written rejection/info reasons and confirmation dialogs.
- Claims Operations with multi-attribute filtering, itemized financial comparison, and simulated ledger progression through Payment Processing and Settled, with whole PKR validation.
- Member & Eligibility Registry with client/policy filters and explanation of synthetic coverage determinations.
- Provider Network directory with facility capacity, specialty rosters, and case drilldowns.
- Corporate Client and Insurance Partner administrative overviews maintaining privacy boundaries.
- Communications Center with role-aware privacy (internal notes hidden from members, public replies synchronized to MyCare).
- Financial Operations ledger reconciliation showing live requested, approved, settled, and outstanding totals in PKR.
- Deterministic Reports & Analytics across case statuses and facility distributions.
- Browser-local Audit & Activity log tracking actor, action, timestamp, previous/current state, and written reasons.
- Operations Pulse intelligence surfacing high-priority SLA breaches, outstanding documentation, and recent decisions with direct case deep links.
- Bidirectional cross-portal synchronization: Member care requests and receipt uploads instantly update TPA queues, and TPA decisions reflect immediately in Member timelines, documents, and Pulse.

## Phase 04 · Healthcare Provider Portal (Provider Connect)

Delivered CrescentCare Provider Connect for hospitals, outpatient clinics, and diagnostic laboratories:
- Organization switcher seamlessly pivoting between Hospital (`willow-hospital`, `palm-hospital`), Clinic (`cedar-clinic`, `orbit-clinic`), and Laboratory (`lumen-lab`, `birch-lab`) operations.
- Specialized facility workspaces adapting queues for inpatient admissions, outpatient consultations, and diagnostic testing orders.
- Member Eligibility Verification desk with instant lookup by Member ID or name, benefit limits schedule inspection, and one-click "Start Patient Encounter" prefill.
- Patient Encounters management with clinical care tracking, encounter statuses (In progress, Completed, Discharged), and direct transition into billing.
- Pre-Authorization Requests workflow with clinical justification notes, estimated charge inputs, and bidirectional TPA clarification response handling.
- Claims & Billing operations with multi-line item invoice builder, dynamic PKR totals calculation, document attachment metadata, and TPA objection resubmissions.
- Facility Settlement Ledger reconciling invoiced, approved, in-processing, and settled funds with exportable statements.
- TPA Communications hub strictly isolating internal TPA notes from provider view while synchronizing public operational messages.
- Provider Action Desk Pulse deriving facility-specific SLA alerts, missing information warnings, and settled claim updates.
- Scoped data access ensuring facility privacy (cases belonging to Cedarline Clinic never leak into Willow Quay Hospital).

## Phase 05 · Corporate Client & HR Portal

| Portal | Planned frontend work |
| --- | --- |
| HR / Client | Employee enrollment drafts, dependent additions, plan roster census, aggregate health utilization, and benefits communications |
| Insurance Partner | Portfolio views, underwriter risk review, claim documentation, loss ratios, and renewal preparation |

## Pulse intelligence and cross-portal workflows

Pulse computes role-specific operational briefings from current state: Member Pulse tracks required receipts, card downloads, and care updates; Operations Pulse flags SLA breaches (at least three days), missing documentation, and pending reviews; Provider Pulse highlights pre-authorizations requiring clarification, SLA thresholds, and confirmed settlements. Updates propagate seamlessly across shared local storage without data duplication or loss.

## Phase 05 · Corporate benefits and insurer oversight

Workforce adds household enrollment, census correction and policy administration. Partner Intelligence adds an explicitly assigned synthetic portfolio, financial views and advisory escalation. Administrative review bridges the roles through the shared store.

## Phase 06 · Connected experience

Reviewed member corrections, coverage changes and card reissues use the shared administrative workflow. The guided presentation opens existing screens and derives progress from their records. Provider eligibility checks explicit demo relationships.

## Testing and CEO demonstration

1. Start as Provider (Willow Quay Hospital): Verify member `CC-M-1048` (Ahmed Khan) and inspect benefit limits. Click **Start Encounter** to open pre-filled encounter wizard.
2. Submit Pre-Authorization: Provider submits planned admission request with estimated charges of PKR 75,000.
3. Switch to TPA Operations: Find the request on the Pre-Authorization Desk, begin review, and request radiological imaging reports.
4. Switch back to Provider: Notice the alert on the Provider Action Desk, open the case, enter radiology clarification, and click **Send Response to TPA**.
5. Switch to TPA Operations: Approve the pre-authorization.
6. Switch to Provider: Confirm `Pre-Authorization Approved` status and download demo authorization letter.
7. Switch to Member: Notice `Approved` status reflected in MyCare timeline with downloadable letter.
8. Provider Claims Submission: Provider prepares an itemized invoice for PKR 12,000 with line items and submits claim.
9. TPA Review & Settlement: TPA reviewer approves PKR 12,000, transitions claim through Payment Processing to Settled.
10. Provider Settlement Ledger: Provider inspects the updated financial ledger showing settled balance.
11. Facility Scoping: Switch facility to Cedarline Family Clinic and observe that Willow Quay Hospital's cases are strictly isolated.
## Member and TPA demonstration

1. From a fresh demo, create a hospital request in MyCare.
2. Switch to TPA Operations: Find `CARE-26002` in the Pre-Authorization Desk, begin review, and request additional information with a written reason.
3. Switch to Member: Notice the updated timeline in MyCare, submit the requested admission date, and observe the immediate status update.
4. Switch to TPA Operations: Approve the request; verify that Operations Pulse clears the pending issue.
5. Switch to Member: Confirm the status is `Approved` and download the generated pre-authorization letter.
6. Open Claims in MyCare: Upload receipt metadata for `CLM-26001`.
7. Switch to TPA Operations: Approve `CLM-26001` for PKR 4,000 (validating boundaries), advance through Payment Processing to Settled, and inspect the updated Financial Operations ledger.
8. Switch to Member: Confirm `CLM-26001` displays `Settled`.
