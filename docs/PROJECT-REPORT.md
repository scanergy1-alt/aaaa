# Project report – ADHD psychoeducational 3D experience

Status per phase, scientific basis, and known limitations. This report is for the clinician / reviewer.

## Phase 1 – Research & architecture ✅
### Scientific claims and sources
Every clinical statement in `src/content` carries `refs`; a test fails if any reference id is missing or unknown.
Each statement is also tagged **מבוסס מחקר** (science), **מטאפורה** (metaphor), **ראיות לא חד-משמעיות** (uncertain) or **מיומנות לתרגול** (practice).

| Claim in the app | Sources | Strength / caveat shown to user |
|---|---|---|
| ADHD is a neurodevelopmental condition, diagnosed by professionals, not by apps or scans | AAP 2019, DSM-5-TR, NICE NG87, CDC, Faraone 2021 | Strong |
| ADHD is not laziness, low intelligence, poor parenting | Faraone 2021 consensus | Strong |
| Group-level delay in cortical maturation | Shaw 2007 | Stated as *average group finding*, not about an individual |
| Brain differences are small; cannot diagnose from a scan | Hoogman 2017 | Strong |
| Executive functions: inhibition, working memory, flexibility | Diamond 2013, Miyake 2000 | Strong |
| EF deficits on average, not in every person | Willcutt 2005, Nigg 2005 | Strong; heterogeneity stressed |
| Inhibition as central (theory) | Barkley 1997, Nigg 2001 | Labelled as an influential **theory**, not proven |
| Delay/reward pathway | Sonuga-Barke 2005 | Model |
| Stopping relies on a network (rIFG, pre-SMA, basal ganglia), not one region | Aron et al. 2014 | Strong; role of rIFG debated – said so |
| Large-scale networks (executive, salience, default mode) | Menon 2011, Castellanos & Proal 2012 | DMN findings marked **uncertain** |
| Dopamine/norepinephrine modulate PFC; ADHD ≠ "dopamine deficiency" | Arnsten 2009, Faraone 2021 | Explicit myth-busting |
| Emotion dysregulation common in some, not all | Shaw 2014 | Stated with "חלק מהאנשים" |
| Lying is common developmentally, has many functions | Talwar & Lee 2008 | Not presented as an ADHD symptom |
| Punitive environments increase concealment | Talwar & Lee 2011 | Natural experiment; therapist note suggests parent discussion |
| Guilt → repair; shame → concealment | Tangney et al. 2007 | Basis for "responsibility without shame" |
| Affect labeling lowers emotional intensity | Lieberman 2007 | Marked as adult study |
| If-then plans improve response inhibition in ADHD | Gawrilow & Gollwitzer 2008 | Marked as **lab-task** finding |

**What the app deliberately does not claim:** that ADHD causes lying or taking objects; that any single region controls behavior; that the PAUSE model is a validated treatment; that any simulation measures anything about the patient. Tests (`src/tests/content.test.ts`) guard against labelling words (e.g. "שקרנית", "גנבת", "אין לך שליטה") and causal "ADHD גורם…" phrasing.

### Design system
Dark, calm "midnight slate" palette (`src/styles/tokens.ts`), one accent per concept (teal = regulation/skills, amber = urge/stopping, lilac = cognition/emotion, blue = attention), never used as a good/bad code. Typography: Frank Ruhl Libre (display) + Heebo (body), self-hosted. No flashing, no sound, slow ambient motion only, full reduced-motion mode.

## Phase 2 – Visual prototype ✅
- Procedural 3D brain (`scenes/brain/anatomy.ts`): two hemispheres with noise-sculpted gyri, central and lateral fissures, cerebellum with folia, brainstem, deep structures (basal ganglia, thalamus, amygdala, insula, ACC/PCC arcs). Surface regions are classified per vertex and highlight on click/hover.
- Anatomical ↔ simplified (explicitly labelled metaphor) view; "show deep structures" toggle.
- Navigation, presentation controls, accessible camera toolbar, Hebrew RTL verified.

## Phase 3 – Core clinical visualizations ✅
- **Impulsivity:** 7-stage horseshoe model with travelling signal, autoplay with optional auto-pause at every stage, 3 everyday examples, four facets per stage; path comparison (immediate / pause / alternative) with distinct animated routes and a time bar.
- **Lying:** branching scenario A–G, 3D vignette with emotion aura and thought/speech bubbles; facets thought → emotion → motivation → consequences (short/long) → alternative; "is this related to impulsivity?" note per pathway.
- **Taking objects:** 3D classroom with choreographed outcomes for pathways A–F, qualitative factor chips (no scores), want/urge/decision/action chain, repair steps.
- **THE PAUSE:** five 3D stones, breathing ring for PAUSE, six real-life examples mapped to the five steps, if-then plan builder (nothing saved), closing core message.

## Phase 4 – Integration ✅
Therapist notes and hidden discussion prompts for every section, citation chips opening a references drawer, glossary, section-level key sources.

## Phase 5 – Testing & review ✅ (automated) / ⚠ (clinical)
- `npm test`: 99 tests – content integrity, reference coverage, language safeguards, store, UI interactions for all six sections.
- `npm run e2e`: 18 tests on desktop (1440×900) and tablet (iPad Pro 11 landscape) – every 3D scene renders non-blank, controls (next/prev/pause/replay/reset/zoom) work, 3D click-to-select works, all scenario branches open, reduced motion respected, no web storage used, **no serious/critical axe violations**, no console/page errors.
- Portrait tablet layout checked manually (scene pinned on top, panel scrolls).

## Open items / uncertainties
1. **Clinical & language review is still required.** Hebrew text was written carefully for age 12 but should be reviewed by a Hebrew-speaking clinician before use with the patient.
2. The brain is a procedural approximation, not an atlas; lobe borders are simplified (stated in-app).
3. 3D was tested in headless Chromium with software WebGL; real-device testing on the therapist's actual tablet (Safari/iPadOS) has not been done.
4. Three.js bundle is ~940 kB (≈250 kB gzip) – loads once, lazily, but first open on slow networks takes a few seconds.
5. Reference metadata was compiled from knowledge of the literature; DOIs/links should be spot-checked by the reviewer.
6. Screen readers get text equivalents (region list, stage steppers) but the 3D canvas itself is only described by an aria-label.
