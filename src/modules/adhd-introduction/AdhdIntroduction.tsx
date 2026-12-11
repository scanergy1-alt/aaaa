import { useState } from 'react';
import { adhdTopics, mythsAndFacts } from '../../content/lessons/adhd-introduction';
import type { RegionId } from '../../content/explanations/brain-regions';
import { Callout, Citations, TopicCard } from '../../components/explanation/Explanation';
import { LazyBrainScene, SceneFrame } from '../../components/3d/SceneFrame';
import type { BrainView } from '../../scenes/brain/BrainModel';
import { RegionInfo, RegionList, ViewSwitch } from '../shared/RegionExplorer';
import { SectionLayout, Tabs } from '../shared/SectionLayout';

type Tab = 'learn' | 'brain' | 'myths';

function MythCard({ myth, fact, refs }: { myth: string; fact: string; refs: string[] }) {
  const [flipped, setFlipped] = useState(false);
  return (
    <div className={`myth ${flipped ? 'is-flipped' : ''}`}>
      <button type="button" className="myth-btn" aria-pressed={flipped} onClick={() => setFlipped((f) => !f)}>
        <span className="myth-label">{flipped ? 'מה המחקר אומר' : 'מיתוס נפוץ'}</span>
        <span className="myth-text">{flipped ? fact : `"${myth}"`}</span>
        <span className="myth-hint">{flipped ? 'לחיצה לחזרה' : 'לחיצה לגלות'}</span>
      </button>
      {flipped && <Citations refs={refs} />}
    </div>
  );
}

export default function AdhdIntroduction() {
  const [tab, setTab] = useState<Tab>('learn');
  const [topic, setTopic] = useState(adhdTopics[0].id);
  const [view, setView] = useState<BrainView>('anatomical');
  const [showDeep, setShowDeep] = useState(false);
  const [selected, setSelected] = useState<RegionId | null>(null);
  const current = adhdTopics.find((t) => t.id === topic)!;

  return (
    <SectionLayout
      stage={
        <SceneFrame
          overlay={<ViewSwitch view={view} setView={setView} showDeep={showDeep} setShowDeep={setShowDeep} />}
          caption={
            view === 'simplified'
              ? 'תצוגה מפושטת: אזורים מסומנים כנקודות. זו המחשה – לא תמונה מדויקת של המוח.'
              : 'מודל תלת-ממדי משוער של המוח. הגבולות בין האזורים מפושטים.'
          }
        >
          <LazyBrainScene
            label="מודל תלת-ממדי של המוח שאפשר לסובב ולבחור בו אזורים"
            view={view}
            selected={selected}
            onSelect={setSelected}
            showDeep={showDeep}
            network={null}
          />
        </SceneFrame>
      }
    >
      <Tabs<Tab>
        label="נושאי החלק"
        value={tab}
        onChange={setTab}
        tabs={[
          { id: 'learn', label: 'מה זה ADHD' },
          { id: 'brain', label: 'לחקור את המוח' },
          { id: 'myths', label: 'מיתוס או עובדה' },
        ]}
      />

      {tab === 'learn' && (
        <div className="stack">
          <div className="chip-row" role="group" aria-label="בחירת נושא">
            {adhdTopics.map((t) => (
              <button key={t.id} type="button" className={`chip ${topic === t.id ? 'is-on' : ''}`} aria-pressed={topic === t.id} onClick={() => setTopic(t.id)}>
                {t.title}
              </button>
            ))}
          </div>
          <TopicCard topic={current} />
          <Callout tone="care" title="חשוב לזכור">
            ADHD מסביר חלק מהקשיים – אבל לא את כל מה שאת, ולא כל התנהגות. לכל אחת יש גם חוזקות, תחומי עניין ודרכים משלה.
          </Callout>
        </div>
      )}

      {tab === 'brain' && (
        <div className="stack">
          <RegionList selected={selected} onSelect={setSelected} />
          <RegionInfo id={selected} />
          <Callout tone="caution" title="מה אי אפשר לראות בסריקה">
            ההבדלים במוח שנמצאו במחקרים הם קטנים וקבוצתיים. אי אפשר "לראות ADHD" במוח של אדם אחד.
            <Citations refs={['hoogman2017', 'faraone2021']} />
          </Callout>
        </div>
      )}

      {tab === 'myths' && (
        <div className="myth-grid">
          {mythsAndFacts.map((m) => (
            <MythCard key={m.id} {...m} />
          ))}
        </div>
      )}
    </SectionLayout>
  );
}
