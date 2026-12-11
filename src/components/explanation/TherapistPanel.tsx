import { AnimatePresence, motion } from 'framer-motion';
import { useCurrentSection, usePresentation } from '../../state/presentation-store';

/**
 * Therapist-only guidance and discussion prompts. Shown locally only;
 * nothing typed or revealed here is stored anywhere.
 */
const EMPTY: number[] = [];

export function TherapistPanel() {
  const section = useCurrentSection();
  const therapistMode = usePresentation((s) => s.therapistMode);
  const revealed = usePresentation((s) => s.revealedPrompts[section.id] ?? EMPTY);
  const reveal = usePresentation((s) => s.revealPrompt);
  const hide = usePresentation((s) => s.hidePrompts);

  return (
    <div className="therapist-zone">
      <section className="prompts" aria-labelledby="prompts-title">
        <div className="prompts-head">
          <h3 id="prompts-title">שאלות לשיחה</h3>
          {revealed.length > 0 && (
            <button type="button" className="link-btn" onClick={() => hide(section.id)}>
              הסתרת השאלות
            </button>
          )}
        </div>
        <ol className="prompt-list">
          {section.discussionPrompts.map((p, i) => {
            const shown = revealed.includes(i);
            return (
              <li key={i}>
                {shown ? (
                  <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="prompt-text">
                    {p}
                  </motion.p>
                ) : (
                  <button type="button" className="prompt-reveal" onClick={() => reveal(section.id, i)}>
                    חשיפת שאלה {i + 1}
                  </button>
                )}
              </li>
            );
          })}
        </ol>
      </section>

      <AnimatePresence>
        {therapistMode && (
          <motion.section
            className="therapist-notes"
            aria-label="הערות למטפלת"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
          >
            <h3>
              <span aria-hidden="true">✎</span> הערות למטפלת
            </h3>
            <ul>
              {section.therapistNotes.map((n, i) => (
                <li key={i}>{n}</li>
              ))}
            </ul>
            <p className="privacy-note">מוצג מקומית בלבד. האפליקציה אינה שומרת מידע על המטופלת.</p>
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
}
