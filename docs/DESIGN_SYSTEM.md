# CrescentCare design system

## Identity and composition

The crescent and spark are a compact care-and-connection symbol. The light wordmark uses white and mint on a teal tile. The dark wordmark uses ink on a mint tile. The same symbol serves as favicon and compact sidebar identity. The entry illustration places the five roles around a common center. Each role retains its accent through selection, login and its workspace.

## Typography

Manrope Variable carries headlines, headings and key numerals. DM Sans Variable is used for body copy and controls. Both are self-hosted with system sans-serif fallbacks.

| Use | Size and treatment |
| --- | --- |
| Hero | Approximately 38–80 px, weight 800, tight tracking |
| Page title | 34–61 px, weight 800 |
| Section heading | 19–32 px, weight 800 |
| Card heading | 15–18 px, weight 800 |
| Body | 16 px, 1.55 line height |
| Secondary body | 14–15 px |
| Caption | 12–13 px |
| Numeric KPI | 25–42 px, tabular figures |

## Semantic color tokens

| Token | Light | Dark |
| --- | --- | --- |
| Background | `#f6f8f7` | `#0e1822` |
| Surface | `#ffffff` | `#14232e` |
| Elevated surface | `#ffffff` | `#1a2d38` |
| Primary text | `#132638` | `#ecf5f5` |
| Secondary text | `#465d68` | `#b4c8cd` |
| Muted text | `#546b75` | `#a4bbc3` |
| Primary action | `#08736a` | `#85e1ca` |
| Primary action text | `#ffffff` | `#092923` |
| Secondary action | `#e7f2ee` | `#1e3b3e` |
| Border | `#d8e4e1` | `#304550` |
| Success | `#19694d` | `#a1ead0` |
| Warning | `#825014` | `#f3cb91` |
| Critical | `#a52c40` | `#ffb1bb` |
| Information | `#2b5e91` | `#b3dafe` |
| Focus | `#087d88` | `#7de7d8` |
| Hover | `#eff5f3` | `#1d303b` |
| Disabled | `#e5eae9` | `#293a43` |

Theme selection applies before the first paint. The browser color scheme is used until a person explicitly chooses light or dark. Both themes use tinted backgrounds with a text label for semantic statuses.

## Spacing and components

Use a 4 px base rhythm, 8–16 px inside components and 16–32 px between related blocks. Larger sections use responsive spacing. Interactive controls target a minimum 44 px height. The desktop workspace uses a collapsible sidebar and shifts to a drawer on tablets and phones.

The UI kit provides button variants, icon buttons, fields, search and select, modal and drawer, keyboard-operable tabs, segmented controls, statistic cards, data table foundation, badges, empty states, skeletons, toasts, tooltips, breadcrumbs, theme controls and section headings. The workspace shell adds role identity, role navigation and role switching. Pulse composes alert cards, explanations, priorities, next actions and history. Form and table primitives are ready for later data workflows.

## Interaction and accessibility

### MyCare Member Portal
MyCare layers a warm off-white workspace or deep ink background over the shared tokens. Its personal home uses an original crescent illustration, a single prominent care action and small household and activity views. Mint, sky, amber and rose accents identify actions and household avatars. Warning and success statuses retain the shared semantic colors. The health card uses a high-contrast navy and mint treatment in both themes and a dedicated print layout.

MyCare components include record headers, member avatars, status badges, event timelines, benefit disclosures and browser-local printable documents. The care journey uses native form controls, a visible current step, field guidance and announced validation results. The wallet reuses the shared keyboard tabs and modal.

### Phase 07 editorial system

The canvas uses porcelain `#f6f3eb` in light mode and charcoal green `#141c17` in dark mode. Paper and elevated layers use `#fffdf7` in light mode and `#202a23` and `#29342b` in dark mode. Forest and warm-white text are supported by distinct success, warning, critical and information tokens. Copper is reserved for small editorial accents with contrast.

Instrument Serif is reserved for the gateway, member display headings, briefing, employer and partner openings and the guided experience. Keep Manrope and DM Sans for dense UI. Use tabular figures for money and metrics. Rule-based lists and registers bookend or separate content with fewer outlines than cards. Featured issues use a tinted surface and a textual severity. Keep impact-focused motion short and honor reduced motion.

### CrescentCare Experience

The guided workspace uses the shared portal panel, button, badge and progress semantics. Scenario choices reflow into a single column on mobile. Verification markers use text as well as color.

### Workforce and Partner Intelligence

Workforce uses a deep evergreen hero for household and enrollment work. Partner Intelligence uses a navy hero for portfolio oversight. Both use shared layout, focus, status, and typography tokens. Census inputs reflow into a single column at narrow widths.

### TPA Operations Command Center

The same case row stacks its reference, household, status and amount on small screens. Keep status in text, and show explicit labels for requested, approved and settled amounts. The eligibility drawer uses the shared native dialog and returns focus on dismissal.

The TPA Portal presents an authoritative, elegant, and operational aesthetic designed for clarity under high case volume. It features:
- **Executive Operations Hero**: Deep teal background (`#103f46`) with mint accents (`#5bc3ad`, `#c6e8df`) and crisp typography displaying current operational health and date context.
- **Compact Operational Components**: Tabular figures in multi-metric KPI strips, operational filter bars with unified search, and compact status badges for instantaneous triage.
- **Case Review Workbenches**: Structured two-column layouts pairing case metadata, document checklists, and eligibility snapshots with chronological event timelines and internal note logs.
- **Contextual Side Drawers & Modal Dialogs**: Dedicated drawer for member policy validation and accessible dialogs with strict validation for reviewer reasons and whole-PKR financial approvals.
- **Data Density Preferences**: User-configurable Compact Case Rows (`ops-compact`) toggle for operators handling high-throughput queues.

### CrescentCare Provider Connect
Provider Connect delivers an institutional, calm, and precision-engineered healthcare operations interface built around the motto *"Less administration. More time for care."*
- **Clinical Header & Organization Selector**: Deep emerald-slate canvas (`#0f353c`) bordered by vivid mint (`#4dbfa6`), paired with an interactive facility switcher allowing instant pivoting between Hospital, Clinic, and Diagnostic Laboratory contexts.
- **Facility-Specific Workload Desks**: Specialized operational modules for inpatient admissions, outpatient consultation visits, and diagnostic test order processing.
- **Dynamic Line-Item Billing Builder**: Interactive bill composer calculating itemized service fees and enforcing strict positive PKR validation.
- **Clinical Case Workbenches**: Structured panels pairing patient demographic context, benefit limit inspection, and pre-authorization requirements with bidirectional clarification composers.
- **Visual Status Hierarchy**: High-contrast badges for cashless network participation, pre-authorization progress, missing clinical documentation, and settlement stages.

Use native controls with labels, visible focus, headings in order, and textual status indicators. Keep tooltips supplementary. Use native modal focus containment, Escape handling and focus restoration. Provide a skip link and maintain focus across page changes. Motion uses short fades, translations and state transitions, with reduced-motion support. Aim for WCAG AA text contrast and verify in both themes whenever tokens or pairings change. Test keyboard navigation and controls at the four documented viewport widths.
## Phase 08 guidance

Priority cards use surface and border tokens with Instrument Serif headings. Cora uses a local SVG with brief enter, attention and success animations. CSS disables the animation under reduced motion, and the guide provides browser-local visibility and motion controls.
