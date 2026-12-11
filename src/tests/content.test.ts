import { describe, expect, it } from 'vitest';
import { referenceById, references } from '../content/references';
import { sections } from '../content/lessons/sections';
import { adhdTopics, mythsAndFacts } from '../content/lessons/adhd-introduction';
import { executiveFunctions, knowingVsDoing, neurotransmitters } from '../content/lessons/neuroscience';
import { regions } from '../content/explanations/brain-regions';
import { networks } from '../content/explanations/networks';
import { impulseExamples, impulseStages } from '../content/scenarios/impulse';
import { lyingPathways } from '../content/scenarios/lying';
import { takingPathways } from '../content/scenarios/taking-objects';
import { pauseSteps, practiceExamples, coreMessage } from '../content/scenarios/pause';
import * as lying from '../content/scenarios/lying';
import * as taking from '../content/scenarios/taking-objects';
import * as impulse from '../content/scenarios/impulse';
import * as pause from '../content/scenarios/pause';
import * as intro from '../content/lessons/adhd-introduction';
import * as neuro from '../content/lessons/neuroscience';
import * as regionsMod from '../content/explanations/brain-regions';
import * as networksMod from '../content/explanations/networks';
import * as sectionsMod from '../content/lessons/sections';

const allRefLists: [string, string[]][] = [
  ...sections.map((s) => [`section:${s.id}`, s.refs] as [string, string[]]),
  ...adhdTopics.map((t) => [`topic:${t.id}`, t.refs] as [string, string[]]),
  ...mythsAndFacts.map((t) => [`myth:${t.id}`, t.refs] as [string, string[]]),
  ...[...executiveFunctions, knowingVsDoing, ...neurotransmitters].map((t) => [`neuro:${t.id}`, t.refs] as [string, string[]]),
  ...regions.map((r) => [`region:${r.id}`, r.refs] as [string, string[]]),
  ...networks.map((n) => [`network:${n.id}`, n.refs] as [string, string[]]),
  ...impulseStages.map((s) => [`impulse:${s.id}`, s.refs] as [string, string[]]),
  ...lyingPathways.map((p) => [`lying:${p.id}`, p.refs] as [string, string[]]),
  ...takingPathways.map((p) => [`taking:${p.id}`, p.refs] as [string, string[]]),
];

/** Collect every string in a content module, recursively. */
function strings(value: unknown, out: string[] = []): string[] {
  if (typeof value === 'string') out.push(value);
  else if (Array.isArray(value)) value.forEach((v) => strings(v, out));
  else if (value && typeof value === 'object') Object.values(value).forEach((v) => strings(v, out));
  return out;
}

const patientText = strings([lying, taking, impulse, pause, intro, neuro, regionsMod, networksMod]);

describe('scientific references', () => {
  it('have unique ids', () => {
    expect(new Set(references.map((r) => r.id)).size).toBe(references.length);
  });

  it.each(allRefLists)('%s cites at least one existing source', (_name, refs) => {
    expect(refs.length).toBeGreaterThan(0);
    refs.forEach((id) => expect(referenceById[id], `unknown ref ${id}`).toBeDefined());
  });

  it('includes the required guideline sources (AAP, CDC, NICE)', () => {
    ['aap2019', 'cdc', 'nice2018'].forEach((id) => expect(referenceById[id]).toBeDefined());
  });
});

describe('section structure', () => {
  it('has exactly six sections in the specified order', () => {
    expect(sections.map((s) => s.id)).toEqual(['adhd', 'brain', 'impulsivity', 'lying', 'taking', 'pause']);
  });
  it('every section has therapist notes and discussion prompts', () => {
    sections.forEach((s) => {
      expect(s.therapistNotes.length).toBeGreaterThan(0);
      expect(s.discussionPrompts.length).toBeGreaterThan(0);
    });
  });
});

describe('scenario completeness', () => {
  it('impulse model has the 7 specified stages, each with 4 facets', () => {
    expect(impulseStages).toHaveLength(7);
    impulseStages.forEach((s) => [s.happening, s.experience, s.processes, s.practice].forEach((t) => expect(t.length).toBeGreaterThan(10)));
    impulseExamples.forEach((e) => expect(e.lines).toHaveLength(7));
  });

  it('lying scenario covers pathways A–G with thought, emotion, motivation, consequences and alternative', () => {
    expect(lyingPathways.map((p) => p.letter)).toEqual(['א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז']);
    lyingPathways.forEach((p) => {
      [p.thought, p.emotion, p.motivation, p.shortTerm, p.longTerm, p.alternative, p.impulsivityLink].forEach((t) => expect(t.length).toBeGreaterThan(1));
    });
  });

  it('taking scenario covers pathways A–F', () => {
    expect(takingPathways.map((p) => p.letter)).toEqual(['א', 'ב', 'ג', 'ד', 'ה', 'ו']);
  });

  it('pause model has the five steps in order', () => {
    expect(pauseSteps.map((s) => s.english)).toEqual(['NOTICE', 'PAUSE', 'IDENTIFY', 'CONSIDER', 'CHOOSE']);
    practiceExamples.forEach((e) => expect(e.steps).toHaveLength(5));
  });

  it('includes the core therapeutic message', () => {
    expect(coreMessage.lines.join(' ')).toContain('ההתנהגות שלך לא מגדירה מי את');
  });
});

describe('clinical language safeguards', () => {
  // Labels the experience must never apply to the patient.
  const forbidden = ['שקרנית', 'גנבת', 'גנבה', 'גונבת', 'אין לך שליטה', 'ילדה רעה', 'מניפולטיבית', 'עצלנית'];
  it.each(forbidden)('does not contain the label "%s"', (word) => {
    const hits = patientText.filter((t) => t.includes(word));
    expect(hits).toEqual([]);
  });

  it('never states that ADHD causes lying or stealing', () => {
    const causal = patientText.filter((t) => /ADHD\s*(גורם|גורמת|מוביל)/.test(t));
    expect(causal).toEqual([]);
  });

  it('explicitly says lying and taking objects are not ADHD symptoms', () => {
    const notes = strings(sectionsMod).join(' ');
    expect(notes).toMatch(/אמירת אי-אמת.*אין להציג אותה כסימפטום של ADHD/);
    expect(notes).toMatch(/לקיחת חפצים אינה סימפטום של ADHD/);
  });

  it('frames the dopamine story as more than a deficiency', () => {
    expect(mythsAndFacts.find((m) => m.id === 'dopamine')?.fact).toMatch(/מורכב/);
  });

  it('marks the only plausibly-impulsive lying pathway with possibility language', () => {
    lyingPathways.forEach((p) => expect(p.impulsivityLink).not.toMatch(/תמיד|בוודאות/));
  });
});
