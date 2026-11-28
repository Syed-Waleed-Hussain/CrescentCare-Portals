# Synthetic data model

The core policy covers Northstar Studio members under Essential with Harbor Mutual as the assigned synthetic insurer. Claims link through member IDs and facility IDs. The TPA store owns the shared records. Member utilization, workforce reports and provider trends read from those same records.

The established seven claim IDs and two employee records remain in the starting fixtures. Showcase version 1 generates another 50 settled claims across January through October 2026. Each has a stable historical ID, assigned member, in-network facility, linked statement metadata, valid requested and approved values and a five-event status history. New transactional claim IDs exclude historical fixtures from their sequence. Showcase generation is deterministic.

Load Showcase Dataset explicitly confirms replacement of local role and work records. It preserves existing browser data until confirmed. Stored records continue to take precedence over the additive defaults used by newly introduced fields.

Utilization sums eligible approved amounts only when settled within the policy year. It excludes the daily room allowance and unpaid approvals. The household view sums person-level annual limits. Remaining entitlement is floored separately for each benefit and person. Monthly spending uses the settlement event date.
