import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Dices, Flame, RefreshCw, RotateCcw, Sliders, Snowflake, Sparkles } from 'lucide-react';
import { DeepDiveDrawer } from '../components/DeepDiveDrawer';
import { soundEngine } from '../audio/soundEngine';

const BEATS = [
  { id: 'pick', pill: 'א. מהטוקן האחרון ← המילה הבאה' },
  { id: 'yonatan', pill: 'ב. טקסט ארוך: "יונתן הקטן"' },
] as const;

const YONATAN_WORDS = [
  'יונתן', 'הקטן', 'רץ', 'בבוקר', 'אל', 'הגן,',
  'הוא', 'טיפס', 'על', 'העץ,', 'אפרוחים', 'חיפש,',
  'אוי', 'ואבוי', 'לו', 'לשובב,', 'חור', 'גדול',
];

interface YonatanMilestone {
  word: string;
  meaning: string;
  changed?: boolean;
  final?: boolean;
}

interface YonatanArc {
  from: number; // index in milestones (0=העץ, 1=לשובב, 2=חור, 3=גדול)
  to: number;
  label: string;
  color: string;
  h?: number;
}

const YONATAN_MILESTONE_INDICES = [9, 15, 16, 17] as const; // העץ, לשובב, חור, גדול

const YONATAN_LAYERS: Array<{
  id: 0 | 1 | 2 | 3;
  pill: string;
  title: string;
  depth: 0 | 1 | 2 | 3;
  milestones: YonatanMilestone[];
  arcs: YonatanArc[];
  preds: Array<{ word: string; pct: number; win: boolean; target?: boolean }>;
  takeaway: string;
}> = [
  {
    id: 0,
    pill: '0 קומות',
    title: 'לפני אף קומה: כל מילה בשיר מכירה רק את עצמה!',
    depth: 0,
    milestones: [
      { word: 'העץ', meaning: 'צמח גדול' },
      { word: 'לשובב', meaning: 'ילד שובב' },
      { word: 'חור', meaning: 'פתח / קרע (איפה?)' },
      { word: 'גדול', meaning: 'רק "גדול" (של מה?)' },
    ],
    arcs: [],
    preds: [
      { word: 'מאוד', pct: 46, win: true },
      { word: 'ויפה', pct: 31, win: false },
      { word: 'בעיר', pct: 22, win: false },
      { word: 'במכנסיו', pct: 1, win: false, target: true },
    ],
    takeaway: 'בלי קומות הבנה, הטוקן האחרון "גדול" לא יודע כלום מהשיר — ומנחש "מאוד" (46%) במקום "במכנסיו" (1%).',
  },
  {
    id: 1,
    pill: 'קומה 1',
    title: 'קומה 1: מילות הביניים מתעדכנות — "חור" ו"גדול" מתחברים לעץ!',
    depth: 1,
    milestones: [
      { word: 'העץ', meaning: 'העץ שיונתן טיפס עליו', changed: true },
      { word: 'לשובב', meaning: 'יונתן ("אוי ואבוי לו")', changed: true },
      { word: 'חור', meaning: 'חור שקשור לעץ', changed: true },
      { word: 'גדול', meaning: 'חור גדול בעץ!', changed: true },
    ],
    arcs: [
      { from: 2, to: 0, label: 'חור בעץ?', color: '#38bdf8', h: 36 },
      { from: 3, to: 2, label: 'חור גדול!', color: '#fbbf24', h: 28 },
    ],
    preds: [
      { word: 'בעץ', pct: 45, win: true },
      { word: 'בקיר', pct: 28, win: false },
      { word: 'באדמה', pct: 21, win: false },
      { word: 'במכנסיו', pct: 6, win: false, target: true },
    ],
    takeaway: 'בקומה 1 המילים מתעדכנות ברמה בסיסית — "גדול" מבין "חור גדול בעץ" ומנחש "בעץ" (45%).',
  },
  {
    id: 2,
    pill: 'קומה 2',
    title: 'קומה 2: מתבסס על המשמעות החדשה של "לשובב" ← נקרע לילד בגד!',
    depth: 2,
    milestones: [
      { word: 'העץ', meaning: 'העץ שיונתן טיפס עליו' },
      { word: 'לשובב', meaning: 'ילד שטיפס על עץ וקרתה לו תקלה!', changed: true },
      { word: 'חור', meaning: 'קרע בבגד של הילד (לא בעץ!)', changed: true },
      { word: 'גדול', meaning: 'חור גדול בבגד של הילד!', changed: true },
    ],
    arcs: [
      { from: 1, to: 0, label: 'טיפס על עץ', color: '#38bdf8', h: 28 },
      { from: 2, to: 1, label: 'תקלה לילד!', color: '#34d399', h: 28 },
      { from: 3, to: 2, label: 'קרע בבגד!', color: '#fbbf24', h: 28 },
    ],
    preds: [
      { word: 'בחולצה', pct: 43, win: true },
      { word: 'בנעליים', pct: 29, win: false },
      { word: 'במכנסיו', pct: 24, win: false, target: true },
      { word: 'בעץ', pct: 4, win: false },
    ],
    takeaway: 'בקומה 2 "חור" לומד מהמשמעות החדשה של "לשובב" שזה קרע בבגד — "בחולצה" 43%, "במכנסיו" עולה ל-24%!',
  },
  {
    id: 3,
    pill: 'קומה 3',
    title: 'קומה 3: "גדול" אוסף את השיר והחריזה ("לשובב ← במכנסיו")!',
    depth: 3,
    milestones: [
      { word: 'העץ', meaning: 'העץ בשיר "יונתן הקטן"' },
      { word: 'לשובב', meaning: 'שיר "יונתן הקטן" + חרוז "-ב"!', changed: true },
      { word: 'חור', meaning: 'קרע בבגד של יונתן השובב' },
      { word: 'גדול', meaning: 'שיר יונתן + קרע בבגד + חרוז ל"לשובב"!', changed: true, final: true },
    ],
    arcs: [
      { from: 3, to: 1, label: 'זיהוי השיר + חריזה ("לשובב")!', color: '#22d3ee', h: 52 },
      { from: 3, to: 2, label: 'קרע בבגד', color: '#fbbf24', h: 22 },
    ],
    preds: [
      { word: 'במכנסיו!', pct: 95, win: true, target: true },
      { word: 'בחולצה', pct: 3, win: false },
      { word: 'בנעליים', pct: 2, win: false },
      { word: 'בעץ', pct: 0, win: false },
    ],
    takeaway: 'ובקומה 3, בזכות המשמעות העשירה שנבנתה ב"לשובב" וב"חור", "במכנסיו!" מזנקת מ-24% ל-95%!',
  },
];

