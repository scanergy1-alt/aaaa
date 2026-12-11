import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { impulseExamples, impulseStages, pathComparisons, type PathMode } from '../../content/scenarios/impulse';
import { Callout, Citations, EvidenceBadge } from '../../components/explanation/Explanation';
import { LazyImpulseScene, SceneFrame } from '../../components/3d/SceneFrame';
import { SectionLayout, Tabs } from '../shared/SectionLayout';
import { usePresentation } from '../../state/presentation-store';

type Tab = 'stages' | 'compare';
const STEP_MS = 5000;

export default function Impulsivity() {
  const [tab, setTab] = useState<Tab>('stages');
  const [stage, setStage] = useState(0);
  const [autoplay, setAutoplay] = useState(false);
  const [stopEachStage, setStopEachStage] = useState(true);
  const [example, setExample] = useState(impulseExamples[0].id);
  const [mode, setMode] = useState<PathMode>('immediate');
  const paused = usePresentation((s) => s.paused);
  const setPaused = usePresentation((s) => s.setPaused);
  const replay = usePresentation((s) => s.replayCounter);

  // Replay → back to the first stage.
  useEffect(() => {
    setStage(0);
  }, [replay]);

  // Autoplay through the stages; optionally pause at each one for discussion.
  useEffect(() => {
    if (tab !== 'stages' || !autoplay || paused) return;
    if (stage >= impulseStages.length - 1) {
      setAutoplay(false);
      return;
    }
    const id = window.setTimeout(() => {
      setStage((s) => Math.min(impulseStages.length - 1, s + 1));
      if (stopEachStage) setPaused(true);
    }, STEP_MS);
    return () => window.clearTimeout(id);
  }, [tab, autoplay, paused, stage, stopEachStage, setPaused]);

  const current = impulseStages[stage];
  const ex = impulseExamples.find((e) => e.id === example)!;

  return (
    <SectionLayout
      stage={
        <SceneFrame
          caption="המחשה: כל נקודה היא שלב אפשרי. במציאות שלבים יכולים לקרות כמעט בו-זמנית, בסדר אחר, או לא לקרות בכלל."
        >
          <LazyImpulseScene view={tab === 'stages' ? { kind: 'stages', stage } : { kind: 'path', mode }} />
        </SceneFrame>
      }
    >
      <Tabs<Tab>
        label="תצוגה"
        value={tab}
        onChange={setTab}
        tabs={[
          { id: 'stages', label: 'שלב אחר שלב' },
          { id: 'compare', label: 'השוואת מסלולים' },
        ]}
      />

      {tab === 'stages' && (
        <div className="stack">
          <div className="chip-row" role="group" aria-label="דוגמה">
            <span className="muted small">דוגמה:</span>
            {impulseExamples.map((e) => (
              <button key={e.id} type="button" className={`chip ${example === e.id ? 'is-on' : ''}`} aria-pressed={example === e.id} onClick={() => setExample(e.id)}>
                {e.label}
              </button>
            ))}
          </div>

          <div className="stage-stepper" role="group" aria-label="שלבים">
            {impulseStages.map((s, i) => (
              <button
                key={s.id}
                type="button"
                className={`dot-step ${i === stage ? 'is-on' : ''} ${i < stage ? 'is-past' : ''}`}
                onClick={() => setStage(i)}
                aria-label={`שלב ${i + 1}: ${s.title}`}
                aria-current={i === stage ? 'step' : undefined}
                data-testid={`impulse-stage-${i}`}
              >
                {i + 1}
              </button>
            ))}
          </div>

          <div className="row-btns">
            <button type="button" className="tool-btn" onClick={() => setStage((s) => Math.max(0, s - 1))} disabled={stage === 0}>
              → שלב קודם
            </button>
            <button
              type="button"
              className="tool-btn"
              aria-pressed={autoplay && !paused}
              onClick={() => {
                if (stage >= impulseStages.length - 1) setStage(0);
                setAutoplay(true);
                setPaused(false);
              }}
              data-testid="impulse-play"
            >
              {autoplay && !paused ? 'מתקדם אוטומטית…' : '▶ הפעלה'}
            </button>
            <button type="button" className="tool-btn" onClick={() => setStage((s) => Math.min(impulseStages.length - 1, s + 1))} disabled={stage === impulseStages.length - 1} data-testid="impulse-next">
              שלב הבא ←
            </button>
            <label className="switch">
              <input type="checkbox" checked={stopEachStage} onChange={(e) => setStopEachStage(e.target.checked)} />
              <span>עצירה בכל שלב</span>
            </label>
          </div>

          <AnimatePresence mode="wait">
            <motion.article
              key={current.id}
              className="card stage-card"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25 }}
              data-testid="impulse-stage-card"
            >
              <header className="card-head">
                <h3>
                  {stage + 1}. {current.title}
                </h3>
                <EvidenceBadge kind={current.kind} />
              </header>
              <p className="example-line">
                <span className="muted">בדוגמה: </span>
                {ex.lines[stage]}
              </p>
              <dl className="facet-grid">
                <div>
                  <dt>מה אולי קורה</dt>
                  <dd>{current.happening}</dd>
                </div>
                <div>
                  <dt>מה את עשויה להרגיש</dt>
                  <dd>{current.experience}</dd>
                </div>
                <div>
                  <dt>תהליכים במוח ובחשיבה</dt>
                  <dd>{current.processes}</dd>
                </div>
                <div className="facet-practice">
                  <dt>מה אפשר לתרגל כאן</dt>
                  <dd>{current.practice}</dd>
                </div>
              </dl>
              <Citations refs={current.refs} />
            </motion.article>
          </AnimatePresence>
        </div>
      )}

      {tab === 'compare' && (
        <div className="stack">
          <div className="compare-grid" role="radiogroup" aria-label="בחירת מסלול">
            {(Object.keys(pathComparisons) as PathMode[]).map((m) => (
              <button
                key={m}
                type="button"
                role="radio"
                aria-checked={mode === m}
                className={`compare-card mode-${m} ${mode === m ? 'is-on' : ''}`}
                onClick={() => setMode(m)}
                data-testid={`path-${m}`}
              >
                <strong>{pathComparisons[m].title}</strong>
                <span>{pathComparisons[m].description}</span>
              </button>
            ))}
          </div>
          <article className="card">
            <h3>מה המחיר ומה היתרון?</h3>
            <p>{pathComparisons[mode].tradeoff}</p>
            <div className="timebar" aria-label="זמן יחסי מהדחף לפעולה">
              <span className="muted small">זמן מהדחף לפעולה (המחשה):</span>
              <div className="timebar-track">
                <div className={`timebar-fill mode-${mode}`} style={{ width: mode === 'immediate' ? '22%' : mode === 'pause' ? '70%' : '78%' }} />
              </div>
            </div>
          </article>
          <Callout tone="info" title="אין מסלול 'רע'">
            תגובה מהירה מועילה לפעמים (למשל כשצריך לזוז מהר מסכנה). המטרה היא שיהיה יותר מסלול אחד לבחור ממנו – במיוחד ברגעים שבהם יש רגש חזק או רצון גדול.
            <Citations refs={['diamond2013', 'barkley1997']} />
          </Callout>
        </div>
      )}
    </SectionLayout>
  );
}
