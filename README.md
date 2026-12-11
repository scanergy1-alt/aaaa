# להבין מה קורה לפני שפועלים
**ADHD psychoeducational 3D experience – individual patient edition (therapist-led)**

Interactive Hebrew (RTL) visualization for use by a therapist during an individual session with a
12-year-old girl with ADHD. Six sections: ADHD → brain & self-regulation → urge-to-action →
lying (branching) → taking objects (branching 3D) → THE PAUSE (stop, think, choose).

It is **not** a diagnostic, assessment, or learning-management tool. It stores no data:
no accounts, no network calls, no localStorage/sessionStorage (verified by tests).

## Run
```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # static build in dist/ (relative paths – can be opened from any static host)
npm test           # Vitest: content-integrity, language safeguards, store, UI interactions
npm run e2e        # Playwright: desktop + tablet, WebGL rendering, interactions, axe a11y
```

## Therapist controls
| Action | Mouse/touch | Keyboard |
|---|---|---|
| Next / previous section | footer buttons, top stepper (skip to any section) | ← / → (RTL), PageDown / PageUp |
| Pause / resume animations | “השהיה” | Space |
| Replay current animation | “הפעלה מחדש” | – |
| Reset the visualization (camera + selections) | “איפוס תצוגה” | – |
| Simple / detailed explanations | footer toggle | D |
| Therapist notes | “מצב מטפלת” | T |
| Discussion prompts | “חשיפת שאלה” (hidden until revealed) | – |
| 3D camera | drag / pinch / wheel, or the ＋ − ⟳ ⟲ ↑ ↓ ⌂ toolbar | – |
| Reduced motion | footer checkbox (defaults to the OS setting) | – |

## Architecture
```
src/
  app/App.tsx                 shell, lazy section modules, MotionConfig
  components/                 navigation, controls, explanation (badges, citations, therapist panel), 3d (Stage, SceneFrame, SceneHtml)
  scenes/                     three.js / R3F scenes – brain, impulse-control, behavioral-scenarios, decision-making
  modules/                    one React module per section (state + layout, no clinical text)
  content/                    ALL educational text (Hebrew) + references – edit here, no 3D code needed
  state/                      Zustand stores (presentation, scene camera commands) – not persisted
  tests/                      Vitest suites
e2e/                          Playwright suite
docs/PROJECT-REPORT.md        phase report: research, claims→sources, design system, QA, open issues
```
Stack: React 19, TypeScript, Vite, three.js + React Three Fiber + Drei, Framer Motion, Zustand,
Tailwind CSS v4 (+ hand-written component CSS), Vitest + Testing Library, Playwright + axe.
GSAP was not needed (R3F frame loop + Framer Motion cover all animation) and was left out.
