# Phase 06 product audit

| Portal | Working workflows | Read-only or incomplete |
| --- | --- | --- |
| MyCare | Wallet, approved household changes, card reissue requests, directory, care, claim receipt metadata, documents, support | Downloadable cards and letters are synthetic |
| Operations | Claims and authorization review, administrative review, ledger, intake, directory, communications | Settlement represents simulated ledger state. Contract pricing is unavailable |
| Provider | Hospital, clinic and lab switching, eligibility, encounters, authorization, claims, document metadata, settlement and facility communications | Five facilities have explicit policy relationships. Orbit Lane is unconfigured. Negotiated contracts remain unavailable |
| Workforce | Enrollment, census, retirement of active coverage via review, demographic and dependent correction, card reissue, policy and aggregate reporting | Essential is the only configured tier. Group renewal stays a demo review request |
| Partner | Assigned policy oversight, escalation, ledger and aggregate facility views | One configured insurer, loss ratio and forecasting unavailable |

## Shared records and privacy

The existing persisted MyCare store contains membership changes, request histories, and per-member card versions. For a seeded member the approved record overrides the source entry by ID. The original seed remains available to demo reset. Member-side claims, requests, documents, support and wallet are scoped to the household. Provider case changes validate the selected facility. Display filtering and local state are subject to browser control. Production needs backend authorization and tenant isolation.

A second insurer would require a second independently governed policy and claim cohort. The existing benefit lookups still use one configured policy and plan, so assigning the same cohort twice would be misleading. Requested, approved and settled amounts use the existing claim ledger. Approved outstanding is approved value minus settled value.

## Pulse rules

A high-priority unresolved operational issue continues contributing to attention after acknowledgment. Current recommendations exclude acknowledged occurrences, while role-specific history preserves the alert. Provider document guidance now derives from its assigned register. Reissued cards add a versioned positive member alert. The session comparison includes current alerts with a source timestamp newer than the prior entry for that role. It summarizes current evidence rather than reconstructing every past event.

## Performance and audit boundaries

Experience loads on its own route chunk. Existing portal lazy boundaries, bundled fonts and reduced-motion behavior remain in use. This phase added no dependency. The complete suite visits primary role routes across the desktop and mobile matrix. Form and modal coverage is targeted to the exercised workflows.

