import React from 'react';
import { TrainingProvider } from './context/TrainingContext';
import { SlideDeck, type SlideMeta } from './components/SlideDeck';
import { Slide01Intro } from './slides/Slide01Intro';
import { Slide02BigPicture } from './slides/Slide02BigPicture';
import { Slide02NextWord } from './slides/Slide02NextWord';
import { Slide03Tokens } from './slides/Slide03Tokens';
import { Slide04Embeddings } from './slides/Slide04Embeddings';
import { Slide05Attention } from './slides/Slide05Attention';
import { Slide06NeuralNet } from './slides/Slide06NeuralNet';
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
      'הציגו את שני האורחים המסתוריים (אורח א׳ ואורח ב׳) בלי להזכיר בינה מלאכותית! לחצו למטה על "בדוק את האורחים המסתוריים" כדי להראות שכרגע (0%) הם מדברים רעש מוחלט.',
    component: <Slide01Intro />,
  },
  {
    id: 'big-picture',
    title: 'התמונה הגדולה: מפת המסע של בינה מלאכותית',
    shortTitle: 'התמונה הגדולה',
    mood: 'discovery',
    showMysteryCheckIn: true,
    presenterNote:
      'עברו בזריזות על 7 התחנות כדי שהתלמידים יבינו את התהליך השלם לפני שצוללים פנימה. הסבירו שפס המפה יישאר למעלה בכל שקופית כדי שנדע תמיד איפה אנחנו!',
    component: <Slide02BigPicture />,
  },
  {
    id: 'next-word',
    title: 'שלב 1: איך מוצאים את המילה הבאה?',
    shortTitle: 'המילה הבאה',
    mood: 'discovery',
    showMysteryCheckIn: true,
    mapStage: 0,
    bigPictureBridge: 'הרעיון המרכזי: בינה מלאכותית בונה תשובה שלמה על ידי מציאת מילה אחת קדימה בכל פעם.',
    presenterNote:
      'תנו לתלמידים לבחור מילים ולראות איך המודל בונה משפט שלם צעד אחר צעד. בסוף השקופית בדקו את האורחים — הם רק מתחילים לגלות רווחים ואותיות בעברית!',
    component: <Slide02NextWord />,
  },
  {
    id: 'tokens',
    title: 'שלב 2: איך מחשב בכלל קורא מילים?',
    shortTitle: 'איך קוראים?',
    mood: 'discovery',
    showMysteryCheckIn: true,
    mapStage: 1,
    bigPictureBridge: 'כדי למצוא את המילה הבאה, המחשב חייב קודם לתרגם מילים למספרים (שנקראים טוקנים).',
    presenterNote:
      'הקלידו שם של תלמיד או משפט מצחיק והראו איך הוא נחתך לטוקנים ומספרים. בסוף השקופית בדקו את האורחים — שניהם עדיין לומדים עברית משותפת!',
    component: <Slide03Tokens />,
  },
  {
    id: 'embeddings',
    title: 'שלב 3: איך מחשב מבין קשרים בין רעיונות?',
    shortTitle: 'קשרים בין רעיונות',
    mood: 'discovery',
    showMysteryCheckIn: true,
    mapStage: 2,
    bigPictureBridge: 'קיבלנו מספרים — עכשיו המחשב מסדר אותם על מפה כך שרעיונות דומים גרים באותה שכונה!',
    presenterNote:
      'לחצו על מילים במפה והראו שפיצה גרה ליד גלידה. בסוף השקופית בדקו את האורחים — שניהם כבר מדברים עברית יומיומית כמעט זהה (סיום ה-Pre-Training המשותף)!',
    component: <Slide04Embeddings />,
  },
  {
    id: 'attention',
    title: 'שלב 4: איך מבינים את ההקשר במשפט?',
    shortTitle: 'להבין הקשר',
    mood: 'discovery',
    showMysteryCheckIn: true,
    mapStage: 3,
    bigPictureBridge: 'המחשב מכיר כל רעיון בנפרד — עכשיו המילים במשפט מחברות חוטים ביניהן כדי להבין את הכוונה!',
    presenterNote:
      'לחצו על "רעב" מול "טעים" כדי להראות איך קרן האור קופצת מ"הילד" ל"התפוח"! בסוף בדקו את האורחים — כאן מתחיל ה-Fine-Tuning והם מתחילים להיפרד!',
    component: <Slide05Attention />,
  },
  {
    id: 'neural-net',
    title: 'שלב 5: איך מוח דיגיטלי מקבל החלטות?',
    shortTitle: 'קבלת החלטות',
    mood: 'discovery',
    showMysteryCheckIn: true,
    mapStage: 4,
    bigPictureBridge: 'אחרי שהמילים חיברו חוטים — המחשב משלב את כל הרמזים ביחד כדי לקבל החלטה!',
    presenterNote:
      'לחצו על 4 התרחישים (ים, כדורגל, קולנוע, גיימינג) והראו איך כל שילוב קלטים מדליק החלטה אחרת! לחצו "בלבל משקולות" להראות מה קורה בלי אימון.',
    component: <Slide06NeuralNet />,
  },
  {
    id: 'transformer',
    title: 'שלב 6: איך כל החלקים מתחברים למכונה אחת?',
    shortTitle: 'הכול מתחבר',
    mood: 'discovery',
    showMysteryCheckIn: true,
    mapStage: 5,
    bigPictureBridge: 'מחברים את כל השלבים שראינו לפס ייצור אחד שלם — למכונה הזו קוראים "טרנספורמר"!',
    presenterNote:
      'לחצו "שגר משפט! 🚀" כדי לראות את כל 5 התחנות שלמדנו עובדות יחד כטרנספורמר אחד! בסוף בדקו את האורחים — הרמזים כבר ממש ברורים!',
    component: <Slide06Transformer />,
  },
  {
    id: 'training',
    title: 'שלב 7: איך המוח לומד מטעויות?',
    shortTitle: 'ללמוד מטעויות',
    mood: 'mystery',
    showMysteryCheckIn: true,
    mapStage: 6,
    bigPictureBridge: 'בנינו את המכונה — אבל בהתחלה היא לא יודעת כלום! ככה היא קוראת, טועה, ומתקנת את עצמה.',
    presenterNote:
      'הראו את כלל הזהב: "מודל יודע רק את מה שהוא קרא!" בדקו בפעם האחרונה את האורחים לפני החשיפה!',
    component: <Slide07TrainingLoop />,
  },
  {
    id: 'reveal',
    title: 'החשיפה הכפולה! 🎭',
    shortTitle: 'החשיפה!',
    mood: 'finale',
    showMysteryCheckIn: false,
    mapStage: 7,
    bigPictureBridge: 'הכול מתחבר: שני טרנספורמרים אמיתיים התאמנו כאן מולכם (Pre-Training → Fine-Tuning)!',
    presenterNote:
      'תנו לכיתה לצעוק את הניחושים שלהם (מדען ואמן!) — ואז לחצו על כפתור החשיפה והראו את גרף ה-Loss עם קו תחילת ה-Fine-Tuning!',
    component: <Slide08Reveal />,
  },
  {
    id: 'finale',
    title: 'הגמר הגדול: שאלו את שני המודלים!',
    shortTitle: 'הגמר הגדול',
    mood: 'finale',
    showMysteryCheckIn: false,
    presenterNote:
      'העבירו את השליטה לכיתה! נסו התחלות משפט שונות ושחקו עם הטמפרטורה כדי לראות את ההבדל בין המדען לאמן!',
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
