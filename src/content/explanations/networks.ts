import type { Leveled } from '../types';
import type { RegionId } from './brain-regions';

export type NetworkId = 'executive' | 'stopping' | 'salience' | 'defaultMode';

export interface NetworkContent {
  id: NetworkId;
  name: string;
  latin: string;
  color: string;
  /** Pairs of region ids that are drawn as animated connections. */
  links: [RegionId, RegionId][];
  body: Leveled;
  refs: string[];
}

export const networks: NetworkContent[] = [
  {
    id: 'executive',
    name: 'רשת הבקרה הניהולית',
    latin: 'Fronto-parietal / central executive network',
    color: '#7cc6c0',
    links: [
      ['pfc', 'parietal'],
      ['pfc', 'basalGanglia'],
      ['basalGanglia', 'thalamus'],
      ['thalamus', 'pfc'],
      ['parietal', 'cerebellum'],
    ],
    body: {
      simple:
        'הרשת שעוזרת להחזיק מטרה בראש ולהפנות קשב למה שחשוב עכשיו – למשל לזכור שאת באמצע תרגיל ולא לעזוב אותו באמצע.',
      detailed:
        'רשת מצחית-קודקודית שפעילה במשימות שדורשות זיכרון עבודה, תכנון והכוונת קשב. היא עובדת בלולאות עם גרעיני הבסיס והתלמוס.',
    },
    refs: ['menon2011', 'castellanos2012'],
  },
  {
    id: 'stopping',
    name: 'רשת העצירה',
    latin: 'Response-inhibition network (rIFG – pre-SMA – basal ganglia)',
    color: '#e9b27c',
    links: [
      ['rifg', 'premotor'],
      ['premotor', 'basalGanglia'],
      ['rifg', 'basalGanglia'],
      ['basalGanglia', 'thalamus'],
    ],
    body: {
      simple:
        'כמה אזורים שעובדים יחד כדי לעצור פעולה שכבר מתחילה לקרות. אין "כפתור עצירה" אחד – זו עבודת צוות מהירה מאוד.',
      detailed:
        'במשימות עצירה (Stop-signal) נמצאת פעילות משותפת של הפיתול המצחי התחתון הימני, pre-SMA והגרעין התת-תלמי בגרעיני הבסיס. אצל חלק מהילדים עם ADHD זמן העצירה ארוך יותר בממוצע – אבל לא אצל כולם.',
    },
    refs: ['aron2014', 'nigg2001', 'willcutt2005'],
  },
  {
    id: 'salience',
    name: 'רשת הבולטות',
    latin: 'Salience network (anterior insula – ACC)',
    color: '#c7a6f0',
    links: [
      ['insula', 'acc'],
      ['acc', 'pfc'],
      ['insula', 'amygdala'],
      ['acc', 'pcc'],
    ],
    body: {
      simple:
        'הרשת ש"שמה לב" למה חשוב עכשיו – תחושה בגוף, רגש חזק, או משהו שקורה בחוץ – ועוזרת להחליט לאן להפנות את תשומת הלב.',
      detailed:
        'רשת הבולטות (אינסולה קדמית ו-ACC) מזהה אירועים חשובים ומסייעת במעבר בין רשת ברירת המחדל לרשת הבקרה הניהולית.',
    },
    refs: ['menon2011'],
  },
  {
    id: 'defaultMode',
    name: 'רשת ברירת המחדל',
    latin: 'Default mode network (mPFC – PCC)',
    color: '#8fa9e8',
    links: [
      ['pfc', 'pcc'],
      ['pcc', 'parietal'],
      ['pcc', 'temporal'],
    ],
    body: {
      simple:
        'רשת שפעילה כשאנחנו חולמות בהקיץ או חושבות על עצמנו. היא חשובה ומועילה – אבל לפעמים היא "נכנסת" כשרצינו להתרכז במשהו אחר.',
      detailed:
        'אחת ההשערות היא שאצל חלק מהאנשים עם ADHD הוויסות בין רשת ברירת המחדל לרשתות הקשב פחות יציב. זהו כיוון מחקרי מבטיח, אבל עדיין לא הסבר מוכח.',
    },
    refs: ['castellanos2012', 'menon2011'],
  },
];
