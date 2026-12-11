import { motion } from 'framer-motion';
import { sections } from '../../content/lessons/sections';
import { usePresentation } from '../../state/presentation-store';

export function Cover() {
  const start = usePresentation((s) => s.start);
  const goTo = usePresentation((s) => s.goTo);
  return (
    <main className="cover" id="main">
      <motion.div className="cover-inner" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <p className="eyebrow">מפגש משותף · מטפלת ומטופלת</p>
        <h1>להבין מה קורה לפני שפועלים</h1>
        <p className="cover-lead">
          נחקור יחד איך המוח מכוון קשב, מה קורה בין דחף לפעולה, ולמה לפעמים קשה לעצור. המטרה היא להבין – לא לשפוט.
        </p>
        <blockquote className="core-quote">
          ההתנהגות שלך לא מגדירה מי את. כשמבינים מה קורה לפני פעולה, אפשר ללמוד דרכים חדשות להגיב.
        </blockquote>
        <button type="button" className="nav-btn primary big" onClick={start} data-testid="start">
          מתחילות
        </button>
        <ol className="cover-sections">
          {sections.map((s, i) => (
            <li key={s.id}>
              <button type="button" onClick={() => goTo(i)}>
                <span className="step-num">{s.number}</span> {s.title}
              </button>
            </li>
          ))}
        </ol>
        <p className="disclaimer">
          כלי להמחשה בליווי מטפלת. אינו כלי אבחון או הערכה, ואינו שומר מידע אישי. התוכן מבוסס על ספרות מדעית; מטאפורות מסומנות ככאלה.
        </p>
      </motion.div>
    </main>
  );
}
