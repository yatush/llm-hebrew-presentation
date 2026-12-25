import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Compass,
  Dices,
  Layers,
  RefreshCw,
  Ruler,
  Sparkles,
  TrendingDown,
  Wrench,
} from 'lucide-react';
import { DeepDiveDrawer } from '../components/DeepDiveDrawer';
import { soundEngine } from '../audio/soundEngine';

const BEATS = [
  { id: 'what', pill: 'א. מה בכלל צריך ללמוד?' },
  { id: 'how', pill: 'ב. איך מוצאים את שניהם?' },
] as const;

const GradientDescentLab: React.FC = () => {
  const [lr, setLr] = useState(0.35);
  const [x, setX] = useState(-2.6);
  const [history, setHistory] = useState<number[]>([-2.6]);

  const lossAt = (w: number) => 0.35 * w * w + 0.5;
  const gradAt = (w: number) => 0.7 * w;

  const stepOnce = () => {
    soundEngine.playPop();
    const next = x - lr * gradAt(x);
    const clamped = Math.max(-3.2, Math.min(3.2, next));
    setX(clamped);
    setHistory((h) => [...h.slice(-10), clamped]);
  };

  const reset = () => {
    setX(-2.6);
    setHistory([-2.6]);
  };

  const toSvgX = (w: number) => 200 + (w / 3.2) * 175;
  const toSvgY = (l: number) => 155 - (Math.min(4.2, l) / 4.2) * 135;

  const curvePath = Array.from({ length: 65 })
    .map((_, i) => {
      const w = -3.2 + (i / 64) * 6.4;
      return `${i === 0 ? 'M' : 'L'} ${toSvgX(w).toFixed(1)} ${toSvgY(lossAt(w)).toFixed(1)}`;
    })
    .join(' ');

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-300">
        איך המכונה יודעת לאיזה כיוון לסובב כל משקולת כדי להקטין את הטעות? באמצעות <strong>Gradient Descent ("ירידה במורד הגבעה")</strong>: מחשבים את שיפוע הטעות (<code className="text-cyan-300">∂Loss/∂w</code>) וצועדים צעד קטן למטה אל תחתית העמק!
      </p>

      <div className="p-4 rounded-2xl bg-slate-950/90 border border-violet-500/35 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-1 min-w-[220px]">
            <span className="text-xs font-bold text-slate-300 shrink-0">גודל הצעד (Learning Rate):</span>
            <input
              type="range"
              min={0.1}
              max={3.1}
              step={0.05}
              value={lr}
              onChange={(e) => setLr(parseFloat(e.target.value))}
              className="flex-1 accent-amber-400 cursor-pointer"
            />
            <span className="font-mono font-bold text-amber-300 text-sm w-12">{lr.toFixed(2)}</span>
          </div>

          <div className="flex gap-2">
            <button
              onClick={stepOnce}
              className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs cursor-pointer"
            >
              צעד אחד למטה במדרון!
            </button>
            <button
              onClick={reset}
              className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold cursor-pointer"
            >
              איפוס
            </button>
          </div>
        </div>

        <svg viewBox="0 0 400 170" className="w-full h-44">
          <path d={curvePath} fill="none" stroke="#38bdf8" strokeWidth="3" />
          <circle cx={toSvgX(0)} cy={toSvgY(lossAt(0))} r="4" fill="#34d399" />
          <text x={toSvgX(0)} y={166} textAnchor="middle" fill="#34d399" fontSize="10">
            מינימום הטעות (המטרה!)
          </text>
          {history.map((hw, i) => (
            <circle
              key={i}
              cx={toSvgX(hw)}
              cy={toSvgY(lossAt(hw))}
              r={i === history.length - 1 ? 7 : 3.5}
              fill={i === history.length - 1 ? '#fbbf24' : '#a78bfa'}
              opacity={i === history.length - 1 ? 1 : 0.45}
            />
          ))}
        </svg>

        <div className="flex items-center justify-between text-xs font-mono text-slate-300">
          <span>משקולת w = {x.toFixed(2)}</span>
          <span>טעות Loss = {lossAt(x).toFixed(3)}</span>
          <span className={lr > 2.7 ? 'text-rose-400 font-bold' : 'text-emerald-300'}>
            {lr > 2.7 ? 'צעד ענק מדי — קופץ מצד לצד!' : lr < 0.25 ? 'צעד קטן ובטוח' : 'גודל צעד מצוין!'}
          </span>
        </div>
      </div>
    </div>
  );
};

