import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { coreMessage, ifThenResponses, ifThenSituations, pauseSteps, practiceExamples } from '../../content/scenarios/pause';
import { Callout, Citations, EvidenceBadge } from '../../components/explanation/Explanation';
import { LazyPauseScene, SceneFrame } from '../../components/3d/SceneFrame';
import { SectionLayout, Tabs } from '../shared/SectionLayout';
import { usePresentation } from '../../state/presentation-store';

type Tab = 'model' | 'examples' | 'plan' | 'message';

export default function SelfRegulation() {
  const [tab, setTab] = useState<Tab>('model');
  const [step, setStep] = useState(0);
  const [exampleId, setExampleId] = useState(practiceExamples[0].id);
  const [ifPart, setIfPart] = useState<string | null>(null);
  const [thenPart, setThenPart] = useState<string | null>(null);
  const replay = usePresentation((s) => s.replayCounter);
  useEffect(() => setStep(0), [replay]);

  const s = pauseSteps[step];
  const example = practiceExamples.find((e) => e.id === exampleId)!;

  return (
    <SectionLayout
      stage={
        <SceneFrame caption={s.id === 'pause' ? 'הטבעת מתרחבת ומתכווצת לאט – אפשר לנשום איתה: שאיפה כשהיא גדלה, נשיפה כשהיא קטנה.' : 'לחיצה על אבן בוחרת שלב.'}>
          <LazyPauseScene active={step} onSelect={setStep} />
        </SceneFrame>
      }
    >
      <Tabs<Tab>
        label="נושאי החלק"
        value={tab}
        onChange={setTab}
        tabs={[
          { id: 'model', label: 'חמשת השלבים' },
          { id: 'examples', label: 'דוגמאות מהחיים' },
          { id: 'plan', label: 'תוכנית "אם… אז…"' },
          { id: 'message', label: 'לסיום' },
        ]}
      />

      <div className="pause-steps" role="group" aria-label="שלבי העצירה">
        {pauseSteps.map((p, i) => (
          <button
            key={p.id}
            type="button"
            className={`pause-step ${i === step ? 'is-on' : ''}`}
            style={{ ['--pw' as string]: p.color }}
            onClick={() => setStep(i)}
            aria-current={i === step ? 'step' : undefined}
            data-testid={`pause-step-${p.id}`}
          >
            <span className="en" dir="ltr">{p.english}</span>
            <span>{p.title}</span>
          </button>
        ))}
      </div>

      {tab === 'model' && (
        <div className="stack">
          <AnimatePresence mode="wait">
            <motion.article key={s.id} className="card" style={{ ['--pw' as string]: s.color }} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} data-testid="pause-step-card">
              <header className="card-head">
                <h3>
                  {step + 1}. {s.title} <span className="latin" dir="ltr">{s.english}</span>
                </h3>
                <EvidenceBadge kind="practice" />
              </header>
              <p>{s.description}</p>
              <p className="try-this">
                <strong>לנסות: </strong>
                {s.tryThis}
              </p>
            </motion.article>
          </AnimatePresence>
          <div className="row-btns">
            <button type="button" className="tool-btn" disabled={step === 0} onClick={() => setStep(step - 1)}>
              → שלב קודם
            </button>
            <button type="button" className="tool-btn" disabled={step === pauseSteps.length - 1} onClick={() => setStep(step + 1)} data-testid="pause-next">
              שלב הבא ←
            </button>
          </div>
          <Callout tone="info" title="על מה זה מבוסס">
            המודל הוא כלי תרגול, לא טיפול מוכח בפני עצמו. חלק מהרכיבים נשענים על מחקר: מתן שם לרגש קשור להפחתת עוצמתו (במבוגרים), ותוכניות "אם… אז…" שיפרו עצירת תגובה אצל ילדים עם ADHD במשימות מעבדה.
            <Citations refs={['lieberman2007', 'gawrilow2008', 'diamond2013']} />
          </Callout>
        </div>
      )}

      {tab === 'examples' && (
        <div className="stack">
          <div className="chip-row" role="group" aria-label="דוגמאות">
            {practiceExamples.map((e) => (
              <button key={e.id} type="button" className={`chip ${exampleId === e.id ? 'is-on' : ''}`} aria-pressed={exampleId === e.id} onClick={() => setExampleId(e.id)} data-testid={`example-${e.id}`}>
                {e.title}
              </button>
            ))}
          </div>
          <article className="card">
            <p className="situation-line">
              <span className="muted">המצב: </span>
              {example.situation}
            </p>
            <ol className="example-steps">
              {example.steps.map((line, i) => (
                <li key={i} className={i === step ? 'is-on' : ''} style={{ ['--pw' as string]: pauseSteps[i].color }}>
                  <button type="button" onClick={() => setStep(i)}>
                    <strong>{pauseSteps[i].title}</strong>
                    <span>{line}</span>
                  </button>
                </li>
              ))}
            </ol>
          </article>
        </div>
      )}

      {tab === 'plan' && (
        <div className="stack">
          <p className="lead">בונות יחד משפט אחד לתרגול. שום דבר כאן לא נשמר – אפשר לרשום על דף ולקחת הביתה.</p>
          <fieldset className="builder">
            <legend>אם…</legend>
            <div className="chip-row">
              {ifThenSituations.map((x) => (
                <button key={x} type="button" className={`chip ${ifPart === x ? 'is-on' : ''}`} aria-pressed={ifPart === x} onClick={() => setIfPart(x)}>
                  {x}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset className="builder">
            <legend>אז…</legend>
            <div className="chip-row">
              {ifThenResponses.map((x) => (
                <button key={x} type="button" className={`chip ${thenPart === x ? 'is-on' : ''}`} aria-pressed={thenPart === x} onClick={() => setThenPart(x)}>
                  {x}
                </button>
              ))}
            </div>
          </fieldset>
          <div className="plan-result" aria-live="polite" data-testid="plan-result">
            {ifPart && thenPart ? (
              <p>
                <strong>אם</strong> {ifPart}, <strong>אז</strong> {thenPart}.
              </p>
            ) : (
              <p className="muted">בחרי חלק "אם" וחלק "אז".</p>
            )}
          </div>
          <button
            type="button"
            className="link-btn"
            onClick={() => {
              setIfPart(null);
              setThenPart(null);
            }}
          >
            ניקוי
          </button>
        </div>
      )}

      {tab === 'message' && (
        <div className="stack">
          <article className="card core-message" data-testid="core-message">
            <h3>{coreMessage.title}</h3>
            {coreMessage.lines.map((l) => (
              <p key={l}>{l}</p>
            ))}
          </article>
          <Callout tone="care" title="מיומנויות, לא מבחן">
            {coreMessage.practiceNote}
          </Callout>
        </div>
      )}
    </SectionLayout>
  );
}
