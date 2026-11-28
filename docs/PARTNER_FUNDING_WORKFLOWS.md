# Partner funding workflows

Open /portal/insurance/funding after Operations validates a claim and sends it for insurer funding from its claim detail. Grouped decisions are available to Partner Reviewer and Partner Admin. The existing single-claim path remains available for claims outside active groups.

1. Reviewers select current, eligible claims and propose pool approval, bridge funding or return. A proposal records claim IDs, current approval-event references, total, pool, proposer and audit history.
2. Partner Admin checks the proposal. Rejection requires five characters, and withdrawal is available to the proposer. Both return claims to pending review. The preview uses separate reviewer and checker identities.
3. Pool approval reserves the selected sum in a single update. The pool amount is checked when proposing and again at approval. Free balance is the pool balance less approved unpaid commitments. The pool balance falls when a pool claim settles.
4. A bridge reason requires ten characters and the selected total must exceed free funds. The approved proposal or direct decision creates an independently referenced request.
5. Finance Head decides the whole request at /portal/operations/bridge. Rejection releases every claim back to review. Approval enables the Partner Admin to allocate a subset once. Selected claims go to Finance and the rest return to pending review.
6. Partner Admin can release a bridge allocation while the claim is Approved. Once payment starts, release is blocked. Bridge allocations awaiting payment and amounts owed after payment are displayed separately.

All mutating actions check the workspace identity and current claim validation. The same claim cannot participate in multiple active transactions. Grouped actions and their case updates persist together in the browser. Insurer scope is enforced by policy assignment to the configured Harbor Mutual portfolio. The viewer and Portal Administrator remain read-only in this release. Multiple configurable insurers and pools and an editable administration area remain open. Browser checks simulate workflow permissions.
