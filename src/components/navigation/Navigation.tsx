import { sections } from '../../content/lessons/sections';
import { usePresentation } from '../../state/presentation-store';

export function SectionStepper() {
  const index = usePresentation((s) => s.sectionIndex);
  const goTo = usePresentation((s) => s.goTo);
  return (
    <nav aria-label="חלקי המפגש" className="stepper">
      <ol>
        {sections.map((s, i) => (
          <li key={s.id}>
            <button
              type="button"
              className={`step ${i === index ? 'is-current' : ''} ${i < index ? 'is-past' : ''}`}
              aria-current={i === index ? 'step' : undefined}
              onClick={() => goTo(i)}
              data-testid={`nav-${s.id}`}
            >
              <span className="step-num">{s.number}</span>
              <span className="step-title">{s.shortTitle}</span>
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function TopBar() {
  const therapistMode = usePresentation((s) => s.therapistMode);
  const toggleTherapist = usePresentation((s) => s.toggleTherapistMode);
  const setRefs = usePresentation((s) => s.setReferencesOpen);
  const setGlossary = usePresentation((s) => s.setGlossaryOpen);
  return (
    <header className="topbar">
      <div className="brand">
        <span className="brand-mark" aria-hidden="true" />
        <div>
          <p className="brand-title">להבין מה קורה לפני שפועלים</p>
          <p className="brand-sub">חוויה פסיכו-חינוכית בליווי מטפלת</p>
        </div>
      </div>
      <SectionStepper />
      <div className="topbar-actions">
        <button type="button" className="ghost-btn" onClick={() => setGlossary(true)}>
          מילון מושגים
        </button>
        <button type="button" className="ghost-btn" onClick={() => setRefs(true)}>
          מקורות
        </button>
        <button
          type="button"
          className={`ghost-btn ${therapistMode ? 'is-on' : ''}`}
          aria-pressed={therapistMode}
          onClick={toggleTherapist}
          data-testid="therapist-toggle"
        >
          מצב מטפלת
        </button>
      </div>
    </header>
  );
}
