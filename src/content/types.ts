/**
 * Shared content types. All educational text lives in src/content and is
 * rendered by generic components, so it can be edited without touching
 * any 3D / rendering code.
 */

/** Text that has a simple (default, age-12) and a detailed version. */
export interface Leveled {
  simple: string;
  detailed: string;
}

/**
 * How a statement should be understood:
 * - science: supported by research / clinical guidelines (cite refs)
 * - metaphor: an educational simplification, NOT a literal description
 * - uncertain: research is mixed or limited – say so explicitly
 * - practice: a skill / suggestion for practice (not a scientific claim)
 */
export type EvidenceKind = 'science' | 'metaphor' | 'uncertain' | 'practice';

export interface Reference {
  id: string;
  authors: string;
  year: number | string;
  title: string;
  source: string;
  /** Short Hebrew note: what this source supports in the app. */
  supports: string;
  url?: string;
}

export type SectionId =
  | 'adhd'
  | 'brain'
  | 'impulsivity'
  | 'lying'
  | 'taking'
  | 'pause';

export interface SectionMeta {
  id: SectionId;
  number: number;
  title: string;
  shortTitle: string;
  subtitle: string;
  /** Guidance for the therapist (shown only in therapist mode). */
  therapistNotes: string[];
  /** Discussion questions, hidden until the therapist reveals them. */
  discussionPrompts: string[];
  refs: string[];
}

export interface Topic {
  id: string;
  title: string;
  kind: EvidenceKind;
  body: Leveled;
  /** Optional expandable scientific explanation. */
  science?: string;
  refs: string[];
}
