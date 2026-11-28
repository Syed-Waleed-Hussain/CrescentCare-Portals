# Cross-portal demo

1. Open Ahmed's employee profile in Workforce. Add a synthetic child, preview and save the draft, then submit through Enrollment.
2. In TPA Administrative Reviews, start review and either request information or approve. After approval, open the child's card in MyCare. Before approval, the household excludes the draft.
3. Upload the Census template in Workforce and correct worksheet row 3 to 2021-02-28. Preview, save and submit. Open the same batch in TPA.
4. In TPA Claims, open CLM-26002 and escalate it. In Partner Pulse open the assigned escalation and request clarification. In TPA Administrative Reviews record a response. Record the insurer outcome and return to the claim.
5. Approve the claim in TPA and verify the shared approved value changes the Partner financial ledger.

The MyCare store owns the new administrative requests and approved roster additions. Older stored data receives defaults for absent fields through the existing top-level persistence merge. The demo reset restores the baseline roster and clears administrative requests. Browser-local role selection scopes the UI. Shared storage remains editable by the local browser operator.

## Verification

From the project root, run `npm.cmd run typecheck` and `npm.cmd run build`. Set `PLAYWRIGHT_BUILD=1` and `PLAYWRIGHT_CHANNEL=chrome` in PowerShell, then run `npm.cmd test -- --workers=2 --timeout=120000`. The Phase 05 suite adds 11 tests covering the enrollment and escalation handoffs, portfolio values and the responsive route matrix. It retains the 57 previous cases, with HR and partner entry assertions updated for their working routes.

## Provider source audit

Provider Connect has tested facility switching, eligibility lookup, encounters, authorization clarification, claims and settlement, and communication privacy. Eligibility and payment are browser-local simulations. Future targeted work should cover configurable contract terms, facility-to-policy entitlements and scoped document access beyond the synthetic UI.

## Phase 06 demo rehearsal

Start the guided walkthrough at `/experience`. Use the [guide](CEO_EXPERIENCE.md) for scenario navigation and restart behavior.

Rehearse one dependent case, one census correction and one complete escalation with a freshly reset browser. Prepare the synthetic workbook and use one browser session for all five roles. Validate the partner totals after the TPA decision and demonstrate both themes on the presentation display.

## Phase 08 workflows

Provider hospital intake records patient and admission details and attachment metadata together. TPA Operations opens the same authorization reference and sees the admission context. Member timelines continue to show status and selected public messages.

After TPA validation, Send for insurer funding opens the separate claim decision workflow. The partner may propose or allocate funds. Finance Head can approve an insufficient-pool bridge request through TPA Operations. Insurer allocation clears the case for TPA settlement, which updates member and provider claim views.

See [Partner claims pool](PARTNER_CLAIMS_POOL.md) for the transition table.

## Phase 09 workflows

MyCare reimbursement carries the policy, enrolled patient, eligible benefit, amount and document metadata into the shared claims register. Operations validates the same reference. Only settled claims feed the matching policy ledger.

An insurer reviewer can send grouped decisions through a separate checker. For a bridge request, Finance Head decides the whole request, then Partner Admin selects the funded subset. Taken-off and unselected claims return to pending review. A written insurer return lets Operations cancel the case or create a corrected version. Review and funding guard the current version. Payment holds and retries append to the existing payment record before settlement.
