# MyCare multi policy model

Northstar Studio previews three contracts. Essential hospitalization retains the established CC-POL-26018 ID and its historical outpatient and laboratory benefits. Outpatient Plus CC-POL-26021 covers Ahmed, Sara and Ayaan under benefit-specific household limits. Parents Essential CC-POL-26024 covers Farah and Kamal under individual hospitalization limits. Policy periods and benefit amounts are defined in src/data/policies.ts.

Existing records without a policyId resolve to Essential. Supplemental policies use an explicit enrollment list and derive a distinct health card number per enrolled person. The policy in a direct URL controls that view. The last policy selected in MyCare persists across supported routes. Detailed claims resolve their own policy even if the user has selected another one.

Only settled, positive approved amounts inside the contract's policy year contribute to utilization. Payment date is used when present and the settlement timeline supplies the date for older records. Daily room limits are excluded from annual totals. Individual limits are floored per person and benefit. The OPD household limit is applied once even while viewing one person's spending.

My Claims validates that the patient is active on the selected contract and that the benefit belongs to it. A reimbursement stores typed document labels, format and size, with a stable submission reference. File names and contents are kept out of browser storage. Downloads are metadata summaries. The existing care request, card reissue and enrollment flows retain their original policy rules.

Load Showcase Dataset adds 22 deterministic supplemental reimbursement records across January through November 2026. It retains the existing historical reference format and stable baseline IDs. With 50 prior showcase claims and seven starting claims, the opt-in dataset contains 79 claims. Existing saved browser records take precedence until the user explicitly confirms replacement.
