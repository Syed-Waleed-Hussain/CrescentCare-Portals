# Final QA checklist

Run `npm.cmd run typecheck` and `npm.cmd run build`. Set `PLAYWRIGHT_BUILD=1` and `PLAYWRIGHT_CHANNEL=chrome` in PowerShell, then run `npm.cmd test -- --workers=2 --timeout=120000`.

- Verify all five role entries, theme persistence, keyboard dialogs and the existing cross-role cases.
- Verify a reviewed correction and active-coverage change, a reissued card, facility eligibility, and a guide launch and exit.
- Inspect 375, 768, 1024 and 1440 px in both themes. Use the retained Playwright screenshots for the walkthrough and portal comparisons.
- Reset from a workspace footer and confirm the guide, requests, activity and versioned cards return to the seed state.
- Confirm synthetic indicators and unavailable financial figures before showing the demo.


## Final run

TypeScript and the production build passed. Chrome passed all 81 Playwright tests in 5.7 minutes, including 13 Phase 06 cases. Screenshots are in test-results/phase06-verified.
