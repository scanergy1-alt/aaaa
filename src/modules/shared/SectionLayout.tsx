import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { useCurrentSection } from '../../state/presentation-store';
import { TherapistPanel } from '../../components/explanation/TherapistPanel';
import { Citations } from '../../components/explanation/Explanation';

export function SectionLayout({ stage, children }: { stage: ReactNode; children: ReactNode }) {
  const section = useCurrentSection();
  return (
    <main className="section" id="main" aria-labelledby="section-title" data-section={section.id}>
      <motion.div className="panel" initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.35 }}>
        <header className="section-head">
          <p className="eyebrow">חלק {section.number}</p>
          <h1 id="section-title">{section.title}</h1>
          <p className="section-sub">{section.subtitle}</p>
        </header>
        <div className="panel-body">{children}</div>
        <TherapistPanel />
        <footer className="section-refs">
          <span className="muted">מקורות מרכזיים לחלק זה:</span> <Citations refs={section.refs} />
        </footer>
      </motion.div>
      <div className="stage">{stage}</div>
    </main>
  );
}

export function Tabs<T extends string>({
  tabs,
  value,
  onChange,
  label,
}: {
  tabs: { id: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div className="tabs" role="tablist" aria-label={label}>
      {tabs.map((t) => (
        <button
          key={t.id}
          type="button"
          role="tab"
          aria-selected={value === t.id}
          className={value === t.id ? 'is-on' : ''}
          onClick={() => onChange(t.id)}
          data-testid={`tab-${t.id}`}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}
