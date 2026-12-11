import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { factors, repairSteps, takingPathways, takingSituation, type FactorId } from '../../content/scenarios/taking-objects';
import { Callout, Citations, Expandable } from '../../components/explanation/Explanation';
import { LazyVignetteScene, SceneFrame } from '../../components/3d/SceneFrame';
import { SectionLayout, Tabs } from '../shared/SectionLayout';
import { palette } from '../../styles/tokens';

type Tab = 'pathways' | 'distinguish' | 'repair';

const DISTINCTIONS = [
  { title: 'לרצות', text: 'רצון הוא תחושה. מותר לרצות כל דבר – זה לא עושה אותך רעה.', color: palette.blue },
  { title: 'דחף', text: 'משיכה חזקה לפעול עכשיו. הדחף עולה ויורד, גם אם לא עושים כלום.', color: palette.amber },
  { title: 'החלטה', text: 'הבחירה מה לעשות – לפעמים מהירה מאוד, לפעמים מתוכננת.', color: palette.lilac },
  { title: 'פעולה', text: 'מה שבאמת קרה. על הפעולה לוקחים אחריות – וגם אותה אפשר לתקן.', color: palette.teal },
];

const OTHER_BUBBLE: Record<string, string | null> = { ask: 'בטח, רק תחזירי בסוף ההפסקה', };

export default function TakingObjects() {
  const [tab, setTab] = useState<Tab>('pathways');
  const [pathwayId, setPathwayId] = useState<string | null>(null);
  const [focusFactor, setFocusFactor] = useState<FactorId | null>(null);
  const p = takingPathways.find((x) => x.id === pathwayId) ?? null;

  return (
    <SectionLayout
      stage={
        <SceneFrame caption="המחשה בלבד. אותה פעולה חיצונית יכולה לנבוע מסיבות שונות מאוד.">
          <LazyVignetteScene
            variant="taking"
            label="כיתה: שולחן עם אוזניות, ילדה, חברות, מבוגרת ונועה"
            animation={p?.animation ?? null}
            aura={p ? palette.lilac : null}
            bubble={p ? { text: p.innerVoice, kind: 'thought' } : { text: '"אני ממש רוצה אוזניות כאלה…"', kind: 'thought' }}
            otherBubble={p ? OTHER_BUBBLE[p.id] ?? null : null}
          />
        </SceneFrame>
      }
    >
      <Tabs<Tab>
        label="נושאי החלק"
        value={tab}
        onChange={setTab}
        tabs={[
          { id: 'pathways', label: 'מסלולים אפשריים' },
          { id: 'distinguish', label: 'רצון, דחף, החלטה, פעולה' },
          { id: 'repair', label: 'מה עושים אחרי' },
        ]}
      />

      {tab === 'pathways' && (
        <div className="stack">
          <article className="card situation">
            <h3>{takingSituation.title}</h3>
            <p>{takingSituation.text}</p>
          </article>
          <div className="pathway-grid" role="radiogroup" aria-label="מסלולים">
            {takingPathways.map((x) => (
              <button
                key={x.id}
                type="button"
                role="radio"
                aria-checked={pathwayId === x.id}
                className={`pathway ${pathwayId === x.id ? 'is-on' : ''}`}
                style={{ ['--pw' as string]: palette.blue }}
                onClick={() => setPathwayId(x.id)}
                data-testid={`taking-${x.id}`}
              >
                <span className="pw-letter">{x.letter}</span>
                <span className="pw-title">{x.title}</span>
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            {p && (
              <motion.article key={p.id} className="card" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} data-testid="taking-detail">
                <h3>
                  {p.letter}. {p.title}
                </h3>
                <p>{p.description}</p>
                <p className="inner-voice">{p.innerVoice}</p>
                <div className="factor-row" aria-label="גורמים בולטים במסלול זה">
                  <span className="muted small">גורמים בולטים כאן:</span>
                  {p.activeFactors.map((f) => (
                    <button key={f} type="button" className={`chip small ${focusFactor === f ? 'is-on' : ''}`} onClick={() => setFocusFactor(focusFactor === f ? null : f)} aria-pressed={focusFactor === f}>
                      {factors[f].name}
                    </button>
                  ))}
                </div>
                {focusFactor && <p className="factor-desc">{factors[focusFactor].description}</p>}
                <dl className="facet-grid two">
                  <div>
                    <dt>תוצאות אפשריות</dt>
                    <dd>{p.consequences}</dd>
                  </div>
                  <div className="facet-practice">
                    <dt>{p.tone === 'skill' ? 'למה זה עוזר' : 'מה אפשר לעשות'}</dt>
                    <dd>{p.repairOrNext}</dd>
                  </div>
                </dl>
                <Citations refs={p.refs} />
              </motion.article>
            )}
          </AnimatePresence>

          <Expandable label="כל הגורמים שכדאי לחקור">
            <ul className="factor-list">
              {(Object.keys(factors) as FactorId[]).map((f) => (
                <li key={f}>
                  <strong>{factors[f].name}: </strong>
                  {factors[f].description}
                </li>
              ))}
            </ul>
          </Expandable>
          <Callout tone="info" title="חשוב לדעת">
            לקיחת חפצים בלי רשות אינה סימפטום של ADHD. לפעמים אימפולסיביות משחקת תפקיד, ולפעמים הסיבות אחרות לגמרי – רגש, השפעה חברתית או החלטה מתוכננת.
            <Citations refs={['faraone2021', 'dsm5tr']} />
          </Callout>
        </div>
      )}

      {tab === 'distinguish' && (
        <div className="stack">
          <ol className="chain">
            {DISTINCTIONS.map((d, i) => (
              <li key={d.title} style={{ ['--pw' as string]: d.color }}>
                <span className="chain-num">{i + 1}</span>
                <div>
                  <strong>{d.title}</strong>
                  <p>{d.text}</p>
                </div>
              </li>
            ))}
          </ol>
          <Callout tone="care" title="הרווח בין השלבים">
            בין "לרצות" לבין "לפעול" יש כמה צעדים. כל צעד הוא הזדמנות לעצור. ככל שמתרגלים, קל יותר למצוא את הרווח הזה – אבל אף אחת לא מצליחה בכל פעם.
          </Callout>
        </div>
      )}

      {tab === 'repair' && (
        <div className="stack">
          <ol className="repair-steps">
            {repairSteps.map((r, i) => (
              <li key={r.title}>
                <span className="chain-num">{i + 1}</span>
                <div>
                  <strong>{r.title}</strong>
                  <p>{r.text}</p>
                </div>
              </li>
            ))}
          </ol>
          <Callout tone="care" title="אחריות בלי בושה">
            "עשיתי טעות ואני מתקנת" שונה מאוד מ"אני רעה". התחושה הראשונה עוזרת לתקן ולשנות; השנייה גורמת לרצות להסתתר.
            <Citations refs={['tangney2007']} />
          </Callout>
        </div>
      )}
    </SectionLayout>
  );
}