interface ChainStep {
  word: string;
  prob: number;
  tag: string;
  next?: ChainStep[];
}

const BALL_TREE: ChainStep[] = [
  {
    word: 'בחצר',
    prob: 64,
    tag: 'הכי הגיוני למשחק בכדור!',
    next: [
      {
        word: 'הירוקה',
        prob: 58,
        tag: 'תיאור החצר',
        next: [
          { word: 'ורץ', prob: 64, tag: 'המשך פעולה' },
          { word: 'בשמחה', prob: 36, tag: 'אווירה' },
        ],
      },
      {
        word: 'והביא',
        prob: 42,
        tag: 'פעולה של כלב',
        next: [
          { word: 'אותו', prob: 72, tag: 'מתחבר לכדור!' },
          { word: 'לבעלים', prob: 28, tag: 'סיום חמוד' },
        ],
      },
    ],
  },
  {
    word: 'בפה',
    prob: 26,
    tag: 'איך כלב תופס כדור',
    next: [
      {
        word: 'שלו',
        prob: 66,
        tag: 'שייכות לכלב',
        next: [
          { word: 'ורץ', prob: 60, tag: 'תנועה' },
          { word: 'בשמחה', prob: 40, tag: 'רגש' },
        ],
      },
      {
        word: 'והתגאה',
        prob: 34,
        tag: 'המשך סיפור',
        next: [{ word: 'מאוד', prob: 100, tag: 'סיום' }],
      },
    ],
  },
  {
    word: 'בפארק',
    prob: 9,
    tag: 'מקום משחק נוסף',
    next: [
      {
        word: 'הגדול',
        prob: 65,
        tag: 'תיאור',
        next: [{ word: 'ליד', prob: 100, tag: 'מיקום' }],
      },
      {
        word: 'בשמש',
        prob: 35,
        tag: 'אווירה',
        next: [{ word: 'החמימה', prob: 100, tag: 'תיאור' }],
      },
    ],
  },
  {
    word: 'בחללית',
    prob: 1,
    tag: 'הפתעה פרועה (1%)!',
    next: [
      {
        word: 'כסופה',
        prob: 65,
        tag: 'המודל זורם עם ההפתעה!',
        next: [{ word: 'שממריאה', prob: 100, tag: 'הרפתקה!' }],
      },
      {
        word: 'סודית',
        prob: 35,
        tag: 'מדע בדיוני',
        next: [{ word: 'למאדים', prob: 100, tag: 'המשך מפתיע' }],
      },
    ],
  },
];

