export type FactorId =
  | 'desire'
  | 'emotion'
  | 'impulse'
  | 'ownership'
  | 'consequences'
  | 'planning'
  | 'social';

export const factors: Record<FactorId, { name: string; description: string }> = {
  desire: { name: 'רצון', description: 'כמה חזק אני רוצה את החפץ.' },
  emotion: { name: 'מצב רגשי', description: 'עצב, בדידות, קנאה, כעס, התרגשות – רגשות משפיעים על ההחלטה.' },
  impulse: { name: 'עצירת דחף', description: 'האם היה רגע לעצור לפני שהיד זזה.' },
  ownership: { name: 'הבנת בעלות', description: 'לזכור שזה שייך למישהי אחרת ושיש לה רגשות לגביו.' },
  consequences: { name: 'צפיית תוצאות', description: 'לחשוב מה יקרה לי ולה אחר כך.' },
  planning: { name: 'תכנון', description: 'האם הפעולה תוכננה מראש או קרתה ברגע.' },
  social: { name: 'השפעה חברתית', description: 'חברות שמעודדות, רצון להשתייך או להרשים.' },
};

/** Where the figure and object end up in the 3D vignette. */
export type TakingAnimation = 'grab' | 'ask' | 'walkAway' | 'askHelp' | 'pocket' | 'giveToFriend';

export interface TakingPathway {
  id: string;
  letter: string;
  title: string;
  description: string;
  /** Factors that are most relevant in this pathway (qualitative – no scores). */
  activeFactors: FactorId[];
  innerVoice: string;
  consequences: string;
  /** What helps / what repair looks like. */
  repairOrNext: string;
  animation: TakingAnimation;
  tone: 'reflect' | 'skill';
  refs: string[];
}

export const takingSituation = {
  title: 'המצב',
  text: 'בהפסקה, על השולחן של נועה, מונחות אוזניות חדשות ויפות. נועה יצאה מהכיתה. היא ממש רוצה אוזניות כאלה.',
};

export const takingPathways: TakingPathway[] = [
  {
    id: 'impulsive',
    letter: 'א',
    title: 'פעולה אימפולסיבית מיידית',
    description: 'היד לוקחת את האוזניות כמעט לפני שהמחשבה הספיקה להגיע.',
    activeFactors: ['desire', 'impulse'],
    innerVoice: '"וואו…" – ורק אחרי רגע: "רגע, מה עשיתי?"',
    consequences: 'נועה עלולה לחפש ולהיבהל. גם אם לא תוכנן – זה עדיין לקחת משהו של מישהי אחרת.',
    repairOrNext: 'אפשר להחזיר מיד ולהגיד: "סליחה, לקחתי בלי לשאול." זו לקיחת אחריות אמיצה.',
    animation: 'grab',
    tone: 'reflect',
    refs: ['nigg2001', 'barkley1997'],
  },
  {
    id: 'ask',
    letter: 'ב',
    title: 'לעצור ולבקש רשות',
    description: 'שמה לב לרצון, מחכה שנועה תחזור, ושואלת.',
    activeFactors: ['desire', 'impulse', 'ownership'],
    innerVoice: '"אני ממש רוצה לנסות. אני אשאל אותה."',
    consequences: 'אולי נועה תסכים, אולי לא. בכל מקרה – החברות והאמון נשמרים.',
    repairOrNext: 'אם נועה אומרת "לא" – זה מאכזב, ואפשר להרגיש את האכזבה בלי לפעול נגדה.',
    animation: 'ask',
    tone: 'skill',
    refs: ['gawrilow2008'],
  },
  {
    id: 'walk-away',
    letter: 'ג',
    title: 'להתרחק ולחזור אחר כך',
    description: 'הרצון חזק מדי כרגע, אז היא מתרחקת מהשולחן ונותנת לדחף לרדת.',
    activeFactors: ['desire', 'impulse', 'consequences'],
    innerVoice: '"אם אשאר ליד זה, יהיה לי קשה. אלך לשתות מים."',
    consequences: 'הדחף נחלש עם הזמן והמרחק. אפשר לחזור ולשאול בראש שקט.',
    repairOrNext: 'זו אסטרטגיה חכמה: לשנות את המצב במקום לסמוך רק על כוח רצון.',
    animation: 'walkAway',
    tone: 'skill',
    refs: ['diamond2013'],
  },
  {
    id: 'help',
    letter: 'ד',
    title: 'לבקש עזרה',
    description: 'פונה למבוגרת או לחברה: "יש לי דחף חזק לקחת משהו – תעזרי לי?"',
    activeFactors: ['desire', 'emotion', 'consequences'],
    innerVoice: '"קשה לי עם זה לבד."',
    consequences: 'מישהי אחרת יכולה לעזור לעצור, להסיח את הדעת או לחשוב על פתרון (למשל לבקש מתנה ליום הולדת).',
    repairOrNext: 'לבקש עזרה זה סימן לכוח ולמודעות עצמית – לא לחולשה.',
    animation: 'askHelp',
    tone: 'skill',
    refs: ['nice2018'],
  },
  {
    id: 'deliberate',
    letter: 'ה',
    title: 'לקיחה מכוונת',
    description: 'מחכה שאף אחד לא יראה, ושמה את האוזניות בתיק.',
    activeFactors: ['desire', 'planning', 'ownership', 'consequences'],
    innerVoice: '"אף אחד לא יידע."',
    consequences: 'נועה מאבדת משהו שחשוב לה. אם מתגלה – אמון נפגע. ההסתרה גם יוצרת מתח פנימי.',
    repairOrNext: 'כאן לא מדובר באימפולסיביות אלא בהחלטה – וגם החלטה אפשר לשנות: להחזיר, להתנצל ולתקן.',
    animation: 'pocket',
    tone: 'reflect',
    refs: ['tangney2007'],
  },
  {
    id: 'emotional-social',
    letter: 'ו',
    title: 'מסיבה רגשית או חברתית',
    description: 'לוקחת כי חברות אמרו "נו, קחי", או כי היה יום קשה ורצתה להרגיש טוב יותר, או כדי לתת למישהי אחרת.',
    activeFactors: ['emotion', 'social', 'ownership'],
    innerVoice: '"אם אעשה את זה, הן יחשבו שאני אמיצה." / "אני כל כך עצובה היום…"',
    consequences: 'הצורך האמיתי (שייכות, נחמה) לא באמת מקבל מענה, ועכשיו יש גם בעיה חדשה.',
    repairOrNext: 'לזהות את הצורך האמיתי ולחפש דרך אחרת לענות עליו – עם המטפלת, ההורים או חברה טובה.',
    animation: 'giveToFriend',
    tone: 'reflect',
    refs: ['talwar2008'],
  },
];

export const repairSteps = [
  { title: 'לקחת אחריות', text: '"אני לקחתי." – בלי להאשים אחרים, ובלי להגיד "אני רעה".' },
  { title: 'להחזיר', text: 'להחזיר את החפץ, כמה שיותר מהר. אם הוא נפגע – לחשוב יחד מה אפשר לעשות.' },
  { title: 'להתנצל כשמתאים', text: 'התנצלות אמיתית אומרת מה קרה ומכירה ברגשות של האחרת.' },
  { title: 'לתקן', text: 'לשאול: "מה יעזור לתקן?" ולעשות את זה.' },
  { title: 'ללמוד', text: '"מה אעשה אחרת בפעם הבאה?" – זה החלק שבונה שינוי.' },
];
