# Partner claims pool

The established escalation remains advisory. A TPA reviewer may send an assigned, validated Approved claim into the insurer funding queue. Once sent, that claim requires funding before payment processing. Legacy cases outside this workflow retain their existing payment path.

| Funding state | Available transition | Identity |
| --- | --- | --- |
| Pending Review | Propose | Partner Reviewer |
| Pending Approval | Approve or reject | Partner Admin |
| Pending Approval | Withdraw | Partner Reviewer |
| Pending Review | Fund directly or request bridge | Partner Admin |
| Bridge Requested | Approve or reject bridge | Finance Head |
| Bridge Cleared | Allocate funds | Partner Admin |
| Pool Funded or Bridge Funded | Record payment processing and settlement in the claim case | TPA Operations |

Partner Viewer and Portal Administrator can inspect records. Each mutation checks the current actor, state, claim amount and current validation event. Rejection requires five characters and bridge request requires ten. Proposal and bridge history use stable decision references. The reviewer and checker use separate fictional identities.

The fictional pool starts at PKR 50,000. Balance equals starting pool less paid pool-funded claims. Available equals balance less outstanding pool commitments. Settlement removes an unpaid reservation and debits the balance by the same amount. Bridge-funded allocations contribute to the amount owed to CrescentCare. Bridge requests require inadequate available pool funds.

Members and providers see the underlying claim stages. Approved means TPA validation has completed, Payment Processing means settlement preparation, and Settled means payment was recorded locally. Funding status is presented separately inside the operations and partner workspaces. The preview supports single-claim funding records. Browser permission checks are workflow controls.
