import type { EvidenceKind, Leveled } from '../types';

export type RegionId =
  | 'pfc'
  | 'rifg'
  | 'premotor'
  | 'parietal'
  | 'temporal'
  | 'occipital'
  | 'acc'
  | 'insula'
  | 'basalGanglia'
  | 'thalamus'
  | 'amygdala'
  | 'pcc'
  | 'cerebellum';

export interface RegionContent {
  id: RegionId;
  name: string;
  /** English / Latin name for the therapist and for credibility. */
  latin: string;
  /** Whether the structure is on the surface or deep inside. */
  depth: 'surface' | 'deep';
  kind: EvidenceKind;
  body: Leveled;
  /** Why this matters for attention / self-regulation (careful wording). */
  relevance: string;
  refs: string[];
}

export const regions: RegionContent[] = [
  {
    id: 'pfc',
    name: 'הקליפה הקדם-מצחית',
    latin: 'Prefrontal cortex',
    depth: 'surface',
    kind: 'science',
    body: {
      simple:
        'החלק הקדמי של המוח, מאחורי המצח. הוא עוזר לתכנן, לזכור מה רצית לעשות, להחזיק מטרה בראש ולעצור רגע לפני שפועלים. הוא לא "הבוס" של המוח – הוא עובד יחד עם הרבה אזורים אחרים.',
      detailed:
        'הקליפה הקדם-מצחית (ובמיוחד החלק הגבי-צדי שלה, dlPFC) משתתפת בזיכרון עבודה, בתכנון, בהחזקת מטרות ובבחירה בין תגובות. היא מתבגרת לאורך כל גיל ההתבגרות ועד שנות העשרים. מחקרים קבוצתיים מצאו שאצל ילדים עם ADHD ההבשלה של חלקים בקליפה מתרחשת בממוצע מעט מאוחר יותר – זה ממוצע, לא תיאור של כל אדם.',
    },
    relevance:
      'מעורבת בהחזקת מטרה ובשקילת אפשרויות. פעילותה מושפעת גם מעייפות, מלחץ ומרגשות חזקים – אצל כל האנשים.',
    refs: ['arnsten2009', 'shaw2007', 'diamond2013'],
  },
  {
    id: 'rifg',
    name: 'הפיתול המצחי התחתון הימני',
    latin: 'Right inferior frontal gyrus (rIFG)',
    depth: 'surface',
    kind: 'science',
    body: {
      simple:
        'אזור בצד ימין של החלק הקדמי. במחקרים הוא פעיל במיוחד כשאנשים צריכים לעצור תגובה שכבר התחילה – כמו לעצור יד שכבר זזה.',
      detailed:
        'הפיתול המצחי התחתון הימני הוא אחד הצמתים ב"רשת העצירה" יחד עם pre-SMA וגרעיני הבסיס (כולל הגרעין התת-תלמי). החוקרים עדיין מתווכחים אם תפקידו הוא "עצירה" ממש או זיהוי מהיר של אות חשוב שדורש שינוי תגובה.',
    },
    relevance: 'קשור ליכולת לעצור תגובה – אבל העצירה היא תוצאה של רשת, לא של אזור יחיד.',
    refs: ['aron2014'],
  },
  {
    id: 'premotor',
    name: 'אזורי תכנון התנועה',
    latin: 'Premotor cortex & pre-SMA',
    depth: 'surface',
    kind: 'science',
    body: {
      simple: 'אזורים שמכינים את הגוף לפעולה. הם מתכננים את התנועה עוד לפני שהיא קורית.',
      detailed:
        'הקליפה הקדם-מוטורית והאזור הקדם-מוטורי המשלים (pre-SMA) מעורבים בהכנה ובבחירה של פעולות. pre-SMA נמצא שוב ושוב במחקרי עצירת תגובה כחלק מהרשת.',
    },
    relevance: 'כאן "מתכוננת" התגובה – ולכן גם כאן אפשר לעצור או לשנות אותה.',
    refs: ['aron2014'],
  },
  {
    id: 'parietal',
    name: 'האונה הקודקודית',
    latin: 'Parietal cortex',
    depth: 'surface',
    kind: 'science',
    body: {
      simple: 'עוזרת להפנות את תשומת הלב – למשל לשים לב למה שהמורה כותבת על הלוח ולא לרעש מהחלון.',
      detailed:
        'האונה הקודקודית, יחד עם הקליפה הקדם-מצחית, יוצרת את רשת הבקרה הניהולית (fronto-parietal) שמשתתפת בהכוונת קשב ובזיכרון עבודה.',
    },
    relevance: 'חלק מרשת הקשב והבקרה.',
    refs: ['menon2011', 'castellanos2012'],
  },
  {
    id: 'temporal',
    name: 'האונה הרקתית',
    latin: 'Temporal cortex',
    depth: 'surface',
    kind: 'science',
    body: {
      simple: 'עוזרת לשמוע, להבין שפה ולזכור. היא מופיעה כאן כדי שתראי שהמוח בנוי מהרבה חלקים שעובדים יחד.',
      detailed:
        'האונה הרקתית מעורבת בעיבוד שמיעתי, בשפה ובזיכרון. בתוכה (בעומק) נמצאים ההיפוקמפוס והאמיגדלה.',
    },
    relevance: 'לא אזור מרכזי בהסבר על ADHD – מוצג להבנת המבנה הכללי.',
    refs: ['faraone2021'],
  },
  {
    id: 'occipital',
    name: 'האונה העורפית',
    latin: 'Occipital cortex',
    depth: 'surface',
    kind: 'science',
    body: {
      simple: 'בחלק האחורי של המוח. כאן מתחיל עיבוד של מה שאנחנו רואות.',
      detailed: 'האונה העורפית אחראית בעיקר על עיבוד חזותי ראשוני.',
    },
    relevance: 'לא אזור מרכזי בהסבר על ADHD – מוצג להבנת המבנה הכללי.',
    refs: ['faraone2021'],
  },
  {
    id: 'acc',
    name: 'הקליפה הסינגולרית הקדמית',
    latin: 'Anterior cingulate cortex (ACC)',
    depth: 'deep',
    kind: 'science',
    body: {
      simple: 'אזור בעומק, בין שני חצאי המוח. הוא עוזר לשים לב ש"משהו לא מסתדר" – למשל כשיש התנגשות בין מה שאני רוצה עכשיו לבין המטרה שלי.',
      detailed:
        'ה-ACC מעורב בזיהוי קונפליקט וטעויות, ובהערכת מאמץ ותגמול. הוא חלק מרשת הבולטות (salience network) יחד עם האינסולה.',
    },
    relevance: 'עוזר "להרים דגל" כשצריך לעצור או לשנות כיוון.',
    refs: ['menon2011', 'castellanos2012'],
  },
  {
    id: 'insula',
    name: 'האינסולה',
    latin: 'Insula',
    depth: 'deep',
    kind: 'science',
    body: {
      simple: 'אזור חבוי בעומק הצד של המוח. הוא עוזר להרגיש מה קורה בגוף – לב שדופק, בטן מתכווצת.',
      detailed:
        'האינסולה הקדמית מעבדת תחושות גוף (אינטרוספציה) ומשתתפת בזיהוי מה חשוב ברגע נתון. יחד עם ה-ACC היא חלק מרשת הבולטות.',
    },
    relevance: 'תחושות בגוף יכולות להיות סימן מוקדם לדחף או לרגש חזק – שימושי לשלב "לשים לב".',
    refs: ['menon2011'],
  },
  {
    id: 'basalGanglia',
    name: 'גרעיני הבסיס',
    latin: 'Basal ganglia (striatum, STN)',
    depth: 'deep',
    kind: 'science',
    body: {
      simple: 'קבוצה של אזורים בעומק המוח שעוזרת לבחור איזו פעולה תצא לפועל ואיזו תיעצר, וגם קשורה להרגשה של "אני רוצה את זה".',
      detailed:
        'גרעיני הבסיס (ובהם הסטריאטום והגרעין התת-תלמי) עובדים בלולאות עם הקליפה המצחית. הם משתתפים בבחירת פעולה, בלמידה מתגמול ובעצירת תגובה. מחקרים מצאו בממוצע הבדלים קטנים בנפח שלהם אצל ילדים עם ADHD – הבדלים שאינם מאפשרים לאבחן אדם יחיד.',
    },
    relevance: 'משתתפים גם ב"רצון" וגם ב"עצירה" – דוגמה טובה לכך שאזור אחד יכול לעשות כמה דברים.',
    refs: ['aron2014', 'hoogman2017', 'castellanos2012'],
  },
  {
    id: 'thalamus',
    name: 'התלמוס',
    latin: 'Thalamus',
    depth: 'deep',
    kind: 'science',
    body: {
      simple: 'תחנת ממסר במרכז המוח. מידע מהחושים עובר דרכה בדרך לקליפה.',
      detailed: 'התלמוס מעביר ומסנן מידע בין אזורים, ומשתתף בלולאות שבין הקליפה לגרעיני הבסיס.',
    },
    relevance: 'חלק מהמעגלים שמחברים בין אזורי הבקרה לבין אזורי הפעולה.',
    refs: ['castellanos2012'],
  },
  {
    id: 'amygdala',
    name: 'האמיגדלה',
    latin: 'Amygdala',
    depth: 'deep',
    kind: 'science',
    body: {
      simple: 'שני אזורים קטנים בעומק המוח שמגיבים מהר למה שנראה חשוב רגשית – למשל משהו מפחיד או מלחיץ.',
      detailed:
        'האמיגדלה מעורבת בעיבוד רגשי מהיר, במיוחד של איום ופחד, אך גם של דברים מתגמלים. היא איננה "מרכז הפחד" היחיד – היא חלק מרשתות רגשיות רחבות.',
    },
    relevance: 'רגשות חזקים (כמו פחד מעונש) יכולים להשפיע על ההחלטה מה להגיד או לעשות.',
    refs: ['lieberman2007', 'shaw2014'],
  },
  {
    id: 'pcc',
    name: 'הקליפה הסינגולרית האחורית',
    latin: 'Posterior cingulate / precuneus',
    depth: 'deep',
    kind: 'science',
    body: {
      simple: 'חלק מרשת שפעילה כשאנחנו חולמות בהקיץ, חושבות על עצמנו או נזכרות במשהו.',
      detailed:
        'ה-PCC הוא צומת מרכזי ב"רשת ברירת המחדל" (DMN). יש עדויות לכך שאצל חלק מהאנשים עם ADHD המעבר בין רשת זו לרשתות הקשב פחות חלק – תחום מחקר פעיל עם ממצאים לא אחידים.',
    },
    relevance: 'עוזר להסביר למה המחשבות יכולות "לנדוד" בלי שמתכוונים.',
    refs: ['castellanos2012', 'menon2011'],
  },
  {
    id: 'cerebellum',
    name: 'המוח הקטן',
    latin: 'Cerebellum',
    depth: 'surface',
    kind: 'science',
    body: {
      simple: 'בחלק האחורי-התחתון. ידוע בתפקידו בתנועה ובשיווי משקל, ומתברר שהוא משתתף גם בתזמון ובמחשבה.',
      detailed:
        'המוח הקטן מעורב בתיאום תנועה ובתזמון, ויש עדויות להשתתפותו גם בתפקודים קוגניטיביים. חלק מהמחקרים מצאו הבדלים קבוצתיים קטנים ב-ADHD.',
    },
    relevance: 'מראה שוב ש-ADHD קשור לרשתות רחבות ולא לנקודה אחת.',
    refs: ['castellanos2012', 'faraone2021'],
  },
];

export const regionById = Object.fromEntries(regions.map((r) => [r.id, r])) as Record<
  RegionId,
  RegionContent
>;
