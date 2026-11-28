# CrescentCare Phase 07 visual transformation

## Design direction

Porcelain, forest, soft sage and copper create a warmer family of surfaces. Dark mode pairs charcoal green with warm-white text and graduated elevation. Instrument Serif is bundled for expressive headlines. DM Sans remains the interface face, and Manrope remains in use for compact operational headings.

- Gateway uses an editorial display headline, separated primary and secondary actions, and a quiet ecosystem illustration.
- MyCare uses an engraved motif and a tactile wallet preview. The home uses an icon shortcut strip, a featured briefing, and household and activity registers. The wallet, coverage, provider and claim screens treat actions, details and amounts as distinct information layers.
- Daily Briefing gives one issue a featured surface. Supporting items use compact ruled rows, while quieter positive entries keep their visible labels. Existing acknowledgments, dismissals, evidence, destinations and history remain available.
- Operations uses a sober heading and a tinted metric register. Provider uses a focused facility header. Workforce uses a sage editorial welcome. Partner places its claim distribution beside portfolio and oversight panels. Experience uses a serif opening and a guided step with a visible accent.
- Cards and navigation use finer outlines. Keyboard focus is explicit. Buttons and links continue to use native semantics. The existing reduced-motion configuration also applies to the new CSS interaction transitions.

## References and dependencies

Reviewed the public [MotionSites gallery](https://motionsites.ai/) and [MCP setup page](https://motionsites.ai/mcp). No MotionSites connector was available. Reviewed [React Bits Blur Text](https://reactbits.dev/text-animations/blur-text) and its [source license](https://github.com/DavidHDev/react-bits/blob/main/LICENSE.md). The design uses the project's existing Motion runtime and native CSS. No React Bits components or MotionSites assets were installed. The locally bundled Instrument Serif font uses the SIL Open Font License.

## Verification

The baseline screenshot and test output lives under `test-results/phase07-before`. The redesign run writes to `test-results/phase07-after`. The matrix covers 375, 768, 1024 and 1440 px in both themes. The visual audit and regression suite serve different purposes. They check composition and rendering, and workflow behavior, respectively.


Seven representative foreground and background token pairings per theme were checked using sRGB relative luminance. The minimum observed ratio was 5.00:1 in light mode and 7.15:1 in dark mode. These checks apply to the selected pairs and do not constitute a whole-product WCAG certification.

The source snapshot is located beside the active Frontends directory. It contains the pre-redesign source, documentation, test code and package manifests. It excludes installed packages, build output, test output and secrets.

Local preview: run npm.cmd run dev from Frontends, then open http://127.0.0.1:5173/. The guided experience is at /experience and the member demo entry is at /demo/member.

## Final run

The baseline passed 81 tests. The final TypeScript check and Vite build passed. The final Chrome suite passed all 82 tests in 4.2 minutes. The extra test checks the mobile navigation breakpoint, reduced-motion keyboard disclosure and wallet navigation. The final screenshots and eight before/after contact sheets are in test-results/phase07-verified. At 1024 px, longer alert text and action labels still wrap in the two-column briefing. The screenshot audit and selected contrast checks do not cover every intermediate width or interactive state.
