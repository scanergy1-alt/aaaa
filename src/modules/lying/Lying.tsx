import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { lyingPathways, lyingSituation, truthHelpers } from '../../content/scenarios/lying';
import { Callout, Citations } from '../../components/explanation/Explanation';
import { LazyVignetteScene, SceneFrame } from '../../components/3d/SceneFrame';
import { SectionLayout } from '../shared/SectionLayout';
import { usePresentation } from '../../state/presentation-store';

const FACETS = [
  { key: 'thought', label: 'מחשבה אפשרית' },
  { key: 'emotion', label: 'רגש אפשרי' },
  { key: 'motivation', label: 'מה ההתנהגות מנסה להשיג' },
  { key: 'consequences', label: 'תוצאות אפשריות' },
  { key: 'alternative', label: 'תגובה אחרת לתרגול' },
] as const;

export default function Lying() {
  const [revealed, setRevealed] = useState(false);
  const [pathwayId, setPathwayId] = useState<string | null>(null);
  const [facet, setFacet] = useState(0);
  const replay = usePresentation((s) => s.replayCounter);
  useEffect(() => {
    setFacet(0);
  }, [replay]);

  const p = lyingPathways.find((x) => x.id === pathwayId) ?? null;
  const facetKey = FACETS[facet].key;

  const bubble = !revealed
    ? null
    : !p
      ? { text: 'כן, סיימתי.', kind: 'speech' as const }
      : facetKey === 'alternative'
        ? { text: p.alternative, kind: 'speech' as const }
        : { text: p.thought, kind: 'thought' as const };

  return (
    <SectionLayout
      stage={
        <SceneFrame caption="סצנה מומחשת. הדמויות מופשטות בכוונה – הן לא מייצגות אדם מסוים.">
          <LazyVignetteScene
            variant="lying"
            label="חדר: ילדה ליד שולחן עם טאבלט ומחברת, ומבוגרת בפתח הדלת"
            aura={p ? p.color : null}
            bubble={bubble}
            otherBubble="סיימת את שיעורי הבית?"
          />
        </SceneFrame>
      }
    >
      <div className="stack">
        <article className="card situation">
          <h3>{lyingSituation.title}</h3>
          <p>{lyingSituation.text}</p>
          {!revealed ? (
            <button type="button" className="tool-btn" onClick={() => setRevealed(true)} data-testid="lying-reveal">
              מה היא עונה?
            </button>
          ) : (
            <p className="answer">{lyingSituation.answer}</p>
          )}
        </article>

        {revealed && (
          <>
            <p className="lead">
              אותה תשובה בדיוק יכולה לצאת מסיבות שונות מאוד. בואי נחקור כמה אפשרויות – בלי להחליט מראש מה נכון.
            </p>
            <div className="pathway-grid" role="radiogroup" aria-label="סיבות אפשריות">
              {lyingPathways.map((x) => (
                <button
                  key={x.id}
                  type="button"
                  role="radio"
                  aria-checked={pathwayId === x.id}
                  className={`pathway ${pathwayId === x.id ? 'is-on' : ''}`}
                  style={{ ['--pw' as string]: x.color }}
                  onClick={() => {
                    setPathwayId(x.id);
                    setFacet(0);
                  }}
                  data-testid={`lying-${x.id}`}
                >
                  <span className="pw-letter">{x.letter}</span>
                  <span className="pw-title">{x.title}</span>
                </button>
              ))}
            </div>
          </>
        )}

        <AnimatePresence mode="wait">
          {p && (
            <motion.article
              key={p.id}
              className="card pathway-card"
              style={{ ['--pw' as string]: p.color }}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              data-testid="lying-detail"
            >
              <header className="card-head">
                <h3>
                  {p.letter}. {p.title}
                </h3>
              </header>
              <div className="facet-tabs" role="tablist" aria-label="היבטים">
                {FACETS.map((f, i) => (
                  <button key={f.key} type="button" role="tab" aria-selected={facet === i} className={facet === i ? 'is-on' : ''} onClick={() => setFacet(i)}>
                    {f.label}
                  </button>
                ))}
              </div>
              <div className="facet-body" aria-live="polite">
                {facetKey === 'consequences' ? (
                  <dl className="facet-grid two">
                    <div>
                      <dt>מיד</dt>
                      <dd>{p.shortTerm}</dd>
                    </div>
                    <div>
                      <dt>בהמשך</dt>
                      <dd>{p.longTerm}</dd>
                    </div>
                  </dl>
                ) : (
                  <p className={facetKey === 'alternative' ? 'alt-line' : ''}>{p[facetKey]}</p>
                )}
              </div>
              <div className="row-btns">
                <button type="button" className="tool-btn" disabled={facet === 0} onClick={() => setFacet((f) => f - 1)}>
                  → הקודם
                </button>
                <button type="button" className="tool-btn" disabled={facet === FACETS.length - 1} onClick={() => setFacet((f) => f + 1)} data-testid="lying-next-facet">
                  הבא ←
                </button>
              </div>
              <p className="impulsivity-note">
                <strong>האם זה קשור לאימפולסיביות? </strong>
                {p.impulsivityLink}
              </p>
              <Citations refs={p.refs} />
            </motion.article>
          )}
        </AnimatePresence>

        <Callout tone="care" title="מה מקל על אמירת אמת">
          <ul className="tight">
            {truthHelpers.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          <p className="small muted">
            מחקר מצא שילדים מסתירים יותר כשהעונש הצפוי חמור, ופחות כשהסביבה בטוחה ומתקנת.
          </p>
          <Citations refs={['talwar2011', 'tangney2007']} />
        </Callout>
        <Callout tone="info" title="חשוב לדעת">
          אמירת אי-אמת היא דבר שכיח אצל ילדים ומבוגרים, ואינה סימפטום של ADHD. היא גם לא מגדירה מי את – היא אומרת שהיה רגע קשה, ושאפשר ללמוד דרך אחרת להתמודד איתו.
        </Callout>
      </div>
    </SectionLayout>
  );
}