const CAT_TREE: ChainStep[] = [
  {
    word: 'העץ',
    prob: 68,
    tag: 'המקום של החתולה',
    next: [
      {
        word: 'הגבוה',
        prob: 56,
        tag: 'מתאר את העץ',
        next: [
          { word: 'ונרדמה', prob: 61, tag: 'סיום רגוע' },
          { word: 'שבחצר', prob: 27, tag: 'מיקום' },
          { word: 'בשמש', prob: 12, tag: 'אווירה' },
        ],
      },
      {
        word: 'שבחצר',
        prob: 32,
        tag: 'מיקום',
        next: [
          { word: 'והסתכלה', prob: 58, tag: 'המשך פעולה' },
          { word: 'בשקט', prob: 42, tag: 'תיאור' },
        ],
      },
      {
        word: 'והתמתחה',
        prob: 12,
        tag: 'פעולה של חתולה',
        next: [
          { word: 'בהנאה', prob: 67, tag: 'רגש' },
          { word: 'מולו', prob: 33, tag: 'הקשר לכלב' },
        ],
      },
    ],
  },
  {
    word: 'הגג',
    prob: 24,
    tag: 'מקום גבוה נוסף',
    next: [
      {
        word: 'האדום',
        prob: 59,
        tag: 'תיאור הגג',
        next: [
          { word: 'והשקיפה', prob: 64, tag: 'תצפית' },
          { word: 'בשמש', prob: 36, tag: 'אווירה' },
        ],
      },
      {
        word: 'של',
        prob: 41,
        tag: 'מילת שייכות',
        next: [
          { word: 'הבית', prob: 76, tag: 'השלמה טבעית' },
          { word: 'השכנים', prob: 24, tag: 'אפשרות שנייה' },
        ],
      },
    ],
  },
  {
    word: 'המלונה',
    prob: 7,
    tag: 'נדיר לחתולה!',
    next: [
      {
        word: 'הריקה',
        prob: 65,
        tag: 'הסבר מפתיע!',
        next: [
          { word: 'בהפתעה', prob: 70, tag: 'סיום משעשע' },
          { word: 'ובדקה', prob: 30, tag: 'סקרנות' },
        ],
      },
      {
        word: 'של',
        prob: 35,
        tag: 'מילת שייכות',
        next: [{ word: 'הכלב', prob: 100, tag: 'סגירת מעגל' }],
      },
    ],
  },
  {
    word: 'חללית',
    prob: 1,
    tag: 'הפתעה פרועה (1%)!',
    next: [
      {
        word: 'כסופה',
        prob: 62,
        tag: 'המודל זורם עם הסיפור!',
        next: [
          { word: 'והמריאה', prob: 75, tag: 'המשך מדע בדיוני' },
          { word: 'שנחתה', prob: 25, tag: 'הסבר' },
        ],
      },
      {
        word: 'סודית',
        prob: 38,
        tag: 'הרפתקה',
        next: [{ word: 'בחצר', prob: 100, tag: 'חיבור לחצר' }],
      },
    ],
  },
];

const DOG_TREE: ChainStep[] = [
  {
    word: 'המלונה',
    prob: 69,
    tag: 'הבית של הכלב',
    next: [
      {
        word: 'שלו',
        prob: 58,
        tag: 'מתאים לזכר ("הוא")',
        next: [
          { word: 'ונרדם', prob: 63, tag: 'סיום רגוע' },
          { word: 'בשמחה', prob: 37, tag: 'רגש' },
        ],
      },
      {
        word: 'החמימה',
        prob: 28,
        tag: 'תיאור המלונה',
        next: [
          { word: 'ונח', prob: 68, tag: 'מנוחה' },
          { word: 'בחצר', prob: 32, tag: 'מיקום' },
        ],
      },
      {
        word: 'ונבח',
        prob: 14,
        tag: 'פעולה של כלב',
        next: [
          { word: 'בקול', prob: 71, tag: 'תיאור' },
          { word: 'עליה', prob: 29, tag: 'הקשר לחתולה!' },
        ],
      },
    ],
  },
  {
    word: 'החצר',
    prob: 23,
    tag: 'אזור קרוב לכלב',
    next: [
      {
        word: 'הירוקה',
        prob: 57,
        tag: 'תיאור',
        next: [
          { word: 'שלו', prob: 64, tag: 'שייכות' },
          { word: 'ושתה', prob: 36, tag: 'המשך פעולה' },
        ],
      },
      {
        word: 'האחורית',
        prob: 43,
        tag: 'מיקום',
        next: [{ word: 'בשקט', prob: 100, tag: 'סיום' }],
      },
    ],
  },
  {
    word: 'העץ',
    prob: 7,
    tag: 'נדיר לכלב!',
    next: [
      {
        word: 'ונבח',
        prob: 74,
        tag: 'כלב לא מטפס — הוא נובח למטה!',
        next: [{ word: 'למעלה', prob: 100, tag: 'אל החתולה!' }],
      },
      {
        word: 'המוצל',
        prob: 26,
        tag: 'מנוחה בצל',
        next: [{ word: 'לנוח', prob: 100, tag: 'הגיוני לכלב!' }],
      },
    ],
  },
  {
    word: 'דרקון',
    prob: 1,
    tag: 'הפתעה פרועה (1%)!',
    next: [
      {
        word: 'מעופף',
        prob: 68,
        tag: 'המודל זורם עם ההפתעה!',
        next: [{ word: 'וביקש', prob: 100, tag: 'הרפתקה!' }],
      },
      {
        word: 'ירוק',
        prob: 32,
        tag: 'צבע',
        next: [{ word: 'וצחק', prob: 100, tag: 'סיום מצחיק' }],
      },
    ],
  },
];

const TEMP_CANDIDATES = [
  { word: 'העץ', logit: 4.1 },
  { word: 'הגג', logit: 3.1 },
  { word: 'המלונה', logit: 1.9 },
  { word: 'חללית', logit: 0.1 },
];

function computeSoftmax(logits: number[], temperature: number): number[] {
  const scaled = logits.map((z) => z / temperature);
  const maxVal = Math.max(...scaled);
  const exps = scaled.map((v) => Math.exp(v - maxVal));
  const sum = exps.reduce((a, b) => a + b, 0);
  return exps.map((e) => e / sum);
}

