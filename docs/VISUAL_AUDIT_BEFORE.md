# CrescentCare visual audit before Phase 07

Reviewed production Chrome captures in both themes. The existing Playwright screenshot matrix covers 375, 768, 1024 and 1440 px. The first set of comparisons used the Phase 06 matrices, followed by a fresh baseline run under `test-results/phase07-before`.

| Surface | Observed issue | Source |
| --- | --- | --- |
| Gateway | The navy gradient, grid and orbit dominate the page. The two opening actions touch on desktop. Equal-width portal boxes give MyCare almost the same visual weight as the other roles. | `styles.css` hero, orbit and role grid |
| Workspace shell | The 246 px sidebar occupies nearly a quarter of the 1024 px viewport. The boxed role identity, heavy active background and bold links compete with the main heading. | `workspace.css` desktop sidebar and navigation |
| MyCare home | The welcome, shortcuts, family, briefing and support all use rounded surfaces. The flat shortcut cards resemble an admin dashboard, and the card experience starts behind a generic button. | `Home.tsx`, `mycare.css` |
| Pulse | Status banner and session comparison each consume a full panel before the first action. Alert and positive update use matching surfaces. Each alert stacks explanation and action on separate lines, even where width is available. The separate recommended actions panel repeats the same destinations. | `Pulse.tsx`, `workspace.css` |
| Wallet | The navy rectangle and concentric decoration echo the gateway. On mobile, the card controls form a long column and the reissue action adds a nested outlined panel. | `Coverage.tsx`, `mycare.css` |
| Claims | At 375 px the repeated outlines and deep row padding make scanning a short register laborious. The long approved-amount line takes width from the member and provider labels. | `Claims.tsx`, `mycare.css` |
| TPA and Provider | Dark hero blocks and equal-weight metric cells look closely related despite different tasks. Provider's facility selector has a clear purpose worth preserving. | `operations.css`, `provider.css` |
| Workforce and Partner | Both homepages start with the same banner and two pairs of boxed panels. Different background hues do most of the work of distinguishing employers from insurers. | `Business.tsx`, `business.css` |
| CEO Experience | Selection, steps and detail are readable. Their treatment echoes the generic operational cards and gives the main scenario and active step similar visual weight. | `Experience.tsx`, `experience.css` |

The redesign retains the accessible route and action structure while changing hierarchy, surface weight, typography and information composition. This audit records observed design problems. It does not assert an accessibility conformance baseline.

