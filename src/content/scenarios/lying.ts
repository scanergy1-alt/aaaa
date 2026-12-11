export interface ScenarioPathway {
  id: string;
  letter: string;
  title: string;
  /** Possible thought in the moment. */
  thought: string;
  /** Possible emotion. */
  emotion: string;
  /** Immediate motivation – what the behavior is trying to achieve. */
  motivation: string;
  /** Short-term consequences. */
  shortTerm: string;
  /** Longer-term consequences. */
  longTerm: string;
  /** An alternative response to practice. */
  alternative: string;
  /** Hex colour for the emotional "aura" in the 3D vignette. */
  color: string;
  /** Whether this pathway is plausibly related to impulsivity. Always phrased as "may". */
  impulsivityLink: string;
  refs: string[];
}

export const lyingSituation = {
  title: 'המצב',
  text: 'אחרי בית הספר סיכמו שקודם מסיימים שיעורי בית ורק אחר כך טאבלט. היא שיחקה בטאבלט, והשיעורים לא נעשו. אמא נכנסת לחדר ושואלת: "סיימת את שיעורי הבית?"',
  answer: 'והתשובה שיוצאת היא: "כן, סיימתי."',
};

export const lyingPathways: ScenarioPathway[] = [
  {
    id: 'fear',
    letter: 'א',
    title: 'פחד מעונש',
    thought: '"אם אגיד את האמת, ייקחו לי את הטאבלט לשבוע."',
    emotion: 'פחד, לחץ',
    motivation: 'להימנע מעונש.',
    shortTerm: 'הקלה רגעית – השיחה נגמרת.',
    longTerm: 'כשמתגלה, אמון נפגע והעונש עלול להיות גדול יותר. הפחד בפעם הבאה גדל.',
    alternative: '"עוד לא. התחלתי לשחק ושכחתי. אפשר שאסיים עכשיו?"',
    color: '#8fa9e8',
    impulsivityLink: 'לא בהכרח אימפולסיבי. מחקרים מראים שכאשר העונש צפוי להיות קשה, ילדים נוטים להסתיר יותר.',
    refs: ['talwar2011', 'talwar2008'],
  },
  {
    id: 'shame',
    letter: 'ב',
    title: 'בושה או מבוכה',
    thought: '"שוב לא עשיתי. היא תחשוב שאני לא בסדר."',
    emotion: 'בושה, אכזבה מעצמי',
    motivation: 'להגן על התמונה העצמית – לא להרגיש "רעה".',
    shortTerm: 'מסתירה את התחושה הלא נעימה.',
    longTerm: 'הבושה נשארת, ולפעמים אף גדלה. קשה לבקש עזרה על משהו שמסתירים.',
    alternative: '"קשה לי להגיד, אבל לא סיימתי. אני לא רוצה שתחשבי שלא אכפת לי."',
    color: '#c7a6f0',
    impulsivityLink: 'לא קשור בהכרח לאימפולסיביות. בושה ("אני רעה") נוטה להוביל להסתרה, בעוד אשמה ("עשיתי טעות") נוטה להוביל לתיקון.',
    refs: ['tangney2007'],
  },
  {
    id: 'conflict',
    letter: 'ג',
    title: 'הימנעות מוויכוח',
    thought: '"אין לי כוח לריב עכשיו."',
    emotion: 'עייפות, תסכול',
    motivation: 'למנוע ויכוח או צעקות.',
    shortTerm: 'שקט באותו רגע.',
    longTerm: 'הוויכוח רק נדחה – ולרוב חוזר גדול יותר.',
    alternative: '"לא סיימתי. אני עייפה ולא רוצה לריב – אפשר לדבר על זה ברוגע?"',
    color: '#7cc6c0',
    impulsivityLink: 'יכול לקרות גם עם מחשבה וגם בלי. הקושי הוא בעיקר בהתמודדות עם קונפליקט.',
    refs: ['talwar2008'],
  },
  {
    id: 'automatic',
    letter: 'ד',
    title: 'תגובה אוטומטית, לפני שחשבתי',
    thought: 'אין מחשבה ברורה – ה"כן" יצא לבד.',
    emotion: 'הפתעה, ואחר כך אולי "אוי"',
    motivation: 'לסיים את השאלה מהר.',
    shortTerm: 'התשובה כבר נאמרה, ועכשיו מרגישים "תקועה" איתה.',
    longTerm: 'אם לא מתקנים, זה עלול להפוך לדפוס. אם מתקנים – בונים אמון.',
    alternative: 'לתקן מיד: "רגע, זה לא נכון. עוד לא סיימתי." – תיקון מהיר הוא כוח, לא חולשה.',
    color: '#e9b27c',
    impulsivityLink: 'כאן ייתכן קשר לאימפולסיביות – תשובה מהירה לפני עצירה. גם אז, מה שעושים אחרי זה – בחירה.',
    refs: ['nigg2001', 'barkley1997'],
  },
  {
    id: 'concealment',
    letter: 'ה',
    title: 'הסתרה מכוונת',
    thought: '"אם היא לא תדע, אוכל להמשיך לשחק."',
    emotion: 'מתח, אולי גם ריגוש',
    motivation: 'להשיג משהו או לשמור עליו (עוד זמן מסך).',
    shortTerm: 'מקבלת את מה שרצתה.',
    longTerm: 'אמון נפגע, ומבוגרים עשויים להגביר פיקוח. קשה יותר לקבל חופש.',
    alternative: '"לא סיימתי. אני ממש רוצה עוד זמן – אפשר לסכם שאם אסיים עד שש, אקבל חצי שעה?"',
    color: '#e88fa6',
    impulsivityLink: 'זה מסלול מתוכנן, ולכן כנראה לא קשור לאימפולסיביות. גם כאן – מדובר בהתנהגות שאפשר לשנות, לא בתכונה של האדם.',
    refs: ['talwar2008'],
  },
  {
    id: 'explaining',
    letter: 'ו',
    title: 'קושי להסביר מה קרה',
    thought: '"עשיתי חלק… שכחתי מה עוד… זה מסובך."',
    emotion: 'בלבול, הצפה',
    motivation: 'לענות משהו פשוט במקום הסבר מסובך.',
    shortTerm: 'מבוגרים מבינים תמונה לא מדויקת.',
    longTerm: 'אי-הבנות חוזרות. ייתכן שהקושי האמיתי (לזכור, לארגן) לא מקבל עזרה.',
    alternative: '"אני לא בטוחה מה עשיתי ומה לא. אפשר לבדוק ביחד?"',
    color: '#a8c98f',
    impulsivityLink: 'ייתכן קשר לקושי בזיכרון עבודה או בארגון – זה לא "שקר מכוון" אלא קושי לתאר.',
    refs: ['diamond2013', 'willcutt2005'],
  },
  {
    id: 'other',
    letter: 'ז',
    title: 'סיבות אחרות',
    thought: 'אולי: "אני רוצה שיהיו גאים בי", "כולם עושים את זה", או משהו אחר.',
    emotion: 'משתנה',
    motivation: 'כל אחד והסיבות שלו. כדאי לגלות אותן יחד, בסקרנות.',
    shortTerm: 'משתנה.',
    longTerm: 'כשמבינים את הסיבה האמיתית, אפשר למצוא דרך אחרת להשיג את אותו צורך.',
    alternative: 'לחקור עם המטפלת: "מה ניסיתי להשיג? יש דרך אחרת להשיג את זה?"',
    color: '#b9c2cf',
    impulsivityLink: 'אי אפשר לדעת מראש. לכן חוקרים יחד ולא מניחים.',
    refs: ['talwar2008'],
  },
];

export const truthHelpers = [
  'לקחת נשימה לפני שעונים: "רגע, אני רוצה לחשוב."',
  'לזכור: לתקן אחרי כמה שניות זה עדיין להגיד אמת.',
  'להתחיל במשפט שקל להגיד: "יש משהו שקשה לי להגיד…"',
  'לבקש מראש ממבוגר: "אם אגיד את האמת, אפשר שנדבר ברוגע?"',
];