const TemperatureBridgeLab: React.FC = () => {
  const [temp, setTemp] = useState(1.0);
  const probs = computeSoftmax(
    TEMP_CANDIDATES.map((c) => c.logit),
    temp
  );

  return (
    <div className="space-y-4">
      <div className="p-4 rounded-2xl bg-indigo-950/50 border border-indigo-400/30 space-y-1.5">
        <div className="text-xs font-extrabold text-indigo-300">למה ChatGPT עונה קצת אחרת בכל פעם?</div>
        <p className="text-xs md:text-sm text-slate-200">
          כי הוא לא חייב לבחור תמיד את מקום #1! הוא <strong>מגריל מילה לפי האחוזים</strong> — ויש לו חוגת יצירתיות שנקראת <strong>טמפרטורה (Temperature)</strong>:
        </p>
      </div>

      <div className="p-4 rounded-2xl bg-slate-800/70 border border-slate-700 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-sm font-bold text-white flex items-center gap-2">
            <Sliders className="w-4 h-4 text-cyan-300" />
            <span>סובבו את החוגה וראו מה קורה לסיכוי של "חללית":</span>
          </span>
          <span className="font-mono font-black text-lg text-amber-300">T = {temp.toFixed(2)}</span>
        </div>
        <input
          type="range"
          min={0.25}
          max={2.4}
          step={0.05}
          value={temp}
          onChange={(e) => setTemp(parseFloat(e.target.value))}
          className="w-full accent-cyan-400 cursor-pointer"
        />
        <div className="flex justify-between text-xs text-slate-400">
          <span className="inline-flex items-center gap-1">
            <Snowflake className="w-3.5 h-3.5 text-cyan-300" />
            <span>זהיר ומדויק (כמעט תמיד "העץ")</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <Flame className="w-3.5 h-3.5 text-orange-400" />
            <span>פרוע ויצירתי (גם "חללית" במשחק!)</span>
          </span>
        </div>
      </div>

      <div className="space-y-2.5">
        {TEMP_CANDIDATES.map((c, idx) => {
          const pct = Math.round(probs[idx] * 1000) / 10;
          return (
            <div key={c.word} className="flex items-center gap-3">
              <div className="w-24 text-sm font-bold text-white">{c.word}</div>
              <div className="flex-1 h-7 rounded-xl bg-slate-900 overflow-hidden p-0.5 border border-slate-800">
                <div
                  className={`h-full rounded-lg transition-all duration-200 ${
                    idx === 3
                      ? 'bg-gradient-to-l from-rose-500 to-orange-400'
                      : 'bg-gradient-to-l from-emerald-400 to-cyan-400'
                  }`}
                  style={{ width: `${Math.max(2, pct)}%` }}
                />
              </div>
              <span className="w-14 text-left font-mono font-bold text-sm text-cyan-300">{pct.toFixed(1)}%</span>
            </div>
          );
        })}
      </div>

      <div className="p-3 rounded-xl bg-slate-950/90 border border-slate-800 text-xs text-slate-400 flex flex-wrap items-center justify-between gap-2">
        <span>הנוסחה שהופכת ציונים לאחוזים נקראת <strong className="text-cyan-300">Softmax</strong>:</span>
        <code className="text-amber-300 font-mono" dir="ltr">P(i) = exp(score_i / T) / Σ exp(score_j / T)</code>
      </div>
    </div>
  );
};

