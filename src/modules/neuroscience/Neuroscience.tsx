import { useState } from 'react';
import { networks, type NetworkId } from '../../content/explanations/networks';
import type { RegionId } from '../../content/explanations/brain-regions';
import { executiveFunctions, knowingVsDoing, neurotransmitters } from '../../content/lessons/neuroscience';
import { Callout, Citations, EvidenceBadge, LeveledText, TopicCard } from '../../components/explanation/Explanation';
import { LazyBrainScene, SceneFrame } from '../../components/3d/SceneFrame';
import type { BrainView } from '../../scenes/brain/BrainModel';
import { RegionInfo, RegionList, ViewSwitch } from '../shared/RegionExplorer';
import { SectionLayout, Tabs } from '../shared/SectionLayout';

type Tab = 'networks' | 'functions' | 'chemistry';

const EF_REGIONS: RegionId[] = ['pfc', 'rifg', 'premotor', 'parietal', 'acc', 'insula', 'basalGanglia', 'thalamus', 'amygdala', 'pcc', 'cerebellum'];

export default function Neuroscience() {
  const [tab, setTab] = useState<Tab>('networks');
  const [network, setNetwork] = useState<NetworkId | null>('executive');
  const [selected, setSelected] = useState<RegionId | null>(null);
  const [view, setView] = useState<BrainView>('anatomical');
  const [showDeep, setShowDeep] = useState(true);
  const [ef, setEf] = useState(executiveFunctions[0].id);
  const active = networks.find((n) => n.id === network);

  return (
    <SectionLayout
      stage={
        <SceneFrame
          overlay={<ViewSwitch view={view} setView={setView} showDeep={showDeep} setShowDeep={setShowDeep} />}
          caption={
            network
              ? 'הקווים והנקודות הנעות הם המחשה של תקשורת בין אזורים – לא מסלול מדויק של סיבי עצב.'
              : 'בחרי רשת כדי לראות אילו אזורים עובדים יחד.'
          }
        >
          <LazyBrainScene
            label="מודל מוח עם רשתות מוחיות מונפשות"
            view={view}
            selected={selected}
            onSelect={setSelected}
            showDeep={showDeep}
            network={network}
          />
        </SceneFrame>
      }
    >
      <Tabs<Tab>
        label="נושאי החלק"
        value={tab}
        onChange={setTab}
        tabs={[
          { id: 'networks', label: 'רשתות במוח' },
          { id: 'functions', label: 'תפקודים ניהוליים' },
          { id: 'chemistry', label: 'חומרים שליחים' },
        ]}
      />

      {tab === 'networks' && (
        <div className="stack">
          <Callout tone="info" title="אין במוח 'מנהל' אחד">
            התנהגות נוצרת מתקשורת בין הרבה אזורים. אף אזור לבדו לא "שולט" בהתנהגות, ובמוח אין שתי דמויות שנלחמות זו בזו.
          </Callout>
          <div className="chip-row" role="group" aria-label="בחירת רשת">
            {networks.map((n) => (
              <button
                key={n.id}
                type="button"
                className={`chip ${network === n.id ? 'is-on' : ''}`}
                aria-pressed={network === n.id}
                onClick={() => setNetwork(network === n.id ? null : n.id)}
                style={{ ['--chip-accent' as string]: n.color }}
                data-testid={`network-${n.id}`}
              >
                <span className="dot" aria-hidden="true" /> {n.name}
              </button>
            ))}
          </div>
          {active && (
            <article className="card" data-testid="network-info">
              <header className="card-head">
                <div>
                  <h3>{active.name}</h3>
                  <p className="latin" dir="ltr">{active.latin}</p>
                </div>
                <EvidenceBadge kind={active.id === 'defaultMode' ? 'uncertain' : 'science'} />
              </header>
              <LeveledText text={active.body} />
              <Citations refs={active.refs} />
            </article>
          )}
          <details className="plain-details">
            <summary>לחקור אזור מסוים</summary>
            <RegionList selected={selected} onSelect={setSelected} ids={EF_REGIONS} />
            <RegionInfo id={selected} />
          </details>
        </div>
      )}

      {tab === 'functions' && (
        <div className="stack">
          <div className="chip-row" role="group" aria-label="בחירת תפקוד">
            {executiveFunctions.map((t) => (
              <button key={t.id} type="button" className={`chip ${ef === t.id ? 'is-on' : ''}`} aria-pressed={ef === t.id} onClick={() => setEf(t.id)}>
                {t.title}
              </button>
            ))}
          </div>
          <TopicCard topic={executiveFunctions.find((t) => t.id === ef)!} />
          <TopicCard topic={knowingVsDoing} />
        </div>
      )}

      {tab === 'chemistry' && (
        <div className="stack">
          {neurotransmitters.map((t) => (
            <TopicCard key={t.id} topic={t} compact />
          ))}
          <Callout tone="caution" title="מדע מול מטאפורה">
            לפעמים אומרים ש"למוח עם ADHD חסר דופמין". זו הפשטה לא מדויקת. דופמין ונוראפינפרין הם חלק מהתמונה, יחד עם רשתות מוח, גנים רבים והתפתחות.
            <Citations refs={['arnsten2009', 'faraone2021', 'castellanos2012']} />
          </Callout>
        </div>
      )}
    </SectionLayout>
  );
}
