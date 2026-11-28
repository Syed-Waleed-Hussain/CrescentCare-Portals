# MyCare by CrescentCare

MyCare is the flagship Member workspace in the CrescentCare frontend demo. Enter as Member, then choose **Go to MyCare Home** from the first-login briefing. All people, providers, plan decisions and records are synthetic.

## Screen map

Paths are relative to `/portal/member`.

| Screen | Route | Main actions |
| --- | --- | --- |
| MyCare Home | `/` | See coverage, household, recent activity and the next Pulse action |
| My Health Card | `/card` | Switch household cards, inspect, expand, copy or print to PDF |
| My Coverage | `/coverage` | Select a family member, inspect limits and download a summary |
| My Family | `/family` | Select a family member, open their card or request a correction |
| Find Care | `/find-care` and `/find-care/:id` | Combine filters, save favorites and start from a provider |
| I Need Care | `/need-care` and `/need-care/:id` | Resume a draft, submit and view confirmation |
| My Care Requests | `/requests` and `/requests/:id` | Follow events and open a linked claim or demo authorization letter |
| My Claims | `/claims` and `/claims/:id` | Filter claims, inspect chronology or attach sample receipt metadata |
| My Documents | `/documents` | Filter by category and household member, then open cards or download summaries |
| Support Center | `/support` | Search help, submit a demo ticket and review ticket history |
| Profile and Settings | `/settings` | Review demo identity, change theme and adjust home display |
| Your Care Briefing | `/pulse` | Open record-specific recommendations, explanations and alert history |

## Shared records

`memberTypes.ts` defines Member, Dependent, Policy, Plan, Provider, CareRequest, PreAuthorization, Claim, ClaimEvent, Document, SupportTicket and Notification. Stable identifiers link the Essential policy to fictional employer Northstar Studio and four household members. Each seeded claim has a household member and provider. One seeded admission has an associated pre-authorization and letter.

`memberData.ts` contains policy and provider reference data, deterministic record seeds, reusable selectors and formatting. The persisted MyCare Zustand store manages claims, care requests, documents, support tickets, draft progress, favorites and display preferences. Demo reset restores the seed and clears Pulse history. Theme preference remains available across role changes and resets.

## Workflows

**Care request.** Select the household member and type of care, choose a provider for an admission, visit or test, review benefits, confirm the demo checklist, and submit. Reimbursement adds a sample amount and creates a submitted claim linked to its care request. Refreshing or navigating away preserves the draft. Selecting another provider from its details asks before replacing a draft.

**Claims.** The seed includes Submitted, Under Review, More Information Required, Approved, Rejected, Payment Processing and Settled. On the seeded receipt request, upload stores a generic label, media format and byte count. The browser discards the original filename and does not persist file contents. The claim enters Under Review and adds timestamped trail entries. Future review decisions belong to the simulated authorized roles.

**Support.** Claim and household shortcuts prefill the ticket. Dependent additions and corrections enter local review history. Existing household coverage stays in force according to its synthetic policy dates.

**Documents.** Downloads are labeled plain-text synthetic summaries. Health cards use browser printing or Save as PDF. Their QR payload is a fixed demo message.

## Pulse rules

- Active member status and policy dates produce a coverage update.
- A claim with an open receipt requirement produces a warning linked to its claim detail. Adding receipt metadata removes the active occurrence. Acknowledged or dismissed alerts remain in history.
- Submitted care requests and the seeded pre-authorization produce record-specific updates.
- A policy within 30 days of expiry generates an informational reminder. Rules run against **26 November 2026**, the fixed coverage snapshot used for the demo. New local actions store their browser event timestamp.
- Occurrence IDs include policy period, missing-document request time, or care status and event time. Acknowledging an alert suppresses that occurrence from Current while open issues still contribute to the briefing status.

## Verify locally

Run `npm ci`, `npm run dev`, `npm run typecheck` and `npm run build`. For Chromium, run `npx playwright install chromium` and `npm test`. To use installed Chrome in PowerShell, set `$env:PLAYWRIGHT_CHANNEL='chrome'` before running `npm test`. The regression suite exercises all five roles. Member tests cover record mutations, persistence and rendered layouts in light and dark themes at 375, 768, 1024 and 1440 px.

## Demo limits and Phase 03

The UI is a browser-local prototype. It provides sample coverage terms and statuses with no live balances, facility availability, medical decisions, insurer processing or support response. Role visibility is a presentation filter. Use only synthetic form inputs and files.

Phase 03 should connect Provider submission review and TPA triage to the shared CareRequest, Claim and ClaimEvent records. Add explicit demo transition permissions and end-to-end tests. Use purpose-specific views for HR enrollment and insurer portfolio summaries.
