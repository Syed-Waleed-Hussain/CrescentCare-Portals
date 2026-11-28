# Phase 08 QA

## Source and commands

The repository folder has no Git metadata. The timestamped phase08-source archive contains the source and tests captured before implementation. The official functional overview DOCX was absent, so acceptance checks use the numbered Phase 08 brief.

- TypeScript and production build use npm run build.
- Browser regression uses the built app and Chrome. Playwright accepts PLAYWRIGHT_BUILD=1, PLAYWRIGHT_CHANNEL=chrome and an optional PLAYWRIGHT_PORT.
- Existing tests exercise the five role portals, CEO Experience, state sharing, privacy, themes and four viewport widths. Phase 08 tests add briefing evidence and navigation, contextual help, keyboard tour controls, companion preferences and reduced motion, the utilization ledger and HR export, two funding paths, provider intake and fixture integrity. Layout checks capture the briefing and guide at 375, 768, 1024 and 1440 px in both themes.

## Limitations

See the requirements matrix for the remaining functional requirements. Preview permissions are browser-local workflow controls. Synthetic fixture expansion is opt-in through the confirmation in Load Showcase Dataset. Production integrations, real authorizations and funds transfers are outside this frontend.

## Observed baseline

The original production snapshot passed 80 of 82 tests on the first Chrome run. Two Business layout cases exceeded the 30-second timeout under concurrent load. Both passed when rerun with a 90-second timeout. The first Phase 08 run passed 85 of 97 tests. It identified narrow Business viewport overflow, a briefing dismissal defect, stale copy assertions and a provider form remount during submission. The corrected run uses a 90-second test timeout.

## Final build and targeted verification

- TypeScript and Vite production build passed. Vite reported its advisory warning for the approximately 503 kB main chunk.
- All 17 Phase 08 tests passed on the final production build in Chrome.
- The briefing and Guide & Help Center screenshots were inspected at 375, 768, 1024 and 1440 px in light and dark. The automated checks confirmed width containment and no browser console errors in those views.
- Final screenshots are under test-results-phase08-shipping. The briefing and guide contact sheets show all eight viewport and theme combinations.
- Local CEO preview uses http://127.0.0.1:17847 while the preview process is running. Route sequence and role prerequisites are in CEO_EXPERIENCE.md.
- All 82 existing regression tests passed on the final production build in Chrome. The final regression and Phase 08 suites account for 99 distinct passing tests.
- The extended funding test confirmed that payment debits the pool balance, releases the matching unpaid commitment without changing the free funds, and publishes the same local payment reference to the Member and Provider views.
