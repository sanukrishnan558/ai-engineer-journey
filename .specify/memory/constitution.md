<!--
Sync Impact Report:
- Version change: 1.0.0 -> 2.0.0
- Modified / Restructured Principles (5-principle draft -> 10-principle AI Engineer Journey constitution):
  - I. Visual Excellence, Responsive UX & Accessibility (WCAG 2.1 AA) -> Split into:
    - I. User Experience First
    - VIII. Accessibility & Inclusive Design
    - X. Craftsmanship & Visual Quality
  - II. Strict, Maintainable TypeScript & Component Modularity -> III. Modular Architecture & Clean TypeScript
  - III. Progress Integrity & Deterministic Metrics (Anti-Fabrication) -> Split into:
    - II. Accurate Progress (Anti-Fabrication)
    - V. Progress Transparency & Activity Traceability
  - IV. Test-First & Automated Verification -> VII. Testability & Automated Verification
  - V. Synthetic Data Foundation & Zero Paid API Dependencies -> IX. Minimal Dependencies & Zero Paid AI/API Lock-In
  - Added: IV. Learning-Focused Curriculum Separation
  - Added: VI. Privacy First & Local-First Storage
- Modified Sections:
  - Technical Constraints & Data Architecture -> Technical Standards & Data Architecture
  - Development Workflow & Quality Gates (updated to reference all 10 principles)
- Removed Sections:
  - None
- Follow-up TODOs:
  - None
-->

# AI Engineer Journey Constitution

## Core Principles

### I. User Experience First
- The application MUST prioritize a visually engaging, intuitive, and responsive dashboard experience across desktop, tablet, and mobile viewports (>= 320px).
- Information hierarchy, navigation flows, and interactive controls MUST minimize cognitive friction so the learner can immediately inspect current progress and resume study.
- Layouts MUST adapt cleanly across breakpoints without horizontal overflow, clipped controls, or broken grids.
*Rationale*: A personal learning tool succeeds only when the interface feels effortless, motivating, and inviting to return to daily.

### II. Accurate Progress (Anti-Fabrication)
- The system MUST NEVER fabricate, simulate, randomize, or artificially inflate learning activity, completion percentages, streaks, achievements, or mastery statistics.
- All computed progress states MUST remain zeroed or unstarted until genuine, recorded learner actions occur.
- Placeholder or sample curriculum definitions MUST remain strictly separated from user progress state so catalog data is never mistaken for completed work.
*Rationale*: Fabricated metrics destroy learner trust and render personal progress tracking meaningless.

### III. Modular Architecture & Clean TypeScript
- All application code MUST be written in strict TypeScript (`strict: true`, `noImplicitAny: true`); the `any` type is forbidden, and untyped inputs MUST be validated via `unknown` and explicit type guards or schemas.
- UI components MUST be modular, single-responsibility, and reusable, cleanly separating presentation from domain logic, progress calculations, and persistence adapters.
- Shared domain types, curriculum schemas, and calculation utilities MUST reside in well-structured modules with zero circular dependencies.
*Rationale*: Clean module boundaries and strict static typing keep the codebase predictable, refactorable, and resilient as new learning views are added.

### IV. Learning-Focused Curriculum Separation
- Curriculum models and UI views MUST explicitly distinguish between **Theory** (conceptual study), **Practical Projects** (hands-on implementation), and **Optional Prerequisite Bridges** (foundational catch-up modules).
- Optional prerequisite bridges MUST NOT block core track completion or distort mandatory progress calculations unless the learner explicitly opts to include or track them.
- Each learning item MUST clearly advertise its category, completion criteria, and role in the AI engineering progression path.
*Rationale*: Keeping conceptual study, applied building, and optional remediation distinct prevents confusion and supports focused, self-paced mastery.

### V. Progress Transparency & Activity Traceability
- Every displayed completion metric, milestone badge, streak counter, and summary chart MUST be deterministically derived from and directly traceable to concrete, timestamped user activity records.
- Learners MUST be able to inspect how any aggregate percentage or milestone status was calculated from underlying completed items or logged sessions.
- Metric derivation functions MUST be pure and deterministic: identical activity histories MUST always produce identical progress outputs.
*Rationale*: Transparent, auditable calculations ensure the learner can verify every statistic and trust the integrity of their learning record.

### VI. Privacy First & Local-First Storage
- Personal learning progress, notes, and activity logs MUST be stored locally on the user's device initially (e.g., browser LocalStorage or IndexedDB) without requiring remote accounts or cloud sync.
- The application MUST NEVER expose, transmit, log, or embed credentials, API secrets, or personal user data to external endpoints or browser console outputs.
- Data export and reset controls SHOULD allow the user full ownership and portability over their local learning records.
*Rationale*: A personal progress application handles private study habits and goals; local-first storage guarantees ownership and zero unintended data exposure.