const TARGET_POS = { x: 302, y: 60 };

const TRAINING_MILESTONES = [
  {
    step: 0,
    guess: 'קזפף!',
    loss: 3.7,
    pos: { x: 68, y: 168 },
    color: '#fb7185',
    distLabel: 'מרחק ענק! (3.7)',
    whatHappened: 'לפני אימון: מפת המילים וחוגות הקומות אקראיות לגמרי — הניחוש נוחת רחוק מאוד בפינת השטויות.',
  },
  {
    step: 60,
    guess: 'המלונה',
    loss: 1.6,
    pos: { x: 175, y: 134 },
    color: '#fbbf24',
    distLabel: 'מתקרבים! (1.6)',
    whatHappened: 'המכונה כבר התקרבה לאזור החיות — אבל חוגות הקומה עוד התבלבלו בין "והיא" (החתולה) לכלב.',
  },
  {
    step: 250,
    guess: 'החצר',
    loss: 0.6,
    pos: { x: 252, y: 92 },
    color: '#38bdf8',
    distLabel: 'קרוב מאוד! (0.6)',
    whatHappened: 'הניחוש כבר ממש בשכונה של טבע וחוץ! כוונון נוסף של המספרים והחוגות מושך אותו קרוב יותר ליעד.',
  },
  {
    step: 600,
    guess: 'העץ!',
    loss: 0.1,
    pos: { x: 302, y: 60 },
    color: '#34d399',
    distLabel: 'פגיעה בול! (0.1)',
    whatHappened: 'בינגו! המרחק כמעט אפס — המכונה מצאה לבד את מספרי המילים ואת חוגות הקומות כדי לפגוע ב"העץ!"',
  },
];

