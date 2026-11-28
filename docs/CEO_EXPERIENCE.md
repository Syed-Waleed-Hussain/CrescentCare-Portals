# CrescentCare Experience

Start at `/experience` or choose **Guided CEO experience** on the gateway.

1. **Employee & family coverage.** Add a dependent in Workforce, submit it, approve in Operations, and show the new card in MyCare.
2. **Cashless care.** Submit a planned admission for Willow Quay Hospital, inspect the provider case, record a TPA decision, and return to the member timeline.
3. **Claim and settlement.** Submit a synthetic Willow Quay claim for the MyCare household, record the simulated settlement in TPA and inspect Provider, Member and Partner views.
4. **Insurer escalation.** Flag CLM-26002, request clarification, respond from TPA and record the advisory outcome.

Use **Return to guided experience** after each action. The guide derives completed transactions from existing record events. Inspection steps are marked after opening the linked screen. Restart repositions the walkthrough and preserves demo transactions. Exit returns to the current portal. To restore seeded data, use **Reset demo session** and confirm the shared reset.

For the jury, start with MyCare and a card, continue with the family enrollment walkthrough, then present the escalation or the settlement walkthrough. Use the chart and ledger to finish on shared records.

## Phase 08 walkthrough

1. Open /experience and choose Employee & family coverage. Follow HR submission, TPA review and the member view in sequence.
2. Enter /demo/member. Open the top recommendation for CLM-26001, inspect its receipt requirement, then use Help for contextual guidance.
3. Open /portal/member/utilization. Compare household and individual settled balances.
4. Enter /demo/hr. Open /portal/hr/analytics and /portal/hr/reports, then select an export type.
5. Enter /demo/provider with Willow Quay Hospital. Open /portal/provider/authorizations/new and submit a fictional admission using the on-screen lookup example. Inspect the new reference in TPA Operations.
6. Enter /demo/operations. Open /portal/operations/claims/CLM-26004 and select Send for insurer funding.
7. Enter /demo/insurance and open /portal/insurance/funding. Propose under Partner Reviewer, switch to Partner Admin and approve. The reservation appears in the pool totals.
8. Return to Operations and process settlement. Reopen the partner pool to inspect the paid amount, then open the linked member and provider claim timelines.

### Preview route index

| Workspace | Role entry | Feature routes |
| --- | --- | --- |
| MyCare | /demo/member | /portal/member/claims/CLM-26001, /portal/member/utilization |
| Workforce | /demo/hr | /portal/hr/analytics, /portal/hr/reports |
| Provider | /demo/provider | /portal/provider/authorizations/new, /portal/provider/analytics, /portal/provider/settlements |
| TPA Operations | /demo/operations | /portal/operations/claims/CLM-26004, /portal/operations/bridge |
| Insurance Partner | /demo/insurance | /portal/insurance/funding, /portal/insurance/finance |
| All roles | Enter the selected workspace | /portal/{role}/pulse, /portal/{role}/guide, /portal/{role}/about |

Open the role-entry route before using a feature route for that role. For bridge funding, use a validated claim above the current free pool balance. The Partner Admin requests bridge funding, the Finance Head reviews it at /portal/operations/bridge, and the Partner Admin allocates it before Operations records settlement.

## Phase 09 continuation

1. Open /experience for the original end-to-end journeys. To show policy utilization history in a fresh preview, enter a role and use Load Showcase Dataset. Confirm replacement only if this browser origin can discard its existing local records.
2. Enter /demo/member and follow the top priority to CLM-26001. Open /portal/member/utilization and select Outpatient Plus, then Parents hospitalization. Return to /portal/member/claims, select Parents hospitalization, and preview a reimbursement with an Invoice and a Prescription.
3. Enter /demo/hr and open /portal/hr/reports. Choose Insured persons and Parents hospitalization. Search for Farah, clear the filters and download the current report. Open /portal/hr/analytics for policy totals.
4. Enter /demo/provider, use Willow Quay Hospital, and open /portal/provider/reports. Open the Pre-Auth Claims tab and follow CARE-26001. For new authorization intake, open /portal/provider/authorizations/new.
5. Enter /demo/operations and open /portal/operations/claims/CLM-26004. Send the approved claim for insurer funding. To demonstrate a second selection, approve CLM-26002 for PKR 7,000 from Under Review, then send it for funding.
6. Enter /demo/insurance and open /portal/insurance/funding as Partner Reviewer. Select both cases and propose Pool approval. Switch to Partner Admin and approve the group. The combined PKR 37,000 is reserved.
7. Return to /portal/operations/claims/CLM-26004. Start payment, place it on hold with a reason, retry with a note and record settlement. Open /portal/member/claims/CLM-26004 or /portal/provider/settlements under the matching role to confirm the retry reference. Reopen /portal/insurance/funding to see the paid and committed amounts.

### Bridge variant

Use this variant after the pool walkthrough, with PKR 13,000 free. Submit a new Parents hospitalization reimbursement for PKR 25,000, record approval in Operations for that amount, then send it for insurer funding. Partner Admin selects the claim in Grouped decisions, chooses Bridge funding and enters a reason of at least ten characters. Enter Operations and open /portal/operations/bridge, switch to Finance Head and approve the request. Return to the Partner Admin funding desk, select the claim in the approval dialog and confirm. Record payment in Operations and compare the bridge allocation and amount owed before and after settlement.

The local Phase 09 walkthrough starts at http://127.0.0.1:17915/experience while the preview process is running.
