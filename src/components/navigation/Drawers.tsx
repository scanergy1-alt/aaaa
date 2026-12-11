import { useEffect, useRef, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { references } from '../../content/references';
import { glossary } from '../../content/glossary';
import { usePresentation } from '../../state/presentation-store';

function Drawer({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div className="scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.aside
            className="drawer"
            role="dialog"
            aria-modal="true"
            aria-label={title}
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'tween', duration: 0.25 }}
          >
            <header className="drawer-head">
              <h2>{title}</h2>
              <button ref={closeRef} type="button" className="ghost-btn" onClick={onClose}>
                סגירה
              </button>
            </header>
            <div className="drawer-body">{children}</div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

export function ReferencesDrawer() {
  const open = usePresentation((s) => s.referencesOpen);
  const focus = usePresentation((s) => s.focusRef);
  const setOpen = usePresentation((s) => s.setReferencesOpen);
  useEffect(() => {
    if (open && focus) {
      requestAnimationFrame(() => document.getElementById(`ref-${focus}`)?.scrollIntoView?.({ block: "center" }));
    }
  }, [open, focus]);
  return (
    <Drawer open={open} onClose={() => setOpen(false)} title="מקורות מדעיים">
      <p className="drawer-intro">
        כל טענה קלינית בחוויה מקושרת למקור. ממצאים קבוצתיים מתארים ממוצעים – הם לא מתארים אדם מסוים, ומתאם אינו מוכיח סיבתיות.
      </p>
      <ol className="ref-list">
        {references.map((r) => (
          <li key={r.id} id={`ref-${r.id}`} className={focus === r.id ? 'is-focus' : ''}>
            <p className="ref-cite" dir="ltr">
              {r.authors} ({r.year}). <em>{r.title}</em>. {r.source}.
              {r.url && (
                <>
                  {' '}
                  <a href={r.url} target="_blank" rel="noreferrer noopener">
                    link
                  </a>
                </>
              )}
            </p>
            <p className="ref-supports">{r.supports}</p>
          </li>
        ))}
      </ol>
    </Drawer>
  );
}

export function GlossaryDrawer() {
  const open = usePresentation((s) => s.glossaryOpen);
  const setOpen = usePresentation((s) => s.setGlossaryOpen);
  return (
    <Drawer open={open} onClose={() => setOpen(false)} title="מילון מושגים">
      <dl className="glossary">
        {glossary.map((g) => (
          <div key={g.term}>
            <dt>
              {g.term} <span dir="ltr" className="muted">{g.english}</span>
            </dt>
            <dd>{g.definition}</dd>
          </div>
        ))}
      </dl>
    </Drawer>
  );
}
