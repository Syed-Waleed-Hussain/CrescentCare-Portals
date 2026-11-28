# CrescentCare Workforce

Open the HR demo role to enter Workforce Health Pulse. Workforce Home surfaces policy dates, approved roster counts, enrollment activity and recommended actions.

| Route under /portal/hr | Purpose |
| --- | --- |
| /employees and /employees/:id | Search by name or ID, filter by department, and open a household enrollment request |
| /families and /cards | Inspect enrolled relationships and draft card requests |
| /enrollment and /enrollment/:id | Preview and save an enrollment draft, submit it and respond to TPA clarification |
| /census | Download the template, edit invalid rows, preview and save the batch |
| /benefits and /policies | Inspect plan limits and policy dates, and draft a renewal |
| /analytics and /reports | View administrative aggregates and export a group policy summary |
| /communications and /settings | Draft administrative messages and change display density |

TPA reviews Submitted requests and can request information, approve or reject from Under Review. Approval revalidates IDs, dates, ages, employee linkage and the configured Essential plan. It adds approved members and card metadata together. Employee demographic edits and cancellation of active coverage are outside this implementation.

Import accepts synthetic XLSX worksheets with the template headers, up to 256 KB and 100 data rows. The template deliberately includes an invalid DOB for the correction walkthrough. Raw workbook bytes stay in memory. Saving the draft retains validated synthetic enrollment fields in the browser.

