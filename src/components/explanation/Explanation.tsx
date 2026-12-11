import { useId, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { EvidenceKind, Leveled, Topic } from '../../content/types';
import { referenceById } from '../../content/references';
import { usePresentation } from '../../state/presentation-store';

const KIND_LABEL: Record<EvidenceKind, { label: string; icon: string }> = {
  science: { label: 'מבוסס מחקר', icon: '◆' },
  metaphor: { label: 'מטאפורה להמחשה', icon: '◇' },
  uncertain: { label: 'הראיות עדיין לא חד-משמעיות', icon: '◐' },
  practice: { label: 'מיומנות לתרגול', icon: '●' },
};

export function EvidenceBadge({ kind }: { kind: EvidenceKind }) {
  const k = KIND_LABEL[kind];
  return (
    <span className={`badge badge-${kind}`} data-kind={kind}>
      <span aria-hidden="true">{k.icon}</span> {k.label}
    </span>
  );
}

function shortCite(id: string) {
  const r = referenceById[id];
  if (!r) return id;
  const first = r.authors.split(',')[0].replace(/\(.*\)/, '').trim();
  return `${first} ${String(r.year).slice(0, 4)}`;
}

export function Citations({ refs }: { refs: string[] }) {
  const open = usePresentation((s) => s.setReferencesOpen);
  if (!refs.length) return null;
  return (
    <span className="citations" dir="ltr">
      {refs.map((id) => (
        <button
          key={id}
          type="button"
          className="cite"
          onClick={() => open(true, id)}
          title={referenceById[id]?.title}
          aria-label={`מקור: ${shortCite(id)}`}
        >
          {shortCite(id)}
        </button>
      ))}
    </span>
  );
}

export function LeveledText({ text, className }: { text: Leveled; className?: string }) {
  const detail = usePresentation((s) => s.detail);
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.p
        key={detail}
        className={className}
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -4 }}
        transition={{ duration: 0.2 }}
      >
        {text[detail]}
      </motion.p>
    </AnimatePresence>
  );
}

export function Expandable({
  label,
  children,
  defaultOpen = false,
}: {
  label: string;
  children: ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();
  return (
    <div className="expandable">
      <button type="button" className="expandable-trigger" aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)}>
        <span aria-hidden="true" className="chev">{open ? '−' : '+'}</span>
        {label}
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={id}
            className="expandable-body"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22 }}
          >
            <div className="expandable-inner">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function TopicCard({ topic, compact = false }: { topic: Topic; compact?: boolean }) {
  return (
    <article className={`card ${compact ? 'card-compact' : ''}`}>
      <header className="card-head">
        <h3>{topic.title}</h3>
        <EvidenceBadge kind={topic.kind} />
      </header>
      <LeveledText text={topic.body} />
      {topic.science && (
        <Expandable label="הסבר מדעי מורחב">
          <p>{topic.science}</p>
        </Expandable>
      )}
      <Citations refs={topic.refs} />
    </article>
  );
}

export function Callout({ tone = 'info', title, children }: { tone?: 'info' | 'care' | 'caution'; title: string; children: ReactNode }) {
  return (
    <aside className={`callout callout-${tone}`}>
      <strong>{title}</strong>
      <div>{children}</div>
    </aside>
  );
}