export const Slide02NextWord: React.FC = () => {
  const [beat, setBeat] = useState(0);
  const [yonatanLayer, setYonatanLayer] = useState<0 | 1 | 2 | 3>(0);
  const [storyMode, setStoryMode] = useState<'ball' | 'cat' | 'dog'>('ball');
  const [chosenPath, setChosenPath] = useState<ChainStep[]>([]);

  useEffect(() => {
    if (beat === 1) setYonatanLayer(0);
  }, [beat]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === ' ' || e.key === 'ArrowLeft' || e.key === 'PageDown') {
        if (beat === 0) {
          e.preventDefault();
          soundEngine.playPop();
          setBeat(1);
        } else if (beat === 1 && yonatanLayer < 3) {
          e.preventDefault();
          soundEngine.playPop();
          setYonatanLayer((l) => (l + 1) as 0 | 1 | 2 | 3);
        }
      } else if (e.key === 'ArrowRight' || e.key === 'PageUp') {
        if (beat === 1 && yonatanLayer > 0) {
          e.preventDefault();
          soundEngine.playPop();
          setYonatanLayer((l) => (l - 1) as 0 | 1 | 2 | 3);
        } else if (beat === 1) {
          e.preventDefault();
          soundEngine.playPop();
          setBeat(0);
        }
      }
    };
    window.addEventListener('keydown', onKey, { capture: true });
    return () => window.removeEventListener('keydown', onKey, { capture: true });
  }, [beat, yonatanLayer]);

  const curYonatan = YONATAN_LAYERS[yonatanLayer];

  const rootTree = storyMode === 'ball' ? BALL_TREE : storyMode === 'cat' ? CAT_TREE : DOG_TREE;
  const currentOptions: ChainStep[] =
    chosenPath.length === 0 ? rootTree : chosenPath[chosenPath.length - 1].next ?? [];

  const handlePick = (opt: ChainStep) => {
    soundEngine.playPop();
    setChosenPath((prev) => [...prev, opt]);
  };

  const rollWeightedRandom = () => {
    if (currentOptions.length === 0) return;
    const total = currentOptions.reduce((s, o) => s + o.prob, 0);
    let r = Math.random() * total;
    for (const opt of currentOptions) {
      r -= opt.prob;
      if (r <= 0) {
        handlePick(opt);
        return;
      }
    }
    handlePick(currentOptions[0]);
  };

  const reset = () => {
    soundEngine.playPop();
    setChosenPath([]);
  };

  return (
    <div className="w-full h-full min-h-[520px] flex flex-col justify-between rounded-[2rem] bg-gradient-to-b from-slate-900/85 via-slate-950/92 to-slate-950/96 border border-cyan-500/30 shadow-2xl px-6 md:px-10 py-3.5 gap-2.5">
      {/* Top Bar: Beat Pills + Deep Dive */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="px-3 py-1 rounded-full bg-cyan-500/20 border border-cyan-400/40 text-cyan-200 text-xs font-extrabold">
            חלק 1 • שלב 4: מהטוקן האחרון ← המילה הבאה
          </span>
          {BEATS.map((b, idx) => (
            <button
              key={b.id}
              onClick={() => {
                soundEngine.playPop();
                setBeat(idx);
              }}
              className={`px-3 py-1 rounded-full text-xs font-extrabold transition-all cursor-pointer ${
                idx === beat
                  ? 'bg-gradient-to-l from-cyan-400 to-emerald-400 text-slate-950 shadow-lg scale-105'
                  : 'bg-slate-800/60 text-slate-400 hover:text-slate-200'
              }`}
            >
              {b.pill}
            </button>
          ))}
        </div>

        <DeepDiveDrawer
          title="איך מגרילים מילה? (טמפרטורה, Softmax ולולאת Autoregression)"
          subtitle="למה המילים ב-ChatGPT מופיעות על המסך אחת אחרי השנייה?"
          tabs={[
            {
              id: 'temp',
              label: 'מעבדת חוגת היצירתיות (Temperature)',
              content: <TemperatureBridgeLab />,
            },
            {
              id: 'loop',
              label: 'לולאת המילה-אחרי-מילה (Autoregression)',
              content: (
                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-cyan-950/40 border border-cyan-500/30">
                    <p className="text-sm text-white font-semibold">
                      המכונה לעולם לא כותבת פסקה שלמה במכה אחת! בכל סיבוב היא עוברת את <strong>שלבים 1 ← 2 ← 3 ← 4</strong> כדי לבחור <strong>מילה אחת בלבד</strong>, מדביקה אותה לסוף המשפט — ומתחילה סיבוב חדש על המשפט הארוך יותר!
                    </p>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    לשיטה הזו קוראים <strong>Autoregression</strong>. בגלל זה גם אם בחרתם מילה נדירה של 1% (כמו "חללית"), בסיבוב הבא שלב 2 ושלב 3 כבר רואים את "חללית" בתוך המשפט — וממשיכים את הסיפור בהתאם!
                  </p>
                </div>
              ),
            },
          ]}
        />
      </div>

      {/* MAIN STAGE */}
      {beat === 0 ? (
        <div key="nw-b0" className="flex-1 flex flex-col justify-center gap-3 animate-slide-up">
          <div className="text-center space-y-0.5">
            <h2 className="text-xl md:text-3xl font-black text-white">
              לוקחים רק את הטוקן האחרון (שמבין הכול!) ← ומנחשים את המילה הבאה!
            </h2>
            <p className="text-xs md:text-sm text-slate-300 font-semibold">
              משלב 3 יצא הטוקן האחרון (<strong className="text-amber-300">"אדום"</strong>) עם כל משמעות המשפט — עכשיו מוציאים ממנו אחוזים לכל מילה אפשרית, בוחרים אחת וחוזרים שוב!
            </p>
          </div>

          {/* Live Growing Story Sentence */}
          <div className="p-4 rounded-3xl bg-slate-950/90 border border-slate-800 text-center space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-bold text-slate-400">
            סיבוב #{chosenPath.length + 1} של המכונה (אחרי שלבים 1 ← 2 ← 3 ← 4):
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-slate-400 font-bold ml-1">בחרו משפט:</span>
            {[
              { id: 'ball' as const, label: '1. הכלב והכדור' },
              { id: 'cat' as const, label: '2. החתולה ("והיא חזרה")' },
              { id: 'dog' as const, label: '3. הכלב ("והוא חזר")' },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  soundEngine.playPop();
                  setStoryMode(item.id);
                  setChosenPath([]);
                }}
                className={`px-3 py-1 rounded-full text-xs font-extrabold border transition cursor-pointer ${
                  storyMode === item.id
                    ? 'bg-amber-400 border-amber-200 text-slate-950 shadow'
                    : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="text-2xl md:text-4xl font-black text-white flex flex-wrap items-center justify-center gap-2.5 py-1">
          {storyMode === 'ball' ? (
            <>
              <span>הכלב המהיר תפס כדור</span>
              <span className="text-amber-300 underline decoration-amber-400/60 underline-offset-8">אדום</span>
            </>
          ) : (
            <>
              <span>החתולה רדפה אחרי הכלב</span>
              <span className="text-amber-300">{storyMode === 'cat' ? 'והיא חזרה' : 'והוא חזר'}</span>
              <span>אל</span>
            </>
          )}
          {chosenPath.map((step, i) => (
            <span
              key={i}
              className="inline-flex items-center px-3.5 py-1 rounded-2xl bg-gradient-to-l from-emerald-500/30 to-cyan-500/30 border-2 border-emerald-400 text-emerald-200 animate-slide-up"
            >
              {step.word}
            </span>
          ))}
          {currentOptions.length > 0 && (
            <span className="inline-block px-4 py-1 rounded-2xl border-2 border-dashed border-amber-400/80 text-amber-300 animate-pulse">
              ?
            </span>
          )}
        </div>
      </div>

      {/* Interactive Next-Word Picker / Weighted Lottery */}
      {currentOptions.length > 0 ? (
        <div className="flex-1 flex flex-col justify-center space-y-3.5 animate-slide-up">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs md:text-sm font-bold flex items-center gap-1.5 text-cyan-300">
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>
                {chosenPath.length === 0
                  ? 'בחרו מילה (או נסו את הפתעת ה-1%!) כדי להדביק למשפט ולהפעיל סיבוב נוסף:'
                  : 'המילה הודבקה! המכונה הריצה שוב את שלבים 1–4 — מה המילה הבאה?'}
              </span>
            </span>

            <div className="flex items-center gap-2">
              <button
                onClick={rollWeightedRandom}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-gradient-to-l from-amber-400 to-orange-400 hover:from-amber-300 hover:to-orange-300 text-slate-950 font-black text-xs shadow cursor-pointer transition hover:scale-105"
              >
                <Dices className="w-4 h-4" />
                <span>הגרל מילה לפי האחוזים!</span>
              </button>
              {chosenPath.length > 0 && (
                <button
                  onClick={reset}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>מהתחלה</span>
                </button>
              )}
            </div>
          </div>

          <div
            className={`grid grid-cols-1 sm:grid-cols-2 ${
              currentOptions.length === 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'
            } gap-3`}
          >
            {currentOptions.map((opt, idx) => (
              <button
                key={opt.word}
                onClick={() => handlePick(opt)}
                className="group p-4 rounded-2xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700 hover:border-cyan-400 transition-all hover:scale-[1.02] text-right space-y-2.5 cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-950 border border-slate-800 text-slate-300">
                    {opt.tag}
                  </span>
                  <span
                    className={`font-mono font-black text-lg ${
                      idx === 0 ? 'text-emerald-400' : opt.prob <= 5 ? 'text-rose-400' : 'text-cyan-300'
                    }`}
                  >
                    {opt.prob}%
                  </span>
                </div>
                <div className="text-2xl font-black text-white">{opt.word}</div>
                <div className="h-2.5 rounded-full bg-slate-950 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      idx === 0 ? 'bg-emerald-400' : opt.prob <= 5 ? 'bg-rose-500' : 'bg-cyan-400'
                    }`}
                    style={{ width: `${Math.max(8, opt.prob)}%` }}
                  />
                </div>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center py-4 text-center space-y-4 animate-slide-up">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 text-sm font-extrabold">
            <RefreshCw className="w-4 h-4" />
            <span>3 סיבובים של שלבים 1–4 הושלמו!</span>
          </div>
          <div className="text-xl md:text-2xl font-black text-white">
            ככה בדיוק נכתבת כל תשובה ב-ChatGPT וב-Gemini — רק מילה אחת בכל סיבוב!
          </div>
          <button
            onClick={reset}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-sm cursor-pointer transition hover:scale-105"
          >
            <RotateCcw className="w-4 h-4" />
            <span>נסו מסלול אחר במשפט!</span>
          </button>
        </div>
      )}
        </div>
      ) : (
        /* BEAT 1: LONGER TEXT PROOF ("יונתן הקטן") AFTER WE KNOW HOW NEXT-WORD PREDICTION WORKS! */
        <div key="nw-b1" className="flex-1 flex flex-col justify-center space-y-2.5 max-w-5xl mx-auto w-full animate-slide-up">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg md:text-2xl font-black text-white">{curYonatan.title}</h2>
            <div className="flex flex-wrap items-center gap-1.5">
              {YONATAN_LAYERS.map((l) => (
                <button
                  key={l.id}
                  onClick={() => {
                    soundEngine.playPop();
                    setYonatanLayer(l.id);
                  }}
                  className={`px-2.5 py-1 rounded-xl text-xs font-extrabold border transition cursor-pointer ${
                    yonatanLayer === l.id
                      ? 'bg-amber-400 border-amber-200 text-slate-950 shadow'
                      : yonatanLayer > l.id
                      ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300'
                      : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {l.pill}
                </button>
              ))}
            </div>
          </div>

          <div className="px-3.5 py-2 rounded-3xl bg-slate-950/90 border border-slate-800">
            <div className="flex flex-wrap items-center justify-center gap-1.5 text-xs md:text-sm font-black">
              {YONATAN_WORDS.map((w, idx) => {
                const isLast = idx === YONATAN_WORDS.length - 1;
                const isMilestone = (YONATAN_MILESTONE_INDICES as readonly number[]).includes(idx);
                return (
                  <span
                    key={`${w}-${idx}`}
                    className={`px-2 py-0.5 rounded-xl border-2 transition-all duration-300 ${
                      isLast
                        ? 'bg-amber-400 text-slate-950 border-amber-200 shadow-[0_0_16px_rgba(251,191,36,0.45)] scale-105'
                        : isMilestone && curYonatan.depth > 0
                        ? 'bg-cyan-500/20 text-cyan-100 border-cyan-400/80 shadow-[0_0_10px_rgba(34,211,238,0.25)]'
                        : curYonatan.depth === 0
                        ? 'bg-slate-900/80 text-slate-500 border-slate-800'
                        : 'bg-slate-900/80 text-slate-300 border-slate-700/80'
                    }`}
                  >
                    {w}
                  </span>
                );
              })}
              <span className="px-2.5 py-0.5 rounded-xl border-2 border-dashed border-cyan-400 bg-cyan-500/15 text-cyan-200">
                {yonatanLayer === 3 ? 'במכנסיו!' : '?'}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-stretch">
            {/* RIGHT (8 cols): 4 Key Milestone Words + Curved Arrows showing how intermediate meanings evolve */}
            <div className="md:col-span-8 p-3 rounded-3xl bg-slate-950/90 border border-emerald-500/35 flex flex-col justify-between gap-1">
              <div className="flex items-center justify-between gap-2 text-right">
                <span className="text-xs font-extrabold text-emerald-300">
                  איך המשמעות נבנית במילות מפתח לאורך השיר? (מבט על 4 מילים מתוך 18)
                </span>
                <span className="text-[11px] font-bold text-slate-400">
                  {yonatanLayer === 0 ? 'עדיין בלי חצים' : `חצי הבנה בקומה ${yonatanLayer}`}
                </span>
              </div>

              {/* SVG Arcs connecting the 4 milestone cards (RTL: col 0 = right, col 3 = left) */}
              <svg
                viewBox="0 0 640 66"
                className="w-full h-[66px] overflow-visible pointer-events-none"
              >
                <defs>
                  {curYonatan.arcs.map((arc, i) => (
                    <marker
                      key={`ymk-${yonatanLayer}-${i}`}
                      id={`yarrow-${yonatanLayer}-${i}`}
                      viewBox="0 0 10 10"
                      refX="7.5"
                      refY="5"
                      markerWidth="5.5"
                      markerHeight="5.5"
                      orient="auto"
                      markerUnits="strokeWidth"
                    >
                      <path d="M 1 1.5 L 8.5 5 L 1 8.5 L 2.8 5 Z" fill={arc.color} />
                    </marker>
                  ))}
                </defs>

                {curYonatan.arcs.length === 0 ? (
                  <text x="320" y="38" textAnchor="middle" fill="#64748b" fontSize="13" fontWeight="800">
                    (ב-0 קומות כל מילה עומדת לבד — לחצו "עלה לקומה 1" לראות את החצים!)
                  </text>
                ) : (
                  <>
                    {curYonatan.arcs.map((arc, i) => {
                      // 4 equal columns in RTL: idx 0 = x 560, idx 1 = x 400, idx 2 = x 240, idx 3 = x 80
                      const colX = [560, 400, 240, 80];
                      const x1 = colX[arc.from];
                      const x2 = colX[arc.to];
                      const midX = (x1 + x2) / 2;
                      const h = arc.h ?? 32;
                      const yBase = 62;
                      const ctrlY = Math.max(8, yBase - h);
                      return (
                        <g key={`yp-${yonatanLayer}-${i}`}>
                          <circle cx={x1} cy={yBase} r="3.5" fill={arc.color} />
                          <path
                            d={`M ${x1} ${yBase} Q ${midX} ${ctrlY} ${x2} ${yBase - 3}`}
                            fill="none"
                            stroke={arc.color}
                            strokeWidth="3.2"
                            strokeLinecap="round"
                            markerEnd={`url(#yarrow-${yonatanLayer}-${i})`}
                          />
                        </g>
                      );
                    })}
                    {curYonatan.arcs.map((arc, i) => {
                      const colX = [560, 400, 240, 80];
                      const x1 = colX[arc.from];
                      const x2 = colX[arc.to];
                      const midX = (x1 + x2) / 2;
                      const h = arc.h ?? 32;
                      const lblY = Math.max(12, 62 - h * 0.85 - 5);
                      const estW = Math.max(76, arc.label.length * 6.5 + 18);
                      return (
                        <g key={`yl-${yonatanLayer}-${i}`}>
                          <rect
                            x={midX - estW / 2}
                            y={lblY - 10}
                            width={estW}
                            height={17}
                            rx={8}
                            fill="#020617"
                            fillOpacity={0.94}
                            stroke={arc.color}
                            strokeOpacity={0.65}
                          />
                          <text
                            x={midX}
                            y={lblY + 2}
                            textAnchor="middle"
                            fill={arc.color}
                            fontSize="10.5"
                            fontWeight="900"
                          >
                            {arc.label}
                          </text>
                        </g>
                      );
                    })}
                  </>
                )}
              </svg>

              {/* 4 Milestone Word Cards */}
              <div className="grid grid-cols-4 gap-2">
                {curYonatan.milestones.map((m, idx) => {
                  const isLast = idx === 3;
                  return (
                    <div
                      key={`${yonatanLayer}-${m.word}`}
                      className={`p-2.5 rounded-2xl border-2 flex flex-col justify-between gap-1.5 text-right transition-all duration-300 ${
                        m.final
                          ? 'bg-gradient-to-b from-amber-500/25 to-emerald-950/60 border-amber-400 shadow-[0_0_18px_rgba(251,191,36,0.3)]'
                          : isLast
                          ? 'bg-amber-950/30 border-amber-400/70'
                          : m.changed
                          ? 'bg-emerald-950/35 border-emerald-400/65'
                          : 'bg-slate-900/90 border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-sm md:text-base font-black text-white">{m.word}</span>
                        {isLast && (
                          <span className="text-[9px] font-black px-1.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300">
                            אחרון
                          </span>
                        )}
                      </div>
                      <div
                        className={`text-[11px] font-bold leading-snug px-2 py-1 rounded-xl border ${
                          m.final
                            ? 'bg-amber-400/20 border-amber-300/60 text-amber-100'
                            : m.changed
                            ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-100'
                            : 'bg-slate-950/80 border-slate-800 text-slate-300'
                        }`}
                      >
                        <span className="text-[9px] font-black text-slate-400 ml-1">משמעות:</span>
                        {m.meaning}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* LEFT (4 cols): Next-word prediction from the last token ("גדול") */}
            <div className="md:col-span-4 p-3 rounded-3xl bg-slate-950/90 border border-slate-800 flex flex-col justify-between space-y-2 text-right">
              <div className="text-xs font-extrabold text-cyan-300">
                מה יוצא מהטוקן האחרון ("גדול") כמילה הבאה?
              </div>
              <div className="space-y-2">
                {curYonatan.preds.map((p) => {
                  const isTarget = Boolean(p.target);
                  return (
                    <div key={p.word} className="flex items-center gap-2">
                      <div
                        className={`w-16 text-xs md:text-sm font-black shrink-0 ${
                          isTarget ? 'text-emerald-300' : p.win ? 'text-amber-300' : 'text-slate-300'
                        }`}
                      >
                        {p.word}
                      </div>
                      <div className="flex-1 h-5 rounded-lg bg-slate-900 border border-slate-800 p-0.5 overflow-hidden">
                        <div
                          className={`h-full rounded-md transition-all duration-500 ${
                            isTarget
                              ? 'bg-gradient-to-l from-emerald-400 to-cyan-400'
                              : p.win
                              ? 'bg-gradient-to-l from-amber-400 to-orange-400'
                              : 'bg-slate-700'
                          }`}
                          style={{ width: `${Math.max(3, p.pct)}%` }}
                        />
                      </div>
                      <div
                        className={`w-10 text-left font-mono text-xs font-black shrink-0 ${
                          isTarget ? 'text-emerald-300' : p.win ? 'text-amber-300' : 'text-slate-400'
                        }`}
                      >
                        {p.pct}%
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="px-4 py-2 rounded-2xl bg-emerald-950/40 border border-emerald-400/40 text-xs md:text-sm font-bold text-emerald-100 text-right">
            {curYonatan.takeaway}
          </div>
        </div>
      )}

      {/* Bottom Beat Navigation Bar */}
      <div className="flex items-center justify-between gap-4 pt-1">
        <button
          onClick={() => {
            soundEngine.playPop();
            if (beat === 1 && yonatanLayer > 0) setYonatanLayer((l) => (l - 1) as 0 | 1 | 2 | 3);
            else if (beat === 1) setBeat(0);
          }}
          disabled={beat === 0}
          className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-2xl bg-slate-800/90 hover:bg-slate-700 disabled:opacity-30 text-slate-200 text-xs md:text-sm font-bold border border-slate-700 transition cursor-pointer shrink-0"
        >
          <ChevronRight className="w-4 h-4" />
          <span>שלב קודם</span>
        </button>

        <div className="text-center text-xs font-bold text-slate-300">
          {beat === 0
            ? 'הבנו איך הטוקן האחרון מנחש מילה הבאה — בואו נראה למה צריך 3 קומות גם בשיר ארוך!'
            : 'סיימנו את חלק 1 (איך המכונה עובדת)! בשקף הבא עוברים לחלק 2: איך בונים ומאמנים אותה!'}
        </div>

        {beat === 0 ? (
          <button
            onClick={() => {
              soundEngine.playPop();
              setBeat(1);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-2xl bg-gradient-to-l from-amber-400 to-orange-400 hover:from-amber-300 hover:to-orange-300 text-slate-950 text-xs md:text-sm font-black shadow-lg transition hover:scale-105 cursor-pointer shrink-0"
          >
            <span>דוגמה ארוכה: "יונתן הקטן"</span>
            <ChevronLeft className="w-4 h-4" />
          </button>
        ) : yonatanLayer < 3 ? (
          <button
            onClick={() => {
              soundEngine.playPop();
              setYonatanLayer((l) => (l + 1) as 0 | 1 | 2 | 3);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-2xl bg-gradient-to-l from-amber-400 to-orange-400 hover:from-amber-300 hover:to-orange-300 text-slate-950 text-xs md:text-sm font-black shadow-lg transition hover:scale-105 cursor-pointer shrink-0"
          >
            <span>עלה לקומה {yonatanLayer + 1}</span>
            <ChevronLeft className="w-4 h-4" />
          </button>
        ) : (
          <button
            onClick={() => window.dispatchEvent(new CustomEvent('llm-next-slide'))}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-2xl bg-gradient-to-l from-emerald-400 to-cyan-400 hover:from-emerald-300 hover:to-cyan-300 text-slate-950 text-xs md:text-sm font-black shadow-lg transition hover:scale-105 cursor-pointer shrink-0"
          >
            <Sparkles className="w-4 h-4" />
            <span>חלק 2: איך בונים ומאמנים? ←</span>
          </button>
        )}
      </div>
    </div>
  );
};