### VII. Testability & Automated Verification
- Domain logic, progress aggregation algorithms, curriculum parsers, and state transitions MUST have comprehensive automated unit tests covering nominal, boundary, and empty/edge cases.
- Core user journeys—including dashboard rendering, activity logging, item completion toggles, category filtering (theory/projects/bridges), and persistence round-trips—MUST be verified with automated integration and UI tests.
- Components and services MUST avoid tight coupling to unmockable globals or hidden side effects so they remain deterministically testable.
*Rationale*: Rigorous unit, integration, and UI tests safeguard metric accuracy and prevent regressions across iterative design refinements.

### VIII. Accessibility & Inclusive Design
- Every interactive element MUST support full keyboard navigation with clear, visible focus indicators and logical tab ordering.
- Text and UI controls MUST meet WCAG 2.1 AA readability and contrast standards (at least 4.5:1 for normal text and 3:1 for large text and essential graphical indicators).
- Semantic HTML landmarks, labels, and ARIA attributes MUST be used consistently alongside responsive layouts so assistive technologies can navigate all views accurately.
*Rationale*: Accessible design ensures usability across devices, input methods, and visual environments without sacrificing aesthetic polish.

### IX. Minimal Dependencies & Zero Paid AI/API Lock-In
- The initial version MUST operate 100% self-contained with zero paid APIs, zero external AI service calls, and zero commercial subscription requirements.
- Third-party packages MUST be kept minimal, purpose-justified, and free of bloated transitive dependency trees.
- Persistence and curriculum data access MUST sit behind clean interfaces so optional future integrations can be added without rewriting core UI or domain modules.
*Rationale*: Eliminating paid services and unnecessary dependencies ensures zero-cost execution, offline reliability, and long-term maintainability.

### X. Craftsmanship & Visual Quality
- Interactions, transitions, empty states, and micro-feedback MUST feel intentional, smooth, and cohesive rather than generic or cluttered.
- Visualizations (such as progress rings, skill breakdowns, and activity timelines) MUST convey meaningful, scannable insights derived from real progress data rather than decorative noise.
- Design tokens—typography, spacing, color palette, and elevation—MUST be applied consistently across every screen and component.
*Rationale*: High visual craft elevates a personal dashboard into a premium daily companion that reinforces sustained learning momentum.

## Technical Standards & Data Architecture

- **TypeScript & Frontend Stack**: Strict TypeScript SPA/web application using modular UI components, centralized design tokens, and schema-validated local data models.
- **Local Persistence Layer**: Client-side storage (LocalStorage/IndexedDB) wrapped in typed repository interfaces with explicit schema versioning and corruption-safe fallback handling.
- **Performance Budget**: Initial local load MUST feel instantaneous with sub-second first meaningful paint, and UI interactions/charts MUST target smooth 60 FPS rendering.
- **Curriculum Representation**: Structured local curriculum definitions cleanly separating Theory, Practical Projects, and Optional Prerequisite Bridges with stable item identifiers for durable progress mapping.

## Development Workflow & Quality Gates

- **Static & Type Safety Gate**: Every change MUST pass `tsc --noEmit` and project linting with zero type errors, zero `any` usages, and zero unresolved warnings.
- **Test & Traceability Gate**: Changes to progress logic, persistence, or interactive UI MUST include passing unit, integration, and UI tests proving deterministic, non-fabricated metric behavior.
- **Accessibility & Responsiveness Gate**: UI changes MUST verify keyboard navigation, contrast compliance, and responsive behavior across mobile, tablet, and desktop breakpoints.
- **Spec-Driven Discipline**: Features MUST follow the Spec Kit workflow (specify -> plan -> tasks -> implement) with explicit compliance checks against Principles I–X before implementation.

## Governance

- **Authority & Precedence**: This constitution defines the binding engineering, UX, data-integrity, and architectural standards for **AI Engineer Journey** and supersedes informal preferences or ad-hoc shortcuts.
- **Amendment Procedure**: Any amendment MUST be documented with clear rationale, impact analysis on existing specifications or modules, and a corresponding semantic version increment.
- **Versioning Policy**: This constitution follows Semantic Versioning (`MAJOR.MINOR.PATCH`):
  - **MAJOR**: Breaking redefinitions, removals, or relaxations of core principles or non-negotiable standards.
  - **MINOR**: Addition of new principles, sections, or substantive expansions to standards and quality gates.
  - **PATCH**: Clarifications, wording improvements, or typographical fixes that preserve existing semantics.
- **Compliance Review**: Every specification, technical plan, task breakdown, and code review MUST verify adherence to all ten core principles; any intentional exception MUST be explicitly documented and justified.

**Version**: 2.0.0 | **Ratified**: 2026-11-24 | **Last Amended**: 2026-11-25
