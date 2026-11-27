# Quickstart & Validation Guide: AI Engineer Journey

**Feature**: `001-ai-engineer-journey` | **Date**: 2026-11-25

## 1. Prerequisites

- Node.js `v24+` and `npm` `v11+` (verified locally: `v24.18.0` / `11.16.0`)
- Modern evergreen browser (Chromium/Edge/Firefox/Safari) with IndexedDB enabled
- Zero external API keys, databases, or paid accounts required

---

## 2. Planned Verification Commands (Once Implemented)

```powershell
npm install
npm run typecheck      # tsc --noEmit (strict: true, noImplicitAny: true)
npm run lint           # ESLint + Next.js rules + jsx-a11y
npm run test:unit      # Vitest unit + domain + schema + component tests
npm run build          # Next.js production build check
npm run test:e2e       # Playwright browser tests (persistence across refresh, responsive layouts)
```

---

## 3. End-to-End Validation Scenarios

### Scenario A — Clean Initial State (`SC-001`)
1. Launch app in a fresh browser profile (`/`).
2. Verify Overall Core Progress = `0%`, Core Theory = `0%`, Practical = `0%`, Status counts = `0 Completed / 0 In Progress / 17 Not Started`.
3. Verify Weekly Target = `4.0h`, Actual = `0.0h`, Remaining = `4.0h`, XP = `0`, Level = `1`, Unlocked Achievements = `0`, and Analytics shows zero fabricated historical activity.

### Scenario B — Curriculum Fidelity & Theory Progress (`US-2`)
1. Open `/roadmap` and confirm `T01`–`T12` display exact workbook IDs, topics, concepts, and tools.
2. Open `T01` ("Python and code structure"), check 3 of 9 concepts, add a note, add a resource link, and log `90` minutes (`1.5h`) for today.
3. Confirm `T01` shows `In Progress` (`3/9`, `33%`), Dashboard Overall Core Progress reflects `(3/9) / 17 ≈ 2.0%`, Actual Weekly Hours = `1.5h`, Remaining = `2.5h`.

### Scenario C — Practical Independence & Anti-Fabrication (`US-3`, `SC-003`)
1. Complete all remaining concepts across `T01`–`T12` (or verify via test fixture).
2. Navigate to `/projects` and verify `P01`–`P05` all remain `Not Started` (`0%`).
3. Verify `2/3` acceptance checks on `P01` ("Backend API service") and save a GitHub URL + evidence note; confirm `P01` updates to `In Progress` (`67%`) and survives a full browser refresh (`F5`).

### Scenario D — Optional Bridges Isolation (`US-4`, `SC-003`)
1. Navigate to `/bridges`, inspect `B01`–`B04` and the "Awareness only" note.
2. Complete `100%` of `B01` ("Python refresh") without logging hours; confirm `Overall Core Progress`, `Core Theory Progress`, and `Practical Progress` remain unchanged.

### Scenario E — Anti-Duplication & Reversal in Gamification (`US-5`, `SC-004`)
1. Navigate to `/achievements` and note XP after completing a concept.
2. Uncheck and re-check the same concept 5 times; verify XP never exceeds the single-award total, and remains deducted when left unchecked (with dependent achievements reverting to locked).

### Scenario F — JSON Export, Confirmed Reset & Import Preview (`US-7`, `SC-005`)
1. Navigate to `/settings`, click **Export JSON**, and confirm a versioned backup file matching [backup-schema.json](file:///C:/Users/seq_sanu/Projects/ai-engineer-journey/specs/001-ai-engineer-journey/contracts/backup-schema.json) downloads.
2. Click **Reset Progress**, dismiss/cancel the confirmation dialog, and verify all progress remains intact.
3. Click **Reset Progress** again and confirm; verify full return to Scenario A clean state.
4. Click **Import JSON** and upload the exported file; verify the **Import Preview** displays current (`0%`) vs. backup progress and impact, confirm import, refresh the browser, and verify 100% restoration.
5. Attempt importing a malformed JSON file; verify validation error and zero corruption of current data.
