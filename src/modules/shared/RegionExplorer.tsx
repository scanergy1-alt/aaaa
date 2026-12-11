import { regions, regionById, type RegionId } from '../../content/explanations/brain-regions';
import { Citations, EvidenceBadge, LeveledText } from '../../components/explanation/Explanation';
import type { BrainView } from '../../scenes/brain/BrainModel';

export function ViewSwitch({
  view,
  setView,
  showDeep,
  setShowDeep,
}: {
  view: BrainView;
  setView: (v: BrainView) => void;
  showDeep: boolean;
  setShowDeep: (d: boolean) => void;
}) {
  return (
    <div className="view-switch">
      <div className="segmented small" role="radiogroup" aria-label="סוג תצוגה">
        <button type="button" role="radio" aria-checked={view === 'anatomical'} className={view === 'anatomical' ? 'is-on' : ''} onClick={() => setView('anatomical')} data-testid="view-anatomical">
          תצוגה אנטומית
        </button>
        <button type="button" role="radio" aria-checked={view === 'simplified'} className={view === 'simplified' ? 'is-on' : ''} onClick={() => setView('simplified')} data-testid="view-simplified">
          תצוגה מפושטת
        </button>
      </div>
      {view === 'anatomical' && (
        <label className="switch">
          <input type="checkbox" checked={showDeep} onChange={(e) => setShowDeep(e.target.checked)} data-testid="show-deep" />
          <span>הצגת מבנים פנימיים</span>
        </label>
      )}
    </div>
  );
}

export function RegionList({
  selected,
  onSelect,
  ids,
}: {
  selected: RegionId | null;
  onSelect: (id: RegionId | null) => void;
  ids?: RegionId[];
}) {
  const list = ids ? regions.filter((r) => ids.includes(r.id)) : regions;
  return (
    <div className="chip-row" role="group" aria-label="בחירת אזור במוח">
      {list.map((r) => (
        <button
          key={r.id}
          type="button"
          className={`chip ${selected === r.id ? 'is-on' : ''}`}
          aria-pressed={selected === r.id}
          onClick={() => onSelect(selected === r.id ? null : r.id)}
          data-testid={`region-${r.id}`}
        >
          {r.name}
        </button>
      ))}
    </div>
  );
}

export function RegionInfo({ id }: { id: RegionId | null }) {
  if (!id) {
    return (
      <p className="hint">
        <span aria-hidden="true">☝</span> אפשר ללחוץ על אזור במודל, או לבחור מהרשימה. גוררים כדי לסובב, וצובטים או גוללים כדי להתקרב.
      </p>
    );
  }
  const r = regionById[id];
  return (
    <article className="card region-card" aria-live="polite" data-testid="region-info">
      <header className="card-head">
        <div>
          <h3>{r.name}</h3>
          <p className="latin" dir="ltr">{r.latin}</p>
        </div>
        <EvidenceBadge kind={r.kind} />
      </header>
      <LeveledText text={r.body} />
      <p className="relevance">
        <strong>למה זה רלוונטי: </strong>
        {r.relevance}
      </p>
      <Citations refs={r.refs} />
    </article>
  );
}
