export interface GlossaryEntry {
  term: string;
  english: string;
  definition: string;
}

export const glossary: GlossaryEntry[] = [
  { term: 'נוירו-התפתחותי', english: 'Neurodevelopmental', definition: 'קשור לאופן שבו מערכת העצבים והמוח מתפתחים.' },
  { term: 'תפקודים ניהוליים', english: 'Executive functions', definition: 'יכולות שעוזרות לתכנן, לזכור מטרה, לעצור ולשנות כיוון.' },
  { term: 'עיכוב תגובה', english: 'Response inhibition', definition: 'היכולת לעצור פעולה או מילים לפני שהן יוצאות.' },
  { term: 'זיכרון עבודה', english: 'Working memory', definition: 'להחזיק מידע בראש לזמן קצר ולעבוד איתו.' },
  { term: 'גמישות קוגניטיבית', english: 'Cognitive flexibility', definition: 'לשנות תוכנית או נקודת מבט כשצריך.' },
  { term: 'דחף', english: 'Urge', definition: 'תחושה חזקה של רצון לעשות משהו עכשיו. דחף הוא לא פעולה.' },
  { term: 'כוונה', english: 'Intention', definition: 'מה שאני מתכננת או רוצה להשיג.' },
  { term: 'החלטה', english: 'Decision', definition: 'בחירה בין אפשרויות – לפעמים מהירה מאוד, לפעמים איטית.' },
  { term: 'פעולה', english: 'Action', definition: 'מה שבאמת עשיתי או אמרתי.' },
  { term: 'מטאפורה', english: 'Metaphor', definition: 'דימוי שעוזר להבין, אבל אינו תיאור מדויק של המציאות.' },
  { term: 'מתאם', english: 'Correlation', definition: 'שני דברים מופיעים יחד לעיתים קרובות – זה לא אומר שאחד גורם לשני.' },
];