export const Slide07TrainingLoop: React.FC = () => {
  const [beat, setBeat] = useState(0);
  const [stageIdx, setStageIdx] = useState(0);
  const cur = TRAINING_MILESTONES[stageIdx];

  // Presenter clicker / keyboard stepping through the 2 beats
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (e.key === ' ' || e.key === 'ArrowLeft' || e.key === 'PageDown') {
        if (beat < BEATS.length - 1) {
          e.preventDefault();
          soundEngine.playPop();
          setBeat((b) => b + 1);
        }
      } else if (e.key === 'ArrowRight' || e.key === 'PageUp') {
        if (beat > 0) {
          e.preventDefault();
          soundEngine.playPop();
          setBeat((b) => b - 1);
        }
      }
    };
    window.addEventListener('keydown', onKey, { capture: true });
    return () => window.removeEventListener('keydown', onKey, { capture: true });
  }, [beat]);

  const loopCards = [
    {
      num: '1',
      title: 'מסתירים מילה בספר',
      desc: 'לוקחים משפט אמיתי מספר ומסתירים למכונה את המילה האחרונה ("העץ").',
      icon: <BookOpen className="w-5 h-5 text-violet-300" />,
    },
    {
      num: '2',
      title: 'המכונה מנחשת',
      desc: 'מריצה את המשפט דרך מפת המילים ודרך הקומות — ומוציאה ניחוש.',
      icon: <Dices className="w-5 h-5 text-amber-300" />,
    },
    {
      num: '3',
      title: 'מודדים את גודל הטעות',
      desc: 'מודדים את המרחק במרחב הרעיונות (שקף 4) בין הניחוש לבין המילה הנכונה ("העץ")!',
      icon: <Ruler className="w-5 h-5 text-rose-300" />,
    },
    {
      num: '4',
      title: 'מכוונים את 2 סוגי המספרים',
      desc: 'מזיזים טיפה גם את מפת המילים וגם את חוגות הקומות כדי להתקרב ל"העץ"!',
      icon: <Wrench className="w-5 h-5 text-emerald-300" />,
    },
  ];

  return (
    <div className="w-full h-full min-h-[520px] flex flex-col justify-between rounded-[2rem] bg-gradient-to-b from-slate-900/85 via-slate-950/92 to-slate-950/96 border border-emerald-500/30 shadow-2xl px-6 md:px-10 py-3.5 relative overflow-hidden">
      {/* Top Bar: Beat Pills + Deep Dive */}
      <div className="flex flex-wrap items-center justify-between gap-2 z-10">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-xs font-extrabold">
            חלק ג׳: אימון המכונה (Training)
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
                    ? 'bg-gradient-to-l from-emerald-400 to-cyan-400 text-slate-950 shadow-lg scale-105'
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

        <DeepDiveDrawer
          title="איך מתקנים את הטעות ושני שלבי האימון (Pre-Training ← Fine-Tuning)"
          subtitle="ירידה במדרון הטעות (Gradient Descent) ואיך בונים מומחה לתחום מסוים"
          tabs={[
            {
              id: 'gd',
              label: 'מעבדת ירידה במדרון (Gradient Descent)',
              content: <GradientDescentLab />,
            },
            {
              id: 'stages',
              label: 'אימון בסיס ← התמחות (Fine-Tuning)',
              content: (
                <div className="space-y-3">
                  {[
                    {
                      badge: 'שלב א׳ — אימון בסיס משותף (Pre-Training)',
                      color: 'border-violet-500/40 bg-violet-950/40',
                      text: 'קודם המכונה קוראת טקסטים יומיומיים רגילים כדי ללמוד איך בכלל נראית עברית, איפה יש רווחים ואיך בונים משפט.',
                    },
                    {
                      badge: 'שלב ב׳ — התמחות בעולם מיוחד (Fine-Tuning)',
                      color: 'border-cyan-500/40 bg-cyan-950/40',
                      text: 'אחרי שהמכונה יודעת עברית, נותנים לה לקרוא ספרים מעולם ספציפי (למשל מדע או אמנות!) — והיא מאמצת את אוצר המילים, הדוגמאות וצורת החשיבה של אותו עולם!',
                    },
                  ].map((s) => (
                    <div key={s.badge} className={`p-4 rounded-2xl border ${s.color}`}>
                      <div className="font-extrabold text-white text-sm">{s.badge}</div>
                      <p className="text-xs md:text-sm text-slate-300 mt-1">{s.text}</p>
                    </div>
                  ))}
                </div>
              ),
            },
          ]}
        />
      </div>

      {/* MAIN STAGE */}
      <div className="flex-1 flex flex-col justify-center py-1.5 z-10">
        {/* BEAT 0: WHAT NEEDS TO BE LEARNED? (Separating Word Numbers vs. Layer Numbers!) */}
        {beat === 0 && (
          <div key="b0" className="w-full max-w-5xl mx-auto text-center space-y-4 animate-slide-up">
            <div className="space-y-1">
              <h2 className="text-2xl md:text-3xl font-black text-white leading-tight">
                רגע! עד עכשיו הייתה לנו "מכונה קסומה" — מה היא בכלל צריכה ללמוד?
              </h2>
              <p className="text-sm md:text-base text-slate-300 font-semibold">
                מאחורי ה"קסם" שראינו בשקפים 4 ו-5 יש <strong>שני סוגים שונים של מספרים</strong> שאף אחד לא הקליד ידנית:
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-right">
              {/* Type 1: Numbers of the Words (Embeddings from Slide 4) */}
              <div className="p-5 rounded-3xl bg-violet-950/35 border-2 border-violet-400/50 space-y-2.5 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-500/25 border border-violet-400/50 text-violet-200 text-xs font-extrabold">
                      <Compass className="w-3.5 h-3.5" />
                      <span>סוג 1 • משקף 4</span>
                    </span>
                    <span className="text-xs font-bold text-slate-400">מפת הרעיונות</span>
                  </div>
                  <h3 className="text-xl md:text-2xl font-black text-white">המספרים של כל מילה</h3>
                  <p className="text-xs md:text-sm text-slate-200 leading-relaxed">
                    סט המספרים שקובע <strong>איפה כל מילה יושבת במרחב</strong> — כך ש"חתול" ליד "פיל", ו"נסיך" מעל "ילד" בציר המלוכה.
                  </p>
                </div>
                <div className="px-3 py-2 rounded-2xl bg-slate-950/85 border border-violet-500/30 text-xs font-bold text-violet-200">
                  לפני אימון: כל המילים זרוקות במקומות אקראיים לגמרי במפה!
                </div>
              </div>

              {/* Type 2: Numbers of the Layers (Weights from Slide 5) */}
              <div className="p-5 rounded-3xl bg-amber-950/30 border-2 border-amber-400/50 space-y-2.5 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/25 border border-amber-400/50 text-amber-200 text-xs font-extrabold">
                      <Layers className="w-3.5 h-3.5" />
                      <span>סוג 2 • משקף 5</span>
                    </span>
                    <span className="text-xs font-bold text-slate-400">בתוך הקומות</span>
                  </div>
                  <h3 className="text-xl md:text-2xl font-black text-white">ה"חוגות" (המספרים) של הקומות</h3>
                  <p className="text-xs md:text-sm text-slate-200 leading-relaxed">
                    בכל קומה של הבנה יש אלפי <strong>"חוגות" (משקולות)</strong> שקובעות איך המילים מתחברות זו לזו ומה המשמעות שנוצרת — למשל ש"כדור" הוא כדור משחק וש"לשובב" מתחרז עם "במכנסיו".
                  </p>
                </div>
                <div className="px-3 py-2 rounded-2xl bg-slate-950/85 border border-amber-500/30 text-xs font-bold text-amber-200">
                  לפני אימון: כל החוגות בכל קומה מכוונות אקראית — והמכונה מוציאה שטויות!
                </div>
              </div>
            </div>

            <div className="px-5 py-3 rounded-2xl bg-emerald-950/45 border border-emerald-400/45 text-sm md:text-base font-black text-emerald-100">
              הסוד הגדול: המכונה לומדת את שני סוגי המספרים האלה ביחד — באותה שיטה פשוטה בדיוק!
            </div>
          </div>
        )}

        {/* BEAT 1: HOW BOTH ARE LEARNED (4-Step Loop + Live Simulator!) */}
        {beat === 1 && (
          <div key="b1" className="w-full space-y-3 animate-slide-up">
            <h2 className="text-xl md:text-2xl font-black text-white text-center">
              איך מוצאים גם את מספרי המילים וגם את חוגות הקומות? לומדים מטעויות!
            </h2>

            {/* 4-Step Visual Learning Loop */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
              {loopCards.map((item) => (
                <div key={item.num} className="rounded-2xl bg-slate-950/85 border border-slate-800 p-3 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <div className="p-1.5 rounded-xl bg-slate-900 border border-slate-800">{item.icon}</div>
                    <span className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-300 font-mono text-xs font-black flex items-center justify-center">
                      {item.num}
                    </span>
                  </div>
                  <h3 className="font-extrabold text-sm md:text-base text-white">{item.title}</h3>
                  <p className="text-xs text-slate-300 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>

            {/* Interactive Story Training Simulator + 3D Error-Distance Space */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-stretch">
              {/* Right column (RTL): Live Simulator */}
              <div className="lg:col-span-6 rounded-3xl bg-slate-950/90 border border-emerald-500/35 p-4 flex flex-col justify-between gap-3">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                    <span className="inline-flex items-center gap-1.5 text-emerald-300">
                      <TrendingDown className="w-4 h-4" />
                      <span>סימולטור אימון — צעד #{cur.step}</span>
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full border font-mono ${
                        stageIdx === TRAINING_MILESTONES.length - 1
                          ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                          : 'bg-rose-500/15 border-rose-400/40 text-rose-200'
                      }`}
                    >
                      גודל הטעות (המרחק): {cur.loss.toFixed(1)}
                    </span>
                  </div>

                  <div className="text-lg md:text-xl font-black text-white leading-snug">
                    "החתולה רדפה אחרי הכלב והיא חזרה אל{' '}
                    <span
                      className={`px-2.5 py-0.5 rounded-xl border transition-all ${
                        stageIdx === TRAINING_MILESTONES.length - 1
                          ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
                          : 'bg-rose-500/20 border-rose-400/50 text-rose-200'
                      }`}
                    >
                      {cur.guess}
                    </span>
                    "
                  </div>

                  <div className="text-xs text-slate-300 leading-relaxed">{cur.whatHappened}</div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-800/80">
                  <div className="text-[11px] font-bold text-slate-400">
                    המילה הנכונה בספר: <strong className="text-emerald-300">"העץ"</strong>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => {
                        soundEngine.playPop();
                        setStageIdx((s) => Math.min(TRAINING_MILESTONES.length - 1, s + 1));
                      }}
                      disabled={stageIdx === TRAINING_MILESTONES.length - 1}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-gradient-to-l from-emerald-400 to-cyan-400 hover:from-emerald-300 hover:to-cyan-300 disabled:opacity-40 text-slate-950 font-black text-xs md:text-sm shadow-lg transition hover:scale-105 cursor-pointer"
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>{stageIdx === TRAINING_MILESTONES.length - 1 ? 'פגיעה בול!' : 'אמן עוד צעד!'}</span>
                    </button>
                    {stageIdx > 0 && (
                      <button
                        onClick={() => {
                          soundEngine.playPop();
                          setStageIdx(0);
                        }}
                        className="p-2 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
                        title="אפס לצעד 0"
                      >
                        <RefreshCw className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Left column (RTL): 3D Idea Space Error-Distance Animation */}
              <div className="lg:col-span-6 rounded-3xl bg-slate-950/90 border border-violet-500/35 p-3 flex flex-col justify-between relative overflow-hidden">
                <div className="flex items-center justify-between gap-2 px-1">
                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-violet-200">
                    <Compass className="w-3.5 h-3.5 text-violet-300" />
                    <span>גודל הטעות = המרחק במרחב הרעיונות (שקף 4)</span>
                  </span>
                  <span
                    className="px-2 py-0.5 rounded-full text-[11px] font-black border"
                    style={{
                      color: cur.color,
                      borderColor: `${cur.color}66`,
                      backgroundColor: `${cur.color}1a`,
                    }}
                  >
                    {cur.distLabel}
                  </span>
                </div>

                <svg viewBox="0 0 380 205" className="w-full h-[175px] overflow-visible select-none">
                  <defs>
                    <radialGradient id="errZoneNonsense" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#fb7185" stopOpacity="0.22" />
                      <stop offset="100%" stopColor="#fb7185" stopOpacity="0" />
                    </radialGradient>
                    <radialGradient id="errZoneAnimals" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.22" />
                      <stop offset="100%" stopColor="#fbbf24" stopOpacity="0" />
                    </radialGradient>
                    <radialGradient id="errZoneNature" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#34d399" stopOpacity="0.28" />
                      <stop offset="100%" stopColor="#34d399" stopOpacity="0" />
                    </radialGradient>
                  </defs>

                  {/* 3D Isometric Floor Grid & Axes (matching Slide 4) */}
                  <g opacity="0.28" stroke="#64748b" strokeWidth="1">
                    {/* Floor perspective lines */}
                    <line x1="35" y1="185" x2="345" y2="185" strokeDasharray="3 4" />
                    <line x1="70" y1="150" x2="355" y2="150" strokeDasharray="3 4" />
                    <line x1="105" y1="115" x2="365" y2="115" strokeDasharray="3 4" />
                    {/* 3D Coordinate Axes originating from (45, 182) */}
                    <line x1="45" y1="182" x2="355" y2="182" stroke="#94a3b8" strokeWidth="1.4" />
                    <line x1="45" y1="182" x2="45" y2="22" stroke="#94a3b8" strokeWidth="1.4" />
                    <line x1="45" y1="182" x2="122" y2="88" stroke="#a78bfa" strokeWidth="1.4" strokeDasharray="4 3" />
                  </g>
                  <text x="358" y="186" fill="#94a3b8" fontSize="9" fontWeight="700">X</text>
                  <text x="41" y="16" fill="#94a3b8" fontSize="9" fontWeight="700">Y</text>
                  <text x="122" y="82" textAnchor="middle" fill="#c4b5fd" fontSize="9" fontWeight="700">Z (עומק)</text>

                  {/* 3D Neighborhood Clouds */}
                  <ellipse cx="74" cy="166" rx="44" ry="26" fill="url(#errZoneNonsense)" />
                  <text x="74" y="196" textAnchor="middle" fill="#fda4af" fontSize="10" fontWeight="700">אזור שטויות</text>

                  <ellipse cx="176" cy="134" rx="46" ry="28" fill="url(#errZoneAnimals)" />
                  <text x="176" y="167" textAnchor="middle" fill="#fcd34d" fontSize="10" fontWeight="700">אזור חיות</text>

                  <ellipse cx="288" cy="74" rx="64" ry="38" fill="url(#errZoneNature)" />
                  <text x="292" y="118" textAnchor="middle" fill="#6ee7b7" fontSize="10" fontWeight="700">אזור טבע וחוץ</text>

                  {/* Trail of previous training steps */}
                  {stageIdx > 0 && (
                    <polyline
                      fill="none"
                      stroke="#38bdf8"
                      strokeWidth="2"
                      strokeDasharray="4 4"
                      opacity="0.65"
                      points={TRAINING_MILESTONES.slice(0, stageIdx + 1)
                        .map((m) => `${m.pos.x},${m.pos.y}`)
                        .join(' ')}
                    />
                  )}
                  {TRAINING_MILESTONES.slice(0, stageIdx).map((m) => (
                    <g key={m.step} opacity="0.55">
                      <circle cx={m.pos.x} cy={m.pos.y} r="4.5" fill="#475569" stroke="#cbd5e1" strokeWidth="1.2" />
                      <text x={m.pos.x} y={m.pos.y + 15} textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontWeight="700">
                        {m.guess}
                      </text>
                    </g>
                  ))}

                  {/* Error Distance Line (Current Guess <-> Target "העץ") */}
                  {stageIdx < TRAINING_MILESTONES.length - 1 && (
                    <g>
                      <line
                        x1={cur.pos.x}
                        y1={cur.pos.y}
                        x2={TARGET_POS.x}
                        y2={TARGET_POS.y}
                        stroke={cur.color}
                        strokeWidth="2.8"
                        strokeDasharray="6 5"
                        style={{ transition: 'all 0.65s cubic-bezier(0.22, 1, 0.36, 1)' }}
                      />
                      {/* Distance Pill on Midpoint */}
                      <g
                        style={{
                          transform: `translate(${(cur.pos.x + TARGET_POS.x) / 2}px, ${(cur.pos.y + TARGET_POS.y) / 2 - 14}px)`,
                          transition: 'transform 0.65s cubic-bezier(0.22, 1, 0.36, 1)',
                        }}
                      >
                        <rect x="-38" y="-11" width="76" height="19" rx="9" fill="#0f172a" stroke={cur.color} strokeWidth="1.2" />
                        <text x="0" y="2" textAnchor="middle" fill={cur.color} fontSize="10" fontWeight="800">
                          טעות: {cur.loss.toFixed(1)}
                        </text>
                      </g>
                    </g>
                  )}

                  {/* Target Word Star ("העץ") */}
                  <g transform={`translate(${TARGET_POS.x}, ${TARGET_POS.y})`}>
                    <circle r="15" fill="#10b981" opacity="0.22" />
                    <circle r="8.5" fill="#10b981" stroke="#d1fae5" strokeWidth="2" />
                    <rect x="-46" y="-33" width="92" height="19" rx="9" fill="#064e3b" stroke="#34d399" strokeWidth="1.2" />
                    <text x="0" y="-20" textAnchor="middle" fill="#ecfdf5" fontSize="10.5" fontWeight="900">
                      היעד: "העץ"
                    </text>
                  </g>

                  {/* Animated Current Guess Sphere */}
                  <g
                    style={{
                      transform: `translate(${cur.pos.x}px, ${cur.pos.y}px)`,
                      transition: 'transform 0.65s cubic-bezier(0.22, 1, 0.36, 1)',
                    }}
                  >
                    <circle r="14" fill={cur.color} opacity="0.26" />
                    <circle r="7.5" fill={cur.color} stroke="#ffffff" strokeWidth="2" />
                    <rect
                      x="-36"
                      y={stageIdx === TRAINING_MILESTONES.length - 1 ? 12 : -30}
                      width="72"
                      height="19"
                      rx="9"
                      fill="#0f172a"
                      stroke={cur.color}
                      strokeWidth="1.4"
                    />
                    <text
                      x="0"
                      y={stageIdx === TRAINING_MILESTONES.length - 1 ? 25 : -17}
                      textAnchor="middle"
                      fill="#ffffff"
                      fontSize="10.5"
                      fontWeight="900"
                    >
                      {cur.guess}
                    </text>
                  </g>
                </svg>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Beat Navigation Bar */}
      <div className="flex items-center justify-between gap-4 pt-1 z-10">
        <button
          onClick={() => {
            soundEngine.playPop();
            setBeat((b) => Math.max(0, b - 1));
          }}
          disabled={beat === 0}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-slate-800/90 hover:bg-slate-700 disabled:opacity-30 text-slate-200 text-sm font-bold border border-slate-700 transition cursor-pointer shrink-0"
        >
          <ChevronRight className="w-4 h-4" />
          <span>שלב קודם</span>
        </button>

        <div className="text-center text-xs md:text-sm font-bold text-slate-300">
          {beat === 0
            ? 'שני סוגי מספרים שונים: 1. המספרים של המילים (מפה) + 2. החוגות של הקומות (משקולות).'
            : 'בשקף הבא נפתח קומה אחת ונראה איך החוגות (המשקולות) עובדות בתוך רשת נוירונים!'}
        </div>

        {beat < BEATS.length - 1 ? (
          <button
            onClick={() => {
              soundEngine.playPop();
              setBeat(1);
            }}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-2xl bg-gradient-to-l from-emerald-400 to-cyan-400 hover:from-emerald-300 hover:to-cyan-300 text-slate-950 text-sm font-black shadow-lg transition hover:scale-105 cursor-pointer shrink-0"
          >
            <span>איך מוצאים את שניהם?</span>
            <ChevronLeft className="w-4 h-4" />
          </button>
        ) : (
          <button
            onClick={() => window.dispatchEvent(new CustomEvent('llm-next-slide'))}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-2xl bg-gradient-to-l from-emerald-400 to-cyan-400 hover:from-emerald-300 hover:to-cyan-300 text-slate-950 text-xs md:text-sm font-black shadow-lg transition hover:scale-105 cursor-pointer shrink-0"
          >
            <Sparkles className="w-4 h-4" />
            <span>המשך לשקף הבא (בתוך הקומה!) ←</span>
          </button>
        )}
      </div>
    </div>
  );
};
