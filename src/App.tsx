import React from 'react';
import { TrainingProvider } from './context/TrainingContext';
import { SlideDeck, type SlideMeta } from './components/SlideDeck';
import { Slide01Intro } from './slides/Slide01Intro';
import { Slide02BigPicture } from './slides/Slide02BigPicture';
import { Slide03Tokens } from './slides/Slide03Tokens';
import { Slide04Embeddings } from './slides/Slide04Embeddings';
import { Slide05Attention } from './slides/Slide05Attention';
import { Slide06NeuralNet } from './slides/Slide06NeuralNet';
import { Slide02NextWord } from './slides/Slide02NextWord';
import { Slide06Transformer } from './slides/Slide06Transformer';
import { Slide07TrainingLoop } from './slides/Slide07TrainingLoop';
import { Slide08Reveal } from './slides/Slide08Reveal';
import { Slide09Finale } from './slides/Slide09Finale';

const SLIDES: SlideMeta[] = [
  {
    id: 'intro',
    title: 'פתיחה: איך בינה מלאכותית לומדת לדבר?',
    shortTitle: 'פתיחה + התעלומה',
    mood: 'mystery',
    showMysteryCheckIn: true,
    presenterNote:
      'הציגו את שני האורחים המסתוריים (אורח א׳ ואורח ב׳) בלי להזכיר שהם מודלים! לחצו למטה על "בדוק את האורחים המסתוריים" כדי להראות שכרגע (0%) הם מוציאים אותיות אקראיות לגמרי.',
    component: <Slide01Intro />,
  },
  {
    id: 'big-picture',
    title: 'התמונה הגדולה: המטרה ו-4 השלבים של המכונה',
    shortTitle: 'התמונה הגדולה',
    mood: 'discovery',
    showMysteryCheckIn: true,
    presenterNote:
      'הסיפור הגדול ב-6 מסכים נקיים (לחצו רווח/חץ שמאלה): המטרה ← 1. תרגום למספרים ← 2. אזורים של רעיונות ← 3. מחברים לסיפור אחד (לחצו על "והוא חזר ← והיא חזרה" כדי לראות את החץ מדלג מעל הכלב עד החתולה!) ← 4. בוחרים מילה (המלונה מול העץ) ← איך לומדים את זה.',
    component: <Slide02BigPicture />,
  },
  {
    id: 'tokens',
    title: 'שלב 1 מתוך 4: תרגום למספרים וחתיכות מילים',
    shortTitle: '1. תרגום למספרים',
    mood: 'discovery',
    showMysteryCheckIn: true,
    mapStage: 0,
    bigPictureBridge: 'צוללים לשלב 1 מהתמונה הגדולה: מתרגמים מילים וחתיכות מילים למספרים!',
    presenterNote:
      'הראו איך המשפט שלנו ("החתולה רדפה אחרי הכלב...") מקבל בדיוק את המספרים משקף 2, ואז לחצו על "חתיכות חכמות" כדי להראות איך "החתולה" מתפרקת ל-"ה + חתול + ה" (סיומת נקבה!).',
    component: <Slide03Tokens />,
  },
  {
    id: 'embeddings',
    title: 'שלב 2 מתוך 4: מה כל מספר אומר? (אזורים של רעיונות)',
    shortTitle: '2. אזורי רעיונות',
    mood: 'discovery',
    showMysteryCheckIn: true,
    mapStage: 1,
    bigPictureBridge: 'שלב 2 מהתמונה הגדולה: כל מספר יושב באזור של רעיונות קרובים עם כיוונים של זכר/נקבה וגיל!',
    presenterNote:
      '5 צעדים נקיים (רווח/חץ שמאלה): א׳ המספר הבודד היה פישוט — באמת כל מילה היא סט של מספרים, למשל [25, 55] = אדם זכר (ילד) ← ב׳ 4 נקודות בדו-ממד (ילד, ילדה, חתול, חתולה) והחץ ימינה ← ג׳ ציר שלישי של מלוכה בתלת-ממד (ילד→נסיך, ילדה→נסיכה) ← ד׳ אותו ציר מלוכה מעביר חתול לאריה וחתולה ללביאה ← ה׳ כדורים בתלת-ממד: פיל משמאל לחתול ופילה משמאל לחתולה — עולים בציר המלוכה לבאבר (מלך הפילים, ליד אריה) ולסלסט (מלכת הפילים, ליד לביאה)!',
    component: <Slide04Embeddings />,
  },
  {
    id: 'attention',
    title: 'שלב 3 מתוך 4: מחברים לסיפור אחד (לאן מצביע החץ?)',
    shortTitle: '3. מחברים לסיפור',
    mood: 'discovery',
    showMysteryCheckIn: true,
    mapStage: 2,
    bigPictureBridge: 'שלב 3 מהתמונה הגדולה: מה קורה כששני הדברים במשפט הם זכר — לאן החץ של "הוא" מצביע?',
    presenterNote:
      'בשקף 2 החץ נעזר בזכר/נקבה ("והוא" מול "והיא"). כאן שני הדברים הם זכר ("הכלב תפס את הכדור כי הוא היה מהיר / עגול") — החליפו מילה אחת וראו איך החץ מזנק לפי ההקשר!',
    component: <Slide05Attention />,
  },
  {
    id: 'neural-net',
    title: 'שלב 4 מתוך 4 (א׳): משקללים את כל הרמזים להחלטה',
    shortTitle: '4א׳. שקלול רמזים',
    mood: 'discovery',
    showMysteryCheckIn: true,
    mapStage: 3,
    bigPictureBridge: 'שלב 4 מהתמונה הגדולה: לוקחים את האזורים והחצים משלבים 1–3 ומחשבים ציון לכל מילה!',
    presenterNote:
      'לחצו על 4 התרחישים (החתולה חוזרת לעץ, הכלב חוזר למלונה, הכלב רעב לקערה, החתולה נחה בסלון על הספה) והראו איך הרמזים מדליקים החלטות שונות! בדקו את האורחים — כאן הם מתחילים להיפרד!',
    component: <Slide06NeuralNet />,
  },
  {
    id: 'next-word',
    title: 'שלב 4 מתוך 4 (ב׳): בוחרים מילה — וממשיכים מילה אחרי מילה!',
    shortTitle: '4ב׳. בוחרים מילה',
    mood: 'discovery',
    showMysteryCheckIn: true,
    mapStage: 4,
    bigPictureBridge: 'אחרי שיש אחוזים: מגרילים מילה, מדביקים למשפט, ומריצים שוב את שלבים 1–4 למילה הבאה!',
    presenterNote:
      'המשיכו את המשפט של החתולה או של הכלב מילה אחרי מילה (בלחיצה או בהגרלה לפי האחוזים)! כך התלמידים מבינים איך מבחירת מילה אחת נכתבת תשובה שלמה.',
    component: <Slide02NextWord />,
  },
  {
    id: 'transformer',
    title: 'סוגרים את המכסה: כל 4 השלבים עובדים יחד כמכונה אחת!',
    shortTitle: 'המכונה השלמה',
    mood: 'discovery',
    showMysteryCheckIn: true,
    mapStage: 5,
    bigPictureBridge: 'מחברים את שלבים 1 ← 2 ← 3 ← 4 למכונה אחת שלמה (שנקראת "טרנספורמר")!',
    presenterNote:
      'לחצו "שגר את המשפט במכונה!" (ונחליף בין "והיא חזרה" ל-"והוא חזר") כדי לראות את כל 4 השלבים עובדים יחד מקצה לקצה ומוציאים "העץ!" או "המלונה!".',
    component: <Slide06Transformer />,
  },
  {
    id: 'training',
    title: 'איך המכונה לומדת את כל זה? (לומדים מטעויות)',
    shortTitle: 'איך לומדים?',
    mood: 'mystery',
    showMysteryCheckIn: true,
    mapStage: 6,
    bigPictureBridge: 'התשובה לשאלה מסוף שקף 2: איך המכונה גילתה לבד שחתולה חוזרת לעץ וכלב למלונה?',
    presenterNote:
      'לחצו "אמן עוד צעד!" כדי לראות איך המכונה מתחילה מרעש ("קזפף"), טועה, מתקנת את האזורים והחצים, ומגיעה ל"העץ!". הדגישו את כלל הזהב: מכונה יודעת רק את העולם שהיא קראה!',
    component: <Slide07TrainingLoop />,
  },
  {
    id: 'reveal',
    title: 'החשיפה הכפולה: מי הם שני האורחים המסתוריים?',
    shortTitle: 'החשיפה!',
    mood: 'finale',
    showMysteryCheckIn: false,
    mapStage: 7,
    bigPictureBridge: 'הכול מתחבר: שני טרנספורמרים אמיתיים התאמנו כאן בזמן אמת בדפדפן שלכם!',
    presenterNote:
      'תנו לכיתה לצעוק את הניחושים שלהם (מדען מול אמן!) — ואז לחצו לחשיפה והראו את גרף הטעות שירד בזמן אמת ואת נקודת הפיצול מעברית משותפת להתמחות!',
    component: <Slide08Reveal />,
  },
  {
    id: 'finale',
    title: 'הגמר הגדול: שאלו את שני המודלים בזמן אמת!',
    shortTitle: 'הגמר הגדול',
    mood: 'finale',
    showMysteryCheckIn: false,
    presenterNote:
      'העבירו את השליטה לכיתה! בחרו התחלות משפט שונות, שחקו עם חוגת היצירתיות (טמפרטורה), ובדקו את האחוזים בכל צעד!',
    component: <Slide09Finale />,
  },
];

export default function App() {
  return (
    <TrainingProvider>
      <SlideDeck slides={SLIDES} />
    </TrainingProvider>
  );
}
