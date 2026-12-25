import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowLeftRight,
  ChevronLeft,
  ChevronRight,
  Eye,
  HelpCircle,
  Play,
  RotateCcw,
  Search,
  Sparkles,
  Tag,
  Unlink,
} from 'lucide-react';
import { DeepDiveDrawer } from '../components/DeepDiveDrawer';
import { soundEngine } from '../audio/soundEngine';

const BEATS = [
  { id: 'problem', pill: 'א. הבעיה' },
  { id: 'solution', pill: 'ב. הפתרון: בניית הקשר בשלבים' },
  { id: 'riddle', pill: 'ג. דוגמה חיה: מי זה "הוא"?' },
] as const;

const BUILD_STEPS = [
  { id: 1, label: '1. תגי שם ("מי אני?")' },
  { id: 2, label: '2. שאלה + חצים' },
  { id: 3, label: '3. עדכון המשמעות!' },
] as const;

const QKVYouTubeBridge: React.FC = () => {
  const [queryIdx, setQueryIdx] = useState(0);
  const queries = [
    {
      q: 'מי מהיר ורץ בחצר?',
      scores: [91, 6, 3],
      result: '91% התאמה ל"הכלב" — החץ של "הוא" ננעל על הכלב!',
    },
    {
      q: 'מי עגול ומתגלגל על הדשא?',
      scores: [4, 93, 3],
      result: '93% התאמה ל"הכדור" — החץ של "הוא" עובר לכדור!',
    },
    {
      q: 'מי טיפסה בחזרה לעץ?',
      scores: [5, 2, 93],
      result: '93% התאמה ל"החתולה" — החץ של "והיא" ננעל על החתולה!',
    },
  ];
  const keys = [
    { k: 'תגית מילה #1: "הכלב" (חיה, רץ, זכר)', v: 'מידע על הכלב' },
    { k: 'תגית מילה #2: "הכדור" (צעצוע, עגול, זכר)', v: 'מידע על הכדור' },
    { k: 'תגית מילה #3: "החתולה" (חיה, מטפסת, נקבה)', v: 'מידע על החתולה' },
  ];

  const cur = queries[queryIdx];

  return (
    <div className="space-y-4">
      <div className="p-4 rounded-2xl bg-amber-950/40 border border-amber-400/35 space-y-1">
        <div className="text-xs font-extrabold text-amber-300">תחשבו על זה כמו חיפוש ביוטיוב!</div>
        <p className="text-sm text-white">
          איך מילה כמו <strong>"הוא"</strong> מוצאת למי לחבר את החץ שלה? בעזרת 3 תפקידים שכל מילה מקבלת:
          <strong className="text-violet-300"> שאלת חיפוש (Query)</strong>,{' '}
          <strong className="text-cyan-300">תגית זיהוי (Key)</strong>, ו<strong className="text-emerald-300">תוכן (Value)</strong>!
        </p>
      </div>

      <div className="space-y-2">
        <div className="text-xs font-extrabold text-violet-300">
          1. בחרו את שאלת החיפוש — <span className="font-mono">Query (Q)</span>:
        </div>
        <div className="flex flex-wrap gap-2">
          {queries.map((item, idx) => (
            <button
              key={item.q}
              onClick={() => {
                soundEngine.playPop();
                setQueryIdx(idx);
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                queryIdx === idx
                  ? 'bg-violet-600 border-violet-300 text-white shadow'
                  : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
              }`}
            >
              <Search className="w-3.5 h-3.5" />
              <span>Q: {item.q}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2.5 p-4 rounded-2xl bg-slate-950/90 border border-slate-800">
        {/* Explicit Column Headers for K, Q·K (%), and V */}
        <div className="grid grid-cols-12 gap-3 pb-2 border-b border-slate-800 text-[11px] font-extrabold">
          <div className="col-span-5 text-cyan-300">2. תגית זיהוי — Key (K)</div>
          <div className="col-span-4 text-amber-300 text-center">התאמה: softmax(Q · Kᵀ / √d_k)</div>
          <div className="col-span-3 text-emerald-300 text-left">3. תוכן שנשאב — Value (V)</div>
        </div>

        {keys.map((item, i) => (
          <div key={item.k} className="grid grid-cols-12 gap-3 items-center">
            <div className="col-span-5 flex items-center gap-2 text-xs md:text-sm font-semibold text-cyan-200">
              <span className="px-1.5 py-0.5 rounded-md bg-cyan-500/20 border border-cyan-400/40 text-cyan-300 font-mono text-[11px] font-black shrink-0">
                K{i + 1}
              </span>
              <span>{item.k}</span>
            </div>
            <div className="col-span-4 flex items-center gap-2">
              <div className="flex-1 h-5 rounded-lg bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-l from-violet-500 to-cyan-400 transition-all duration-500"
                  style={{ width: `${cur.scores[i]}%` }}
                />
              </div>
              <span className="w-10 text-left font-mono text-xs font-black text-amber-300">{cur.scores[i]}%</span>
            </div>
            <div className="col-span-3 flex items-center justify-end gap-1.5">
              <span className="text-xs px-2 py-0.5 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-200 font-semibold">
                {item.v}
              </span>
              <span className="px-1.5 py-0.5 rounded-md bg-emerald-500/25 border border-emerald-400/40 text-emerald-300 font-mono text-[11px] font-black shrink-0">
                V{i + 1}
              </span>
            </div>
          </div>
        ))}

        {/* Weighted Output Blend Formula */}
        <div className="pt-2.5 border-t border-slate-800 space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-extrabold text-emerald-300">תוצאת הערבוב המשוקלל (Attention Output):</span>
            <code className="font-mono text-cyan-200 bg-slate-900 px-2.5 py-1 rounded-lg border border-slate-700" dir="ltr">
              {cur.scores[0]}%·V1 + {cur.scores[1]}%·V2 + {cur.scores[2]}%·V3
            </code>
          </div>
          <div className="text-xs text-amber-200 font-bold">{cur.result}</div>
        </div>
      </div>

      <div className="p-3 rounded-xl bg-slate-950/90 border border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
        <span>הנוסחה המפורסמת מהמאמר שהמציא את ה-Transformer:</span>
        <code className="font-mono text-amber-300 font-bold" dir="ltr">
          Attention(Q, K, V) = softmax( (Q · Kᵀ) / √d_k ) · V
        </code>
      </div>
    </div>
  );
};

const SameWordTwoMeaningsLab: React.FC = () => {
  const [layer, setLayer] = useState<0 | 1 | 2>(0);

  const layerMeta = [
    {
      id: 0 as const,
      label: 'קומה 0: מילון + מיקום',
      summary:
        'בכניסה, שני העותקים של "תפס" שולפים בדיוק את אותו סט מספרים בסיסי מהמילון הקבוע — ההבדל היחיד ביניהם כרגע הוא המיקום במשפט (#2 מול #6).',
      copy1: {
        bars: [
          { name: 'פיזי / חפץ', val: 45, color: 'bg-amber-400' },
          { name: 'מחשבה / הבנה', val: 45, color: 'bg-violet-400' },
          { name: 'מיקום במשפט', val: 20, color: 'bg-cyan-400' },
        ],
        tag: 'K (תג): פעולה כללית • מיקום #2',
        note: 'עדיין לא דיברה עם "הכלב" ו"כדור"',
      },
      copy2: {
        bars: [
          { name: 'פיזי / חפץ', val: 45, color: 'bg-amber-400' },
          { name: 'מחשבה / הבנה', val: 45, color: 'bg-violet-400' },
          { name: 'מיקום במשפט', val: 80, color: 'bg-cyan-400' },
        ],
        tag: 'K (תג): פעולה כללית • מיקום #6',
        note: 'עדיין לא דיברה עם "הילד" ו"הרעיון"',
      },
    },
    {
      id: 1 as const,
      label: 'קומה 1: חצי הקשב (Attention)',
      summary:
        'שני העותקים עוברים דרך אותם 3 פילטרים קבועים של הקומה — אבל כל עותק שולח חצים לשכנים שלו ומתעדכן מקומית!',
      copy1: {
        bars: [
          { name: 'פיזי / חפץ', val: 92, color: 'bg-amber-400' },
          { name: 'מחשבה / הבנה', val: 12, color: 'bg-violet-400' },
          { name: 'מיקום במשפט', val: 20, color: 'bg-cyan-400' },
        ],
        tag: 'חצים אל: "הכלב" + "כדור"',
        note: 'סט המספרים הזמני זז לכיוון תפיסה פיזית!',
      },
      copy2: {
        bars: [
          { name: 'פיזי / חפץ', val: 10, color: 'bg-amber-400' },
          { name: 'מחשבה / הבנה', val: 94, color: 'bg-violet-400' },
          { name: 'מיקום במשפט', val: 80, color: 'bg-cyan-400' },
        ],
        tag: 'חצים אל: "הילד" + "הרעיון"',
        note: 'סט המספרים הזמני זז לכיוון הבנה שכלית!',
      },
    },
    {
      id: 2 as const,
      label: 'קומה 2: תגים (Q, K, V) שונים לגמרי!',
      summary:
        'בקומה 2 שניהם עוברים שוב דרך אותם פילטרים קבועים — ומכיוון שסט המספרים הזמני של כל עותק כבר שונה, יוצאים להם תגים ושאלות שונים לחלוטין! (המילון הקבוע לא השתנה בכלל.)',
      copy1: {
        bars: [
          { name: 'פיזי / חפץ', val: 96, color: 'bg-amber-400' },
          { name: 'מחשבה / הבנה', val: 8, color: 'bg-violet-400' },
          { name: 'מיקום במשפט', val: 20, color: 'bg-cyan-400' },
        ],
        tag: 'K חדש: "תפיסה פיזית של חפץ"',
        note: 'המילה "תפס" #1 = לתפוס כדור ביד/בפה',
      },
      copy2: {
        bars: [
          { name: 'פיזי / חפץ', val: 7, color: 'bg-amber-400' },
          { name: 'מחשבה / הבנה', val: 97, color: 'bg-violet-400' },
          { name: 'מיקום במשפט', val: 80, color: 'bg-cyan-400' },
        ],
        tag: 'K חדש: "הבנה של רעיון"',
        note: 'המילה "תפס" #2 = להבין רעיון בראש',
      },
    },
  ];

  const cur = layerMeta[layer];

  return (
    <div className="space-y-3.5">
      {/* Sentence Banner */}
      <div className="p-3.5 rounded-2xl bg-slate-950/90 border border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <div className="text-sm md:text-base font-black text-white flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-bold text-slate-400 ml-1">משפט אחד, אותה מילה פעמיים:</span>
          <span>"הכלב</span>
          <span className="px-2 py-0.5 rounded-lg bg-amber-500/25 border border-amber-400 text-amber-200">תפס (#2)</span>
          <span>כדור, והילד</span>
          <span className="px-2 py-0.5 rounded-lg bg-violet-500/25 border border-violet-400 text-violet-200">תפס (#6)</span>
          <span>את הרעיון"</span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {layerMeta.map((l) => (
            <button
              key={l.id}
              onClick={() => {
                soundEngine.playPop();
                setLayer(l.id);
              }}
              className={`px-3 py-1 rounded-xl text-xs font-extrabold border transition cursor-pointer ${
                layer === l.id
                  ? 'bg-cyan-600 border-cyan-300 text-white shadow'
                  : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {l.label}
            </button>
          ))}
        </div>
      </div>

      {/* Shared Layer Filters Callout (No Matrix Jargon!) */}
      <div className="px-3.5 py-2 rounded-xl bg-cyan-950/40 border border-cyan-500/35 flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="text-cyan-100 font-bold">
          בכל קומה יש <strong className="text-amber-300">3 פילטרים קבועים</strong> (פילטר שאלה, פילטר תג, פילטר תוכן) שמשותפים לכל המילים — אבל כל מופע מכניס לתוכם את <strong>סט המספרים הזמני שלו</strong>!
        </span>
        <span className="px-2.5 py-0.5 rounded-lg bg-slate-900 border border-slate-700 text-amber-300 font-extrabold">
          סט מספרים שונה נכנס ← תג שונה יוצא!
        </span>
      </div>

      {/* Side-by-Side Comparison of Copy #1 vs Copy #2 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[
          {
            title: 'עותק #1: "תפס" (מיקום 2 — ליד הכלב והכדור)',
            accent: 'border-amber-400/50 bg-amber-950/20',
            badge: 'bg-amber-500/20 text-amber-200 border-amber-400/40',
            data: cur.copy1,
          },
          {
            title: 'עותק #2: "תפס" (מיקום 6 — ליד הילד והרעיון)',
            accent: 'border-violet-400/50 bg-violet-950/20',
            badge: 'bg-violet-500/20 text-violet-200 border-violet-400/40',
            data: cur.copy2,
          },
        ].map((card) => (
          <div key={card.title} className={`p-4 rounded-2xl border space-y-3 ${card.accent}`}>
            <div className="flex items-center justify-between gap-2">
              <div className="font-black text-sm text-white">{card.title}</div>
            </div>

            <div className="space-y-2">
              {card.data.bars.map((b) => (
                <div key={b.name} className="flex items-center gap-2 text-xs">
                  <span className="w-28 text-slate-300 font-bold">{b.name}</span>
                  <div className="flex-1 h-4 rounded-md bg-slate-900 border border-slate-800 overflow-hidden">
                    <div
                      className={`h-full ${b.color} transition-all duration-500`}
                      style={{ width: `${b.val}%` }}
                    />
                  </div>
                  <span className="w-9 text-left font-mono text-slate-200 font-bold">{b.val}%</span>
                </div>
              ))}
            </div>

            <div className={`px-3 py-1.5 rounded-xl border text-xs font-extrabold ${card.badge}`}>
              {card.data.tag}
            </div>
            <div className="text-xs text-slate-300 font-semibold">{card.data.note}</div>
          </div>
        ))}
      </div>

      {/* Bottom Summary */}
      <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/35 text-xs md:text-sm font-bold text-emerald-100">
        {cur.summary}
      </div>
    </div>
  );
};

interface StoryRiddle {
  id: string;
  tabLabel: string;
  baseWords: [string, string, string, string, string, string, string];
  optA: { word: string; buttonLabel: string; targetIdx: number; targetName: string; pct: number; explain: string };
  optB: { word: string; buttonLabel: string; targetIdx: number; targetName: string; pct: number; explain: string };
}

const RIDDLES: StoryRiddle[] = [
  {
    id: 'dog-ball',
    tabLabel: 'חידה 1: הכלב והכדור (שניהם זכר!)',
    baseWords: ['הכלב', 'תפס', 'את', 'הכדור', 'כי', 'הוא', 'היה'],
    optA: {
      word: 'מהיר',
      buttonLabel: '"...כי הוא היה מהיר"',
      targetIdx: 0,
      targetName: 'הכלב',
      pct: 78,
      explain: 'גם הכלב וגם הכדור הם זכר! אבל ההקשר של "מהיר" מתאים למי שרץ ותופס ← החץ של "הוא" ננעל (78%) על "הכלב"!',
    },
    optB: {
      word: 'עגול',
      buttonLabel: '"...כי הוא היה עגול"',
      targetIdx: 3,
      targetName: 'הכדור',
      pct: 81,
      explain: 'שינינו רק מילה אחת ל"עגול" ← והחץ של "הוא" קפץ מיד (81%) אל "הכדור"!',
    },
  },
  {
    id: 'boy-apple',
    tabLabel: 'חידה 2: הילד והתפוח (שניהם זכר!)',
    baseWords: ['הילד', 'אכל', 'את', 'התפוח', 'כי', 'הוא', 'היה'],
    optA: {
      word: 'רעב',
      buttonLabel: '"...כי הוא היה רעב"',
      targetIdx: 0,
      targetName: 'הילד',
      pct: 77,
      explain: 'תפוח לא יכול להיות "רעב" ← המילה "הוא" מחברת מיד את החץ שלה (77%) אל "הילד"!',
    },
    optB: {
      word: 'טעים',
      buttonLabel: '"...כי הוא היה טעים"',
      targetIdx: 3,
      targetName: 'התפוח',
      pct: 80,
      explain: 'כשכתוב "טעים" ← המילה "הוא" מבינה שמדובר באוכל ומזיזה את החץ (80%) אל "התפוח"!',
    },
  },
];

// Beat 1 ("הפתרון"): Question + Name-Tag + Step-by-Step Context Build
const SOLUTION_WORDS = [
  { word: 'הכלב', tag: 'חיה • זכר • רץ' },
  { word: 'המהיר', tag: 'תכונה • מהירות' },
  { word: 'תפס', tag: 'פעולה • תפיסה' },
  { word: 'כדור', tag: 'חפץ • זכר • עגול' },
  { word: 'אדום', tag: 'תכונה • צבע' },
];

const SOLUTION_LINKS: Record<
  number,
  {
    question: string;
    arcs: Array<{ to: number; label: string; color: string; pct: number }>;
    before: string;
    after: string;
  }
> = {
  2: {
    question: 'מי ביצע תפיסה? ואת מה אפשר לתפוס?',
    arcs: [
      { to: 0, label: 'מי תפס? הכלב! (49%)', color: '#fbbf24', pct: 49 },
      { to: 3, label: 'את מה? כדור! (44%)', color: '#34d399', pct: 44 },
    ],
    before: '"תפס" (סתם פעולה לבד)',
    after: '"הכלב תפס כדור!" (פעולה עם מבצע ומטרה)',
  },
  1: {
    question: 'איזו דמות במשפט יכולה לרוץ מהר?',
    arcs: [{ to: 0, label: 'מי מהיר? הכלב! (86%)', color: '#fbbf24', pct: 86 }],
    before: '"המהיר" (סתם תכונה)',
    after: '"הכלב המהיר!" (שייך לכלב, לא לכדור)',
  },
  4: {
    question: 'איזה חפץ במשפט אני צובע באדום?',
    arcs: [{ to: 3, label: 'מה אדום? הכדור! (88%)', color: '#34d399', pct: 88 }],
    before: '"אדום" (סתם צבע)',
    after: '"כדור אדום!" (שייך לכדור, לא לכלב)',
  },
  0: {
    question: 'אילו תכונות ופעולות שייכות לי?',
    arcs: [
      { to: 1, label: 'תכונה: מהיר (46%)', color: '#38bdf8', pct: 46 },
      { to: 2, label: 'פעולה: תפס (44%)', color: '#fbbf24', pct: 44 },
    ],
    before: '"הכלב" (חיה בודדת)',
    after: '"הכלב המהיר שתפס!" (אוסף את ההקשר שלו)',
  },
  3: {
    question: 'מה הצבע שלי ומה קרה לי בסיפור?',
    arcs: [
      { to: 4, label: 'צבע: אדום (48%)', color: '#f472b6', pct: 48 },
      { to: 2, label: 'קרה לי: נתפס (42%)', color: '#34d399', pct: 42 },
    ],
    before: '"כדור" (חפץ בודד)',
    after: '"כדור אדום שנתפס!" (אוסף את ההקשר שלו)',
  },
};

export const Slide05Attention: React.FC = () => {
  const [beat, setBeat] = useState(0);
  const [solIdx, setSolIdx] = useState(2); // Default on Beat 1: "תפס"
  const [buildStep, setBuildStep] = useState<1 | 2 | 3>(1);
  const [isAnimatingBuild, setIsAnimatingBuild] = useState(false);

  const [riddleIdx, setRiddleIdx] = useState(0);
  const [pickB, setPickB] = useState(false);
  const [selectedIdx, setSelectedIdx] = useState(5); // Default on Beat 2: "הוא"

  // Beat 1 measured centers
  const solStageRef = useRef<HTMLDivElement | null>(null);
  const solWordRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [solCenters, setSolCenters] = useState<{ width: number; xs: number[] }>({
    width: 820,
    xs: [740, 575, 410, 245, 80],
  });

  // Beat 2 measured centers
  const stageRef = useRef<HTMLDivElement | null>(null);
  const wordRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [centers, setCenters] = useState<{ width: number; xs: number[] }>({
    width: 960,
    xs: [900, 780, 660, 540, 420, 300, 180, 60],
  });

  const riddle = RIDDLES[riddleIdx];
  const activeOpt = pickB ? riddle.optB : riddle.optA;
  const words = [...riddle.baseWords, activeOpt.word];

  // Manual play button if teacher wants to watch 1 -> 2 -> 3 automatically
  const playBuildSequence = () => {
    setBuildStep(1);
    setIsAnimatingBuild(true);
  };

  // Never auto-play when entering Beat 1; always start calmly on Step 1
  useEffect(() => {
    setIsAnimatingBuild(false);
    if (beat === 1) {
      setBuildStep(1);
    }
  }, [beat]);

  useEffect(() => {
    if (!isAnimatingBuild) return;
    if (buildStep === 1) {
      const t = window.setTimeout(() => {
        soundEngine.playPop();
        setBuildStep(2);
      }, 1150);
      return () => clearTimeout(t);
    }
    if (buildStep === 2) {
      const t = window.setTimeout(() => {
        soundEngine.playPop();
        setBuildStep(3);
        setIsAnimatingBuild(false);
      }, 1250);
      return () => clearTimeout(t);
    }
  }, [isAnimatingBuild, buildStep]);

  const stepForward = () => {
    setIsAnimatingBuild(false);
    if (beat === 1 && buildStep < 3) {
      soundEngine.playPop();
      setBuildStep((s) => (s + 1) as 1 | 2 | 3);
      return true;
    }
    if (beat < BEATS.length - 1) {
      soundEngine.playPop();
      setBeat((b) => b + 1);
      return true;
    }
    return false;
  };

  const stepBackward = () => {
    setIsAnimatingBuild(false);
    if (beat === 1 && buildStep > 1) {
      soundEngine.playPop();
      setBuildStep((s) => (s - 1) as 1 | 2 | 3);
      return true;
    }
    if (beat > 0) {
      soundEngine.playPop();
      setBeat((b) => b - 1);
      return true;
    }
    return false;
  };

  // Presenter clicker / keyboard stepping through beats & Beat 1 sub-steps manually
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (e.key === ' ' || e.key === 'ArrowLeft' || e.key === 'PageDown') {
        if ((beat === 1 && buildStep < 3) || beat < BEATS.length - 1) {
          e.preventDefault();
          stepForward();
        }
      } else if (e.key === 'ArrowRight' || e.key === 'PageUp') {
        if ((beat === 1 && buildStep > 1) || beat > 0) {
          e.preventDefault();
          stepBackward();
        }
      }
    };
    window.addEventListener('keydown', onKey, { capture: true });
    return () => window.removeEventListener('keydown', onKey, { capture: true });
  }, [beat, buildStep]);

  // Measure Beat 1 word centers
  useLayoutEffect(() => {
    if (beat !== 1) return;
    const measure = () => {
      const box = solStageRef.current;
      if (!box) return;
      const boxRect = box.getBoundingClientRect();
      const xs = SOLUTION_WORDS.map((_, i) => {
        const el = solWordRefs.current[i];
        if (!el) return boxRect.width - ((i + 0.5) * boxRect.width) / SOLUTION_WORDS.length;
        const r = el.getBoundingClientRect();
        return r.left + r.width / 2 - boxRect.left;
      });
      setSolCenters({ width: Math.max(320, boxRect.width), xs });
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [beat, solIdx, buildStep]);

  // Measure Beat 2 word centers
  useLayoutEffect(() => {
    if (beat !== 2) return;
    const measure = () => {
      const box = stageRef.current;
      if (!box) return;
      const boxRect = box.getBoundingClientRect();
      const xs = words.map((_, i) => {
        const el = wordRefs.current[i];
        if (!el) return boxRect.width - ((i + 0.5) * boxRect.width) / words.length;
        const r = el.getBoundingClientRect();
        return r.left + r.width / 2 - boxRect.left;
      });
      setCenters({ width: Math.max(320, boxRect.width), xs });
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [beat, riddleIdx, pickB, selectedIdx, words.length]);

  const getWeights = (fromIdx: number): number[] => {
    if (fromIdx === 5) {
      return !pickB
        ? [0.78, 0.04, 0.01, 0.03, 0.01, 0.01, 0.01, 0.11]
        : [0.03, 0.03, 0.01, 0.80, 0.01, 0.01, 0.01, 0.10];
    }
    if (fromIdx === 7) {
      return !pickB
        ? [0.58, 0.08, 0.02, 0.04, 0.02, 0.24, 0.02, 0.0]
        : [0.04, 0.06, 0.02, 0.62, 0.02, 0.22, 0.02, 0.0];
    }
    if (fromIdx === 1) {
      return [0.46, 0.05, 0.06, 0.36, 0.01, 0.03, 0.01, 0.02];
    }
    return [0.24, 0.2, 0.06, 0.24, 0.04, 0.12, 0.04, 0.06];
  };

  const weights = getWeights(selectedIdx);
  const activeSol = SOLUTION_LINKS[solIdx];

  return (
    <div className="w-full h-full min-h-[520px] flex flex-col justify-between rounded-[2rem] bg-gradient-to-b from-slate-900/85 via-slate-950/92 to-slate-950/96 border border-amber-500/30 shadow-2xl px-6 md:px-10 py-3 relative overflow-hidden">
      {/* Top Bar: Beat Pills + Deep Dive */}
      <div className="flex flex-wrap items-center justify-between gap-2 z-10">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-200 text-xs font-extrabold">
            חלק ב׳ • שלב 3: הבנת המשפט כולו
          </span>
          {BEATS.map((b, idx) => {
            const active = idx === beat;
            const done = idx < beat;
            return (
              <button
                key={b.id}
                onClick={() => {
                  soundEngine.playPop();
                  setBeat(idx);
                }}
                className={`px-3 py-1 rounded-full text-xs font-extrabold transition-all cursor-pointer ${
                  active
                    ? 'bg-gradient-to-l from-amber-500 to-orange-500 text-slate-950 shadow-lg scale-105'
                    : done
                    ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/25'
                    : 'bg-slate-800/60 text-slate-400 hover:text-slate-200'
                }`}
              >
                {b.pill}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          {beat > 0 && (
            <button
              onClick={() => {
                soundEngine.playPop();
                setBeat(0);
              }}
              className="inline-flex items-center gap-1 text-xs font-bold text-slate-400 hover:text-white transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>מהתחלה</span>
            </button>
          )}
          <DeepDiveDrawer
            title="איך חיבור החצים עובד במתמטיקה? (מנגנון הקשב — Q, K, V)"
            subtitle="בשפת המדענים קוראים לשלב 3 'קשב עצמי' (Self-Attention)"
            tabs={[
              {
                id: 'youtube',
                label: 'הסוד של Q, K, V (כמו חיפוש ביוטיוב!)',
                content: <QKVYouTubeBridge />,
              },
              {
                id: 'sameword',
                label: 'אותה מילה פעמיים? (איך Q, K, V משתנים בין קומות)',
                content: <SameWordTwoMeaningsLab />,
              },
              {
                id: 'multihead',
                label: 'למה יש עשרות חצים במקביל? (Multi-Head)',
                content: (
                  <div className="space-y-4">
                    <p className="text-sm text-slate-200 leading-relaxed">
                      תדמיינו שכיתה שלמה של בלשים קוראת את המשפט באותו רגע, וכל בלש מחפש קשר מסוג אחר:
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                      <div className="p-4 rounded-2xl bg-violet-950/50 border border-violet-500/35 space-y-1">
                        <div className="font-bold text-violet-300 text-sm">ראש קשב #1: בלש כינויים</div>
                        <p className="text-slate-300">בודק למי שייכות מילים כמו "הוא", "היא", "שלו".</p>
                      </div>
                      <div className="p-4 rounded-2xl bg-cyan-950/50 border border-cyan-500/35 space-y-1">
                        <div className="font-bold text-cyan-300 text-sm">ראש קשב #2: בלש פעולות</div>
                        <p className="text-slate-300">מחבר בין מי עשה את הפעולה (הכלב) למה שהוא תפס (הכדור).</p>
                      </div>
                      <div className="p-4 rounded-2xl bg-amber-950/50 border border-amber-500/35 space-y-1">
                        <div className="font-bold text-amber-300 text-sm">ראש קשב #3: בלש תכונות</div>
                        <p className="text-slate-300">בודק אילו תכונות באזורי המפה מתאימות זו לזו (עגול ← כדור, מהיר ← כלב).</p>
                      </div>
                    </div>
                  </div>
                ),
              },
            ]}
          />
        </div>
      </div>

      {/* MAIN STAGE — 3 CLEAN BEATS */}
      <div className="flex-1 flex flex-col justify-center py-1 z-10">
        {/* BEAT 0: THE PROBLEM — Isolated words != Whole Sentence! */}
        {beat === 0 && (
          <div key="b0" className="w-full max-w-5xl mx-auto text-center space-y-4 animate-slide-up">
            <h2 className="text-2xl md:text-4xl font-black text-white leading-tight">
              הבעיה: להבין כל מילה לבד ≠ להבין את כל המשפט!
            </h2>

            <div className="p-5 rounded-3xl bg-slate-950/85 border border-rose-500/35 space-y-3">
              <div className="inline-flex items-center gap-2 text-xs font-extrabold text-rose-300 px-3 py-1 rounded-full bg-rose-500/15 border border-rose-400/35">
                <Unlink className="w-3.5 h-3.5" />
                <span>כרגע (אחרי שלבים 1–2): כל מילה סגורה בבועה משלה — ולא מדברת עם שאר המילים!</span>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                {SOLUTION_WORDS.map((item) => (
                  <div
                    key={item.word}
                    className="px-5 py-3 rounded-2xl bg-slate-900 border-2 border-dashed border-slate-600 text-xl md:text-2xl font-black text-slate-200 shadow-inner"
                  >
                    {item.word}
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-right">
              <div className="p-4 rounded-3xl bg-slate-900/80 border border-rose-500/35 space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-extrabold text-rose-300">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>בעיה 1: מי תיאר את מי? ומי עשה למי?</span>
                </div>
                <div className="text-base font-black text-white">"הכלב המהיר תפס כדור אדום"</div>
                <p className="text-xs md:text-sm text-slate-300 leading-relaxed">
                  בלי לחבר בין המילים, המחשב לא יודע אם <strong className="text-amber-300">הכלב</strong> הוא אדום או <strong className="text-emerald-300">הכדור</strong> הוא מהיר — או מי תפס את מי!
                </p>
              </div>

              <div className="p-4 rounded-3xl bg-slate-900/80 border border-amber-500/35 space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-extrabold text-amber-300">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>בעיה 2: מילים שתלויות בכל המשפט</span>
                </div>
                <div className="text-base font-black text-white">
                  "הכלב תפס את הכדור כי <span className="text-amber-300 underline">הוא</span> היה עגול"
                </div>
                <p className="text-xs md:text-sm text-slate-300 leading-relaxed">
                  למילה <strong className="text-amber-300">"הוא"</strong> אין שום משמעות לבד — אפשר להבין מי זה "הוא" רק כשקוראים את <strong className="text-white">המשפט ככללותו</strong>!
                </p>
              </div>
            </div>
          </div>
        )}

        {/* BEAT 1: THE SOLUTION — Question + Name-Tag + Step-by-Step Build! */}
        {beat === 1 && (
          <div key="b1" className="w-full max-w-5xl mx-auto text-center space-y-2.5 animate-slide-up">
            {/* Compact Title + 3-Step Build Stepper + Play Button */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xl md:text-2xl font-black text-white">
                הפתרון: משחק "תגי השם והשאלות" (כך נבנים החצים!)
              </h2>

              <div className="flex flex-wrap items-center gap-1.5">
                {BUILD_STEPS.map((st) => (
                  <button
                    key={st.id}
                    onClick={() => {
                      soundEngine.playPop();
                      setIsAnimatingBuild(false);
                      setBuildStep(st.id);
                    }}
                    className={`px-2.5 py-1 rounded-xl text-xs font-extrabold border transition cursor-pointer ${
                      buildStep === st.id
                        ? 'bg-cyan-500/25 border-cyan-300 text-white shadow'
                        : buildStep > st.id
                        ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300'
                        : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
                <button
                  onClick={() => {
                    soundEngine.playPop();
                    playBuildSequence();
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black transition cursor-pointer"
                >
                  <Play className="w-3 h-3 fill-current" />
                  <span>{isAnimatingBuild ? 'בונה...' : 'הפעל בשלבים'}</span>
                </button>
              </div>
            </div>

            {/* Interactive Question Banner (Appears in Steps 2 & 3) */}
            <div
              className={`px-4 py-2 rounded-2xl border flex items-center justify-center gap-2.5 text-xs md:text-sm font-bold transition-all duration-300 ${
                buildStep >= 2
                  ? 'bg-violet-950/55 border-violet-400/55 text-violet-100 opacity-100'
                  : 'bg-slate-900/70 border-slate-700 text-slate-300 opacity-90'
              }`}
            >
              {buildStep === 1 ? (
                <>
                  <Tag className="w-4 h-4 text-cyan-300 shrink-0" />
                  <span>
                    <strong>צעד 1 — תגי שם:</strong> לכל מילה יש תג שם ("מי אני?") שנבנה מתוך סט המספרים שלה משקף 4!
                  </span>
                </>
              ) : (
                <>
                  <HelpCircle className="w-4 h-4 text-amber-300 shrink-0" />
                  <span>
                    <strong>צעד 2 — שלט השאלה של "{SOLUTION_WORDS[solIdx].word}":</strong>{' '}
                    <span className="text-amber-200 font-black">"{activeSol.question}"</span>
                    <span className="text-slate-400 mr-2 hidden sm:inline">(לחצו על כל מילה כדי להחליף שאלה!)</span>
                  </span>
                </>
              )}
            </div>

            {/* Arc + Word Cards Stage */}
            <div
              ref={solStageRef}
              className="rounded-3xl bg-slate-950/90 border border-emerald-500/35 px-5 py-3 relative"
            >
              <svg
                width={solCenters.width}
                height={104}
                viewBox={`0 0 ${solCenters.width} 104`}
                className="w-full h-[104px] overflow-visible pointer-events-none -mx-5"
              >
                <defs>
                  <filter id="solGlow" filterUnits="userSpaceOnUse">
                    <feGaussianBlur stdDeviation="2.5" result="b" />
                    <feMerge>
                      <feMergeNode in="b" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>
                {buildStep >= 2 &&
                  activeSol.arcs.map((arc, i) => {
                    const x1 = solCenters.xs[solIdx] ?? 400;
                    const x2 = solCenters.xs[arc.to] ?? 200;
                    const midX = (x1 + x2) / 2;
                    const arcH = Math.min(88, 42 + Math.abs(x1 - x2) * 0.18);
                    const yBase = 98;
                    return (
                      <g key={`${solIdx}-${arc.to}-${i}`}>
                        <path
                          d={`M ${x1} ${yBase} Q ${midX} ${yBase - arcH} ${x2} ${yBase - 5}`}
                          fill="none"
                          stroke={arc.color}
                          strokeWidth={buildStep === 3 ? 6 : 4.5}
                          strokeDasharray={buildStep === 2 ? '8 5' : undefined}
                          strokeLinecap="round"
                          filter="url(#solGlow)"
                        />
                        <polygon
                          points={`${x2},${yBase + 1} ${x2 - 7},${yBase - 11} ${x2 + 7},${yBase - 11}`}
                          fill={arc.color}
                        />
                        <text
                          x={midX}
                          y={Math.max(14, yBase - arcH / 2 - 10)}
                          textAnchor="middle"
                          fill={arc.color}
                          fontSize="13"
                          fontWeight="900"
                        >
                          {arc.label}
                        </text>
                      </g>
                    );
                  })}
              </svg>

              <div className="grid grid-cols-5 gap-2.5 -mt-1">
                {SOLUTION_WORDS.map((item, idx) => {
                  const isSel = buildStep >= 2 && idx === solIdx;
                  const hit = buildStep >= 2 ? activeSol.arcs.find((a) => a.to === idx) : undefined;
                  return (
                    <button
                      key={item.word}
                      ref={(el) => {
                        solWordRefs.current[idx] = el;
                      }}
                      onClick={() => {
                        soundEngine.playPop();
                        setIsAnimatingBuild(false);
                        setSolIdx(idx);
                        if (buildStep === 1) setBuildStep(2);
                      }}
                      className={`py-2.5 px-2 rounded-2xl font-black border-2 transition-all cursor-pointer flex flex-col items-center gap-1 ${
                        isSel
                          ? 'bg-amber-400 text-slate-950 border-amber-200 scale-105 shadow-xl'
                          : hit
                          ? 'bg-emerald-500/25 text-white border-emerald-400 scale-105 shadow-[0_0_20px_rgba(16,185,129,0.3)]'
                          : 'bg-slate-900/90 text-slate-200 border-slate-700 hover:border-cyan-400/60'
                      }`}
                    >
                      <span className="text-lg md:text-xl">{item.word}</span>
                      {/* Name-Tag Badge ("מי אני?") */}
                      <span
                        className={`text-[10px] md:text-[11px] font-bold px-2 py-0.5 rounded-full ${
                          isSel
                            ? 'bg-slate-950/20 text-slate-950'
                            : hit
                            ? 'bg-emerald-400/25 text-emerald-200'
                            : 'bg-cyan-500/15 text-cyan-200'
                        }`}
                      >
                        תג: {item.tag}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 3 Result Bar: Before -> After Updated Meaning! */}
            <div
              className={`px-4 py-2.5 rounded-2xl border flex flex-wrap items-center justify-between gap-3 text-right transition-all duration-300 ${
                buildStep === 3
                  ? 'bg-emerald-950/50 border-emerald-400/55 shadow-lg'
                  : 'bg-slate-900/70 border-slate-800'
              }`}
            >
              {buildStep === 3 ? (
                <div className="flex flex-wrap items-center gap-2 text-xs md:text-sm font-bold">
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/25 text-emerald-300 text-xs font-extrabold">
                    צעד 3 — המשמעות מתעדכנת!
                  </span>
                  <span className="text-slate-400 line-through">{activeSol.before}</span>
                  <ArrowLeft className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span className="text-white font-black text-sm md:text-base">{activeSol.after}</span>
                </div>
              ) : (
                <div className="text-xs md:text-sm font-semibold text-slate-300">
                  {buildStep === 1
                    ? 'כל מילה מחזיקה תג שם ("מי אני?"). בצעד הבא מילה אחת מרימה שלט שאלה ובודקת למי התג מתאים!'
                    : 'המילה בדקה את כל תגי השם ומצאה את ההתאמה הכי גבוהה! בצעד 3 היא "לוקחת" מהן מידע ומעדכנת את עצמה.'}
                </div>
              )}

              <span className="hidden lg:inline-flex items-center gap-1.5 text-xs font-extrabold px-3 py-1 rounded-full bg-slate-950 border border-slate-700 text-cyan-300 shrink-0">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>בשפת המדענים: "קשב" (Attention)</span>
              </span>
            </div>
          </div>
        )}

        {/* BEAT 2: LIVE RIDDLE — Solving "הוא" using whole-sentence context! */}
        {beat === 2 && (
          <div key="b2" className="w-full space-y-2.5 animate-slide-up">
            <div className="flex flex-wrap items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-2xl bg-slate-950/85 border border-slate-800">
              <div className="flex flex-wrap items-center gap-2">
                {RIDDLES.map((r, idx) => (
                  <button
                    key={r.id}
                    onClick={() => {
                      soundEngine.playPop();
                      setRiddleIdx(idx);
                      setPickB(false);
                      setSelectedIdx(5);
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border transition cursor-pointer ${
                      riddleIdx === idx
                        ? 'bg-indigo-600/40 border-indigo-400 text-white'
                        : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {r.tabLabel}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-300 hidden md:inline-flex items-center gap-1">
                  <ArrowLeftRight className="w-3.5 h-3.5 text-amber-400" />
                  <span>החליפו מילה אחת:</span>
                </span>
                <button
                  onClick={() => {
                    soundEngine.playPop();
                    setPickB(false);
                    setSelectedIdx(5);
                  }}
                  className={`px-3.5 py-1.5 rounded-xl text-xs md:text-sm font-black transition-all cursor-pointer ${
                    !pickB
                      ? 'bg-amber-400 text-slate-950 shadow-lg scale-105'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {riddle.optA.buttonLabel}
                </button>
                <button
                  onClick={() => {
                    soundEngine.playPop();
                    setPickB(true);
                    setSelectedIdx(5);
                  }}
                  className={`px-3.5 py-1.5 rounded-xl text-xs md:text-sm font-black transition-all cursor-pointer ${
                    pickB
                      ? 'bg-emerald-400 text-slate-950 shadow-lg scale-105'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {riddle.optB.buttonLabel}
                </button>
              </div>
            </div>

            <div
              ref={stageRef}
              className="rounded-3xl bg-slate-950/85 border border-slate-800 px-5 py-3 relative"
            >
              <svg
                width={centers.width}
                height={132}
                viewBox={`0 0 ${centers.width} 132`}
                className="w-full h-32 overflow-visible pointer-events-none -mx-5"
              >
                <defs>
                  <filter id="glowArc" filterUnits="userSpaceOnUse">
                    <feGaussianBlur stdDeviation="3" result="coloredBlur" />
                    <feMerge>
                      <feMergeNode in="coloredBlur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>
                {words.map((_, toIdx) => {
                  const w = weights[toIdx] ?? 0;
                  if (toIdx === selectedIdx || w < 0.05) return null;
                  const x1 = centers.xs[selectedIdx] ?? 300;
                  const x2 = centers.xs[toIdx] ?? 600;
                  const midX = (x1 + x2) / 2;
                  const arcHeight = Math.min(110, 36 + Math.abs(x1 - x2) * 0.2);
                  const yBase = 124;
                  const isStrong = w > 0.35;
                  const strokeColor = isStrong ? (!pickB ? '#fbbf24' : '#34d399') : '#38bdf8';
                  return (
                    <g key={toIdx}>
                      <path
                        d={`M ${x1} ${yBase} Q ${midX} ${yBase - arcHeight} ${x2} ${yBase - 5}`}
                        fill="none"
                        stroke={strokeColor}
                        strokeWidth={Math.max(1.8, w * 11)}
                        opacity={Math.max(0.28, w)}
                        strokeLinecap="round"
                        filter={isStrong ? 'url(#glowArc)' : undefined}
                        className="transition-all duration-500"
                      />
                      {isStrong && (
                        <>
                          <polygon
                            points={`${x2},${yBase + 1} ${x2 - 7},${yBase - 11} ${x2 + 7},${yBase - 11}`}
                            fill={strokeColor}
                          />
                          <text
                            x={midX}
                            y={Math.max(16, yBase - arcHeight / 2 - 10)}
                            textAnchor="middle"
                            fill={strokeColor}
                            fontSize="14"
                            fontWeight="900"
                          >
                            חיבור חזק ({Math.round(w * 100)}%) אל "{words[toIdx]}"!
                          </text>
                        </>
                      )}
                    </g>
                  );
                })}
              </svg>

              <div className="grid grid-cols-8 gap-2.5 -mt-1">
                {words.map((word, idx) => {
                  const isSel = idx === selectedIdx;
                  const w = weights[idx] ?? 0;
                  const isTarget = !isSel && w > 0.35;
                  const isClue = idx === 7;
                  return (
                    <button
                      key={`${word}-${idx}`}
                      ref={(el) => {
                        wordRefs.current[idx] = el;
                      }}
                      onClick={() => {
                        soundEngine.playPop();
                        setSelectedIdx(idx);
                      }}
                      className={`py-2.5 px-1.5 rounded-2xl font-black text-base md:text-xl border-2 transition-all cursor-pointer flex flex-col items-center gap-1 ${
                        isSel
                          ? 'bg-amber-400 text-slate-950 border-amber-200 scale-105 shadow-xl'
                          : isTarget
                          ? 'bg-emerald-500/30 text-white border-emerald-400 scale-105 shadow-[0_0_24px_rgba(16,185,129,0.3)]'
                          : isClue
                          ? 'bg-cyan-500/20 text-cyan-200 border-cyan-400/60 hover:border-cyan-300'
                          : 'bg-slate-900/90 text-slate-200 border-slate-700 hover:border-slate-500'
                      }`}
                    >
                      <span>{word}</span>
                      <span className={`text-[11px] font-mono ${isSel ? 'text-slate-900 font-black' : 'text-cyan-300'}`}>
                        {isSel ? 'שולחת חצים' : `${Math.round(w * 100)}%`}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="px-4 py-2.5 rounded-2xl bg-amber-950/40 border border-amber-400/40 flex items-center gap-3 text-sm md:text-base font-bold text-amber-100">
              <Eye className="w-5 h-5 text-amber-400 shrink-0" />
              <span>{activeOpt.explain}</span>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Beat Navigation Bar */}
      <div className="flex items-center justify-between gap-4 pt-1 z-10">
        <button
          onClick={() => stepBackward()}
          disabled={beat === 0}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-slate-800/90 hover:bg-slate-700 disabled:opacity-30 text-slate-200 text-sm font-bold border border-slate-700 transition cursor-pointer shrink-0"
        >
          <ChevronRight className="w-4 h-4" />
          <span>שלב קודם</span>
        </button>

        <div className="text-center text-xs md:text-sm font-bold text-slate-300">
          {beat === 0 && 'כדי לגלות את המספר הבא, לא מספיק להבין כל מילה לבד — חייבים להבין את כל המשפט!'}
          {beat === 1 && 'תג שם ("מי אני?") + שאלה ("את מי אני מחפש?") ← חץ ← עדכון משמעות!'}
          {beat === 2 && 'עכשיו תראו איך חיבור החצים פותר גם חידות שבהן שני הדברים במשפט הם זכר!'}
        </div>

        {beat < BEATS.length - 1 ? (
          <button
            onClick={() => stepForward()}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-2xl bg-gradient-to-l from-amber-400 to-orange-400 hover:from-amber-300 hover:to-orange-300 text-slate-950 text-sm font-black shadow-lg transition hover:scale-105 cursor-pointer shrink-0"
          >
            <span>
              {beat === 0
                ? 'איך בונים את הקשרים?'
                : buildStep === 1
                ? 'צעד 2: שאלה + חצים'
                : buildStep === 2
                ? 'צעד 3: עדכון המשמעות'
                : 'דוגמה חיה: חידת "הוא"'}
            </span>
            <ChevronLeft className="w-4 h-4" />
          </button>
        ) : (
          <div className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-xs font-extrabold shrink-0">
            <Sparkles className="w-4 h-4" />
            <span>המשך לשקף הבא ←</span>
          </div>
        )}
      </div>
    </div>
  );
};
