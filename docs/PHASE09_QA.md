# Phase 09 QA

The untouched production baseline passed all 99 Playwright tests in Chrome on port 17909. The complete 16-page DOCX was read and paginated read-only in Word. The source snapshot was captured before broad edits and excludes dist, node_modules and test outputs.

The main production JavaScript chunk decreased from 502.77 kB to 476.30 kB by loading the portal shell, Pulse and Guide on demand. Gzip size fell from 160.49 kB to 153.04 kB. TypeScript and production build passed. The existing Vite main-chunk advisory cleared.

The existing single-claim bridge test now checks two facts from the official pool rules. An approved bridge allocation is committed before payment. The amount owed stays zero until settlement. No browser tests were removed.

## Results

- Full production regression passed with 113 tests, including all 99 existing tests and 14 new Phase 09 tests. An earlier run found one corrected-member wallet regression. The full rerun passed after the wallet restored the primary member as its default.
- The final production rebuild and the 27-test Phase 09 and CEO recheck passed after the mobile HR table refinements. At 375 px, the table scrolls within its panel and the page has no horizontal overflow.
- Inspected rendered MyCare utilization and HR report screenshots at 375, 768, 1024 and 1440 px in both themes. The release capture checks also observed no page or console errors in those views. Contact sheets are in test-results-phase09-release.
- The local preview replied with HTTP 200 for /experience and served the final entry bundle on port 17915.
