# Claim versioning and payment lifecycle

A claim keeps the same CLM reference for its lifetime. Existing records default to version 1. Partner Admin can return a validated claim using a grouped decision with a written requirement. TPA can cancel that returned claim with a reason or create a corrected version with a validated amount and note. The previous version is marked Superseded and retains its prior amount, validation, requirement and event history. Revalidation is required before resending the new version to insurer funding. The funding guard checks the exact current approval event and validated amount.

| Claim state | Allowed actions |
| --- | --- |
| Returned | Create a corrected version in Under Review, or cancel |
| Under Review | Request information, approve a validated whole PKR amount, or reject |
| Approved | Start payment. Claims sent to funding require a recorded pool or bridge allocation first |
| Payment Processing | Record settlement or put payment on hold |
| Payment On Hold | Retry with a required reason |
| Payment Being Redone | Record settlement or put payment on hold again |
| Settled, Cancelled or Superseded | Final history |

A first attempt uses PAY-CLM-… as its reference. Retries retain the original attempt history and add -R1, -R2 and so on. The final payment reference and date appear in Member and Provider views. Holds and retries are local records. The workflow has no bank details or payment connection.
