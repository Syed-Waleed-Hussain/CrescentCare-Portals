# CrescentCare

CrescentCare is a frontend prototype for one connected healthcare experience. Five demo workspaces share the same interface, navigation, and CrescentCare Pulse briefing.
## Live Preview:

https://crescentcare-portals.vercel.app/


## Run locally

Install Node.js 20.19+ or 22.12+ and npm. From this folder, run:

```sh
npm ci
npm run dev
```

Open [http://127.0.0.1:5173/](http://127.0.0.1:5173/). Dependencies are downloaded during installation. The app runs without external requests once installed. Fonts are bundled locally.

## Explore the demo

1. Choose HR / Client, Insurance Partner, TPA Operations, Member, or Provider from the entry page.
2. Confirm the role and enter its demo workspace. CrescentCare Pulse opens immediately.
3. As Member, choose **Go to MyCare Home**. Open a family health card, check benefits, filter the fictional provider directory, or create a guided care request.
4. Expand a Pulse alert to inspect its evidence. Acknowledge or dismiss it to move it to History.
5. Enter TPA Operations and open Operations Home. Search for the same case reference, review the request, then switch to MyCare to see the decision and timeline.
6. Use the role switcher to open another briefing. The footer reset restores demo data and clears local activity. Theme preference is stored separately.

Phase 01 established the shared gateway, demo sessions, dual themes and Pulse. Phase 02 added the full MyCare Member journey with a wallet, coverage, household, directory, care requests, claims, documents, support and preferences. Phase 03 delivered the premium TPA Operations Command Center, connecting pre-authorization queues, claims operations, member eligibility lookup, provider network management, financial ledger reconciliation, reports, audit history, and bidirectional cross-portal workflows with MyCare. Phase 04 adds CrescentCare Provider Connect for hospitals, clinics, and diagnostic laboratories with facility organization switching, browser-local eligibility checks, patient encounters, pre-authorization requests, itemized claim billing, settlement tracking, and privacy-preserving TPA communications. All records and transactions are synthetic and browser-local. Page visibility follows the selected role for demonstration purposes.

## Phase 05

Workforce and Partner Intelligence share the TPA administrative review queue and claim ledger.

- [Workforce guide](docs/HR_CLIENT_PORTAL.md)
- [Partner guide](docs/INSURANCE_PARTNER_PORTAL.md)
- [Cross-portal demo](docs/CROSS_PORTAL_WORKFLOWS.md)

## Phase 06

Launch the guided demo at `/experience`. It follows shared records through the existing portals. See the [CEO Experience guide](docs/CEO_EXPERIENCE.md) and [product audit](docs/PHASE06_PRODUCT_AUDIT.md).

## Verify

```sh
npm run typecheck
npm run build
npx playwright install chromium
$env:PLAYWRIGHT_CHANNEL='chrome'; npm test
```

To run tests with Google Chrome on Windows, use `$env:PLAYWRIGHT_CHANNEL='chrome'; npm test` in PowerShell. Playwright starts or reuses Vite on port 5173. The layout tests save screenshots under `test-results/`.

- [Design system](docs/DESIGN_SYSTEM.md)
- [Frontend roadmap](docs/FRONTEND_ROADMAP.md)
- [MyCare Member Portal](docs/MEMBER_PORTAL.md)
- [TPA Operations Command Center](docs/TPA_PORTAL.md)
- [Provider Connect Portal](docs/PROVIDER_PORTAL.md)
## Phase 08 preview

Enter a role at /demo/member, /demo/hr, /demo/provider, /demo/operations or /demo/insurance. The workspace opens its Priority Briefing first. Use the role workspace’s Guide & Help Center, Preview Environment link and My Priorities controls to explore.

See [the requirements matrix](docs/PHASE08_REQUIREMENTS_MATRIX.md) and [Phase 08 QA](docs/PHASE08_QA.md) for coverage and limitations.

## Phase 09

See [official requirements verification](docs/PHASE09_REQUIREMENTS_VERIFICATION.md), [multi-policy model](docs/MULTI_POLICY_MODEL.md), [partner funding workflows](docs/PARTNER_FUNDING_WORKFLOWS.md), [claim versioning](docs/CLAIM_VERSIONING.md) and [QA results](docs/PHASE09_QA.md).
