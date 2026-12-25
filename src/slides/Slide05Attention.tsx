import React, { useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeftRight, Eye, Search, Sparkles } from 'lucide-react';
import { DeepDiveDrawer } from '../components/DeepDiveDrawer';
import { soundEngine } from '../audio/soundEngine';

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
            <span>Query: {item.q}</span>
          </button>
        ))}
      </div>

      <div className="space-y-2.5 p-4 rounded-2xl bg-slate-950/90 border border-slate-800">
        {keys.map((item, i) => (
          <div key={item.k} className="flex items-center gap-3">
            <div className="flex-1 text-xs md:text-sm font-semibold text-cyan-200">{item.k}</div>
            <div className="w-28 h-5 rounded-lg bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-l from-violet-500 to-cyan-400 transition-all duration-500"
                style={{ width: `${cur.scores[i]}%` }}
              />
            </div>
            <span className="w-10 text-left font-mono text-xs font-bold text-amber-300">{cur.scores[i]}%</span>
            <span className="text-xs px-2 py-0.5 rounded-lg bg-emerald-500/15 text-emerald-300 hidden sm:inline">
              {item.v}
            </span>
          </div>
        ))}
        <div className="pt-2 border-t border-slate-800 text-xs text-emerald-300 font-bold">
          תוצאת החיבור: {cur.result}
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
      explain: 'גם הכלב וגם הכדור הם זכר! אבל "מהיר" מתאים למי שרץ ותופס ← החץ של "הוא" ננעל (78%) על "הכלב"!',
    },
    optB: {
      word: 'עגול',
      buttonLabel: '"...כי הוא היה עגול"',
      targetIdx: 3,
      targetName: 'הכדור',
      pct: 81,
      explain: 'שינינו רק מילה אחת ל"עגול" (מאזור הצורות והמשחקים) ← והחץ של "הוא" קפץ מיד (81%) אל "הכדור"!',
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

export const Slide05Attention: React.FC = () => {
  const [riddleIdx, setRiddleIdx] = useState(0);
  const [pickB, setPickB] = useState(false);
  const [selectedIdx, setSelectedIdx] = useState(5); // Default: "הוא"

  const stageRef = useRef<HTMLDivElement | null>(null);
  const wordRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [centers, setCenters] = useState<{ width: number; xs: number[] }>({
    width: 960,
    xs: [900, 780, 660, 540, 420, 300, 180, 60],
  });

  const riddle = RIDDLES[riddleIdx];
  const activeOpt = pickB ? riddle.optB : riddle.optA;
  const words = [...riddle.baseWords, activeOpt.word];

  // Pixel-exact measurement of all 8 word buttons so arrows land dead-center at EVERY screen width!
  useLayoutEffect(() => {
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
  }, [riddleIdx, pickB, selectedIdx, words.length]);

  const getWeights = (fromIdx: number): number[] => {
    if (fromIdx === 5) {
      // "הוא" connects BOTH to the clue word at idx 7 AND strongly to the winning noun (0 or 3)!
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
      // Verb ("תפס" / "אכל") connects actor (0) and object (3)
      return [0.46, 0.05, 0.06, 0.36, 0.01, 0.03, 0.01, 0.02];
    }
    return [0.24, 0.2, 0.06, 0.24, 0.04, 0.12, 0.04, 0.06];
  };

  const weights = getWeights(selectedIdx);

  return (
    <div className="w-full h-full min-h-[520px] flex flex-col justify-between rounded-[2rem] bg-gradient-to-b from-slate-900/85 via-slate-950/92 to-slate-950/96 border border-amber-500/30 shadow-2xl px-6 md:px-10 py-5 space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-block px-3.5 py-1 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-200 text-xs font-extrabold">
            חלק ב׳: מגלים את המספר הבא • שלב 3 — מחברים לסיפור אחד
          </span>
          <h2 className="text-2xl md:text-4xl font-black text-white mt-1.5">
            ומה קורה כששניהם זכר? ההקשר מזיז את החץ!
          </h2>
        </div>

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

      {/* Riddle Tabs + One-Word Context Flipper */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-slate-950/85 border border-slate-800">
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
            <span>החליפו את המילה האחרונה:</span>
          </span>
          <button
            onClick={() => {
              soundEngine.playPop();
              setPickB(false);
              setSelectedIdx(5);
            }}
            className={`px-4 py-2 rounded-xl text-xs md:text-sm font-black transition-all cursor-pointer ${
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
            className={`px-4 py-2 rounded-xl text-xs md:text-sm font-black transition-all cursor-pointer ${
              pickB
                ? 'bg-emerald-400 text-slate-950 shadow-lg scale-105'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            {riddle.optB.buttonLabel}
          </button>
        </div>
      </div>

      {/* Big Interactive Arc Stage */}
      <div
        ref={stageRef}
        className="flex-1 flex flex-col justify-center rounded-3xl bg-slate-950/85 border border-slate-800 px-5 py-4 relative"
      >
        <svg
          width={centers.width}
          height={150}
          viewBox={`0 0 ${centers.width} 150`}
          className="w-full h-36 overflow-visible pointer-events-none -mx-5"
        >
          <defs>
            <filter id="glowArc">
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
            const arcHeight = Math.min(126, 38 + Math.abs(x1 - x2) * 0.22);
            const yBase = 142;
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

        {/* 8 Interactive Word Cards */}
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
                className={`py-3 px-1.5 rounded-2xl font-black text-base md:text-xl border-2 transition-all cursor-pointer flex flex-col items-center gap-1 ${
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

      {/* Bottom Takeaway */}
      <div className="p-3.5 rounded-2xl bg-amber-950/40 border border-amber-400/40 flex items-center justify-between gap-3 text-sm md:text-base font-bold text-amber-100">
        <div className="flex items-center gap-3">
          <Eye className="w-5 h-5 text-amber-400 shrink-0" />
          <span>{activeOpt.explain}</span>
        </div>
        <span className="hidden lg:inline-flex items-center gap-1.5 text-xs font-extrabold px-3 py-1 rounded-full bg-slate-900 border border-slate-700 text-cyan-300 shrink-0">
          <Sparkles className="w-3.5 h-3.5 text-amber-300" />
          <span>לחיבור החצים קוראים "קשב" (Attention)</span>
        </span>
      </div>
    </div>
  );
};
