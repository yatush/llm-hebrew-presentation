import React, { useState } from 'react';
import { Eye, Sparkles, ArrowLeftRight } from 'lucide-react';
import { DeepDiveDrawer } from '../components/DeepDiveDrawer';
import { soundEngine } from '../audio/soundEngine';

const QKVYouTubeBridge: React.FC = () => {
  const [queryIdx, setQueryIdx] = useState(0);
  const queries = [
    {
      q: 'חתולים מצחיקים 🐱',
      scores: [92, 6, 2],
      result: '92% מהסרטון של החתול שקופץ מקופסה!',
    },
    {
      q: 'איך לבשל פיצה 🍕',
      scores: [3, 94, 3],
      result: '94% מהסרטון של השף שמכין בצק פיצה!',
    },
    {
      q: 'גולים מדהימים בכדורגל ⚽',
      scores: [2, 5, 93],
      result: '93% מהסרטון של הגול בדקה ה-90!',
    },
  ];
  const keys = [
    { k: 'כותרת סרטון #1: "חתול נופל מקופסה"', v: '🎬 וידאו חתול' },
    { k: 'כותרת סרטון #2: "מתכון פיצה איטלקית"', v: '🎬 וידאו פיצה' },
    { k: 'כותרת סרטון #3: "הגולים הגדולים במונדיאל"', v: '🎬 וידאו כדורגל' },
  ];

  const cur = queries[queryIdx];

  return (
    <div className="space-y-4">
      <div className="p-4 rounded-2xl bg-amber-950/40 border border-amber-400/35 space-y-1">
        <div className="text-xs font-extrabold text-amber-300">💡 תחשבו על זה כמו חיפוש ביוטיוב!</div>
        <p className="text-sm text-white">
          איך המילה <strong>"הוא"</strong> מוצאת למי היא שייכת? בדיוק כמו שאתם מחפשים סרטון ביוטיוב — בעזרת 3 דברים:
          <strong className="text-violet-300"> חיפוש (Query)</strong>,{' '}
          <strong className="text-cyan-300">כותרת (Key)</strong>, ו<strong className="text-emerald-300">תוכן (Value)</strong>!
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
            className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
              queryIdx === idx
                ? 'bg-violet-600 border-violet-300 text-white shadow'
                : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
            }`}
          >
            🔍 Query: {item.q}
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
          ✨ תוצאת ה-Attention: {cur.result}
        </div>
      </div>

      <div className="p-3 rounded-xl bg-slate-950/90 border border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
        <span>וזו בדיוק הנוסחה המפורסמת מהמאמר שהמציא את ה-Transformer:</span>
        <code className="font-mono text-amber-300 font-bold" dir="ltr">
          Attention(Q, K, V) = softmax( (Q · Kᵀ) / √d_k ) · V
        </code>
      </div>
    </div>
  );
};

export const Slide05Attention: React.FC = () => {
  // THE WOW MOMENT: Changing ONE word at the end swings the attention beam from "הילד" to "התפוח"!
  const [ending, setEnding] = useState<'hungry' | 'tasty'>('hungry');
  const [selectedIdx, setSelectedIdx] = useState(5); // Default: "הוא"

  const words = ['הילד', 'אכל', 'את', 'התפוח', 'כי', 'הוא', 'היה', ending === 'hungry' ? 'רעב' : 'טעים'];

  // Attention weights when looking from each word
  const getWeights = (fromIdx: number): number[] => {
    if (fromIdx === 5) {
      // "הוא" — dramatically swings between "הילד" (0) and "התפוח" (3)!
      return ending === 'hungry'
        ? [0.76, 0.06, 0.02, 0.05, 0.02, 0.02, 0.02, 0.05]
        : [0.05, 0.05, 0.02, 0.78, 0.02, 0.02, 0.02, 0.04];
    }
    if (fromIdx === 7) {
      return ending === 'hungry'
        ? [0.58, 0.08, 0.02, 0.04, 0.04, 0.2, 0.02, 0.02]
        : [0.04, 0.08, 0.02, 0.62, 0.04, 0.16, 0.02, 0.02];
    }
    if (fromIdx === 3) {
      return [0.12, 0.42, 0.15, 0.12, 0.02, 0.08, 0.02, 0.07];
    }
    return [0.22, 0.2, 0.08, 0.22, 0.05, 0.12, 0.04, 0.07];
  };

  const weights = getWeights(selectedIdx);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-amber-300">שלב 4 — לחבר את החוטים</span>
          <h2 className="text-3xl md:text-5xl font-black text-white mt-1">
            להבין את ההקשר: למי המילה מתכוונת? 🔦
          </h2>
        </div>

        <DeepDiveDrawer
          title="איך Attention עובד מאחורי הקלעים? (Q, K, V)"
          subtitle="מהקליק ביוטיוב ועד לנוסחה ששינתה את עולם הבינה המלאכותית"
          tabs={[
            {
              id: 'youtube',
              label: 'הסוד של Q, K, V (כמו יוטיוב!)',
              content: <QKVYouTubeBridge />,
            },
            {
              id: 'multihead',
              label: 'למה צריך 32 "ראשי קשב" במקביל?',
              content: (
                <div className="space-y-4">
                  <p className="text-sm text-slate-200 leading-relaxed">
                    תדמיינו שכיתה שלמה קוראת את אותו משפט, וכל תלמיד מחפש משהו אחר:
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                    <div className="p-4 rounded-2xl bg-violet-950/50 border border-violet-500/35 space-y-1">
                      <div className="font-bold text-violet-300 text-sm">ראש קשב #1: בלש כינויים</div>
                      <p className="text-slate-300">בודק למי שייכות מילים כמו "הוא", "היא", "שלהם".</p>
                    </div>
                    <div className="p-4 rounded-2xl bg-cyan-950/50 border border-cyan-500/35 space-y-1">
                      <div className="font-bold text-cyan-300 text-sm">ראש קשב #2: בלש פעולות</div>
                      <p className="text-slate-300">מחבר בין מי עשה את הפעולה (הילד) למה שנעשה (אכל תפוח).</p>
                    </div>
                    <div className="p-4 rounded-2xl bg-amber-950/50 border border-amber-500/35 space-y-1">
                      <div className="font-bold text-amber-300 text-sm">ראש קשב #3: בלש אווירה</div>
                      <p className="text-slate-300">מזהה אם המשפט מצחיק, רציני, מדעי או דמיוני!</p>
                    </div>
                  </div>
                  <p className="text-xs text-slate-400">
                    לזה קוראים <strong>Multi-Head Self-Attention</strong> — במקום זווית מבט אחת, למודל יש עשרות "זוגות עיניים" שמבינים את המשפט במקביל!
                  </p>
                </div>
              ),
            },
          ]}
        />
      </div>

      {/* Main Interactive Centerpiece */}
      <div className="glass-card-bright rounded-3xl p-6 md:p-7 space-y-5 border-amber-500/35 shadow-2xl">
        {/* The Magic One-Word Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-slate-950/80 border border-amber-400/30">
          <div className="flex items-center gap-2 text-sm md:text-base font-bold text-white">
            <ArrowLeftRight className="w-5 h-5 text-amber-400 shrink-0" />
            <span>שנו רק את המילה האחרונה וראו לאן קרן האור קופצת!</span>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => {
                soundEngine.playPop();
                setEnding('hungry');
                setSelectedIdx(5);
              }}
              className={`px-5 py-2.5 rounded-xl text-sm font-black transition-all cursor-pointer ${
                ending === 'hungry'
                  ? 'bg-amber-500 text-slate-950 shadow-lg scale-105'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              "...כי הוא היה רעב 🍽️"
            </button>
            <button
              onClick={() => {
                soundEngine.playPop();
                setEnding('tasty');
                setSelectedIdx(5);
              }}
              className={`px-5 py-2.5 rounded-xl text-sm font-black transition-all cursor-pointer ${
                ending === 'tasty'
                  ? 'bg-emerald-400 text-slate-950 shadow-lg scale-105'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              "...כי הוא היה טעים 🍎"
            </button>
          </div>
        </div>

        {/* SVG Attention Arcs */}
        <div className="w-full overflow-x-auto">
          <svg viewBox="0 0 800 175" className="w-full min-w-[600px] h-40">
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
              if (toIdx === selectedIdx || w < 0.04) return null;
              const n = words.length;
              const x1 = 800 - ((selectedIdx + 0.5) * 800) / n;
              const x2 = 800 - ((toIdx + 0.5) * 800) / n;
              const midX = (x1 + x2) / 2;
              const arcHeight = Math.min(145, 42 + Math.abs(x1 - x2) * 0.28);
              const yBase = 165;
              const isStrong = w > 0.35;
              return (
                <path
                  key={toIdx}
                  d={`M ${x1} ${yBase} Q ${midX} ${yBase - arcHeight} ${x2} ${yBase}`}
                  fill="none"
                  stroke={isStrong ? (ending === 'hungry' ? '#fbbf24' : '#34d399') : '#38bdf8'}
                  strokeWidth={Math.max(1.5, w * 11)}
                  opacity={Math.max(0.2, w)}
                  strokeLinecap="round"
                  filter={isStrong ? 'url(#glowArc)' : undefined}
                  className="transition-all duration-500"
                />
              );
            })}
          </svg>

          {/* Word Buttons */}
          <div className="grid grid-cols-8 gap-2 -mt-3">
            {words.map((word, idx) => {
              const isSel = idx === selectedIdx;
              const w = weights[idx] ?? 0;
              const isTarget = !isSel && w > 0.35;
              return (
                <button
                  key={`${word}-${idx}`}
                  onClick={() => {
                    soundEngine.playPop();
                    setSelectedIdx(idx);
                  }}
                  className={`py-3 px-1.5 rounded-2xl font-extrabold text-sm md:text-lg border transition-all cursor-pointer flex flex-col items-center gap-1 ${
                    isSel
                      ? 'bg-amber-500 text-slate-950 border-amber-200 scale-105 shadow-xl'
                      : isTarget
                      ? 'bg-emerald-500/30 text-white border-emerald-400 scale-105 shadow-lg'
                      : 'bg-slate-900/90 text-slate-200 border-slate-700 hover:border-slate-500'
                  }`}
                >
                  <span>{word}</span>
                  <span className={`text-[11px] font-mono ${isSel ? 'text-slate-900 font-black' : 'text-cyan-300'}`}>
                    {isSel ? 'שואלת' : `${Math.round(w * 100)}%`}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Crisp 1-line takeaway */}
        <div className="p-4 rounded-2xl bg-slate-950/85 border border-slate-800 flex items-center gap-3 text-base font-bold text-amber-100">
          <Eye className="w-5 h-5 text-amber-400 shrink-0" />
          <span>
            {ending === 'hungry'
              ? 'כי כתוב "רעב" ← המילה "הוא" נועלת 76% מהקשב שלה על "הילד"!'
              : 'כי כתוב "טעים" ← המילה "הוא" מזיזה מיד 78% מהקשב שלה אל "התפוח"!'}
          </span>
          <Sparkles className="w-4 h-4 text-cyan-400 mr-auto shrink-0" />
        </div>
      </div>
    </div>
  );
};
