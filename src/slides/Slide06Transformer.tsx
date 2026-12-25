import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowLeftRight,
  BookOpen,
  Brain,
  Check,
  Compass,
  Cpu,
  Eye,
  Grid3X3,
  Layers,
  Lock,
  Play,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { DeepDiveDrawer } from '../components/DeepDiveDrawer';
import { soundEngine } from '../audio/soundEngine';

const TRANSFORMER_BRIDGE_BLOCKS = [
  {
    id: 'mha',
    name: '1. חיבור חצים רב-ראשי (Multi-Head Attention)',
    analogy: 'כיתה שלמה של בלשים קוראת את המשפט מזוויות שונות',
    detail:
      'במקום חץ אחד בלבד, עשרות "ראשי קשב" מחפשים במקביל קשרים שונים במשפט: מי עשה מה, למי שייך "והיא", ומה האווירה בסיפור.',
  },
  {
    id: 'res',
    name: '2. כביש עוקף (Residual Connection: x + Layer(x))',
    analogy: 'שומר שהמילים המקוריות לא ייעלמו בדרך!',
    detail:
      'תחשבו על משחק "טלפון שבור" עם 96 ילדים — בסוף המשפט מתעוות לגמרי! ה"כביש העוקף" מעביר את המידע המקורי ישירות לכל קומה כדי שגם אחרי 96 קומות המכונה תזכור מה נכתב בהתחלה.',
  },
  {
    id: 'norm',
    name: '3. מאזן עוצמה (RMSNorm / LayerNorm)',
    analogy: 'שלט ווליום ששומר שלא יהיה חלש מדי או צורח מדי',
    detail:
      'דואג שהמספרים שעוברים בין הקומות יישארו בטווח מאוזן — כך שהאימון יהיה יציב ומהיר.',
  },
  {
    id: 'ffn',
    name: '4. רשת השופטים (Feed-Forward Neural Net)',
    analogy: 'שליפת ידע עולם של כל מילה',
    detail:
      'אחרי שהמילים חיברו חצים ביניהן בשלב 3, המידע נכנס לרשת נוירונים (שלב 4!) ששולפת עובדות שנלמדו באימון — כמו שחתולה מטפסת על עץ וכלב גר במלונה.',
  },
];

const DeepTransformerBridge: React.FC = () => {
  const [selected, setSelected] = useState(TRANSFORMER_BRIDGE_BLOCKS[1]);
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
      <div className="space-y-2">
        <div className="text-xs font-bold text-slate-400 mb-2">
          לחצו על כל רכיב כדי להבין איך בונים מכונה עם עשרות קומות:
        </div>
        {TRANSFORMER_BRIDGE_BLOCKS.map((b) => (
          <button
            key={b.id}
            onClick={() => {
              soundEngine.playPop();
              setSelected(b);
            }}
            className={`w-full text-right p-3.5 rounded-2xl border transition cursor-pointer ${
              selected.id === b.id
                ? 'bg-violet-600/30 border-violet-400 text-white shadow-lg'
                : 'bg-slate-800/70 border-slate-700 text-slate-300 hover:bg-slate-800'
            }`}
          >
            <div className="font-bold text-sm">{b.name}</div>
            <div className="text-xs text-cyan-300 mt-0.5">{b.analogy}</div>
          </button>
        ))}
      </div>

      <div className="p-5 rounded-2xl bg-slate-950/90 border border-violet-500/35 flex flex-col justify-between space-y-4">
        <div className="space-y-3">
          <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-violet-500/20 text-violet-300">
            {selected.analogy}
          </span>
          <h4 className="text-xl font-black text-white">{selected.name}</h4>
          <p className="text-sm text-slate-200 leading-relaxed">{selected.detail}</p>
        </div>
        <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-400 font-mono" dir="ltr">
          h = x + Attention(Norm(x)) → out = h + MLP(Norm(h))
        </div>
      </div>
    </div>
  );
};

const CausalMaskDemo: React.FC = () => {
  const words = ['החתולה', 'רדפה', 'אחרי', 'הכלב'];
  return (
    <div className="space-y-4">
      <div className="p-4 rounded-2xl bg-rose-950/35 border border-rose-500/30 text-sm text-white">
        <strong>החידה:</strong> בזמן האימון המכונה מקבלת משפט שלם מהספר בבת אחת. איך מונעים ממנה "להציץ" למילה הבאה ולרמות?
        <span className="text-amber-300 font-bold"> שמים לה מסכה שמסתירה את העתיד (Causal Mask)!</span>
      </div>
      <div className="p-4 rounded-2xl bg-slate-950/90 border border-slate-800 overflow-x-auto">
        <table className="w-full text-center">
          <thead>
            <tr>
              <th className="p-2 text-xs text-slate-400">המילה ↓ מותר לה לראות את →</th>
              {words.map((w) => (
                <th key={w} className="p-2 text-xs font-bold text-cyan-300">{w}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {words.map((rw, r) => (
              <tr key={rw}>
                <td className="p-2 text-xs font-bold text-violet-300 text-right">{rw}</td>
                {words.map((_, c) => {
                  const allowed = c <= r;
                  return (
                    <td key={c} className="p-1.5">
                      <div
                        className={`inline-flex items-center justify-center gap-1 w-full py-2 rounded-lg text-xs font-bold ${
                          allowed
                            ? 'bg-emerald-500/25 border border-emerald-400/40 text-emerald-200'
                            : 'bg-rose-950/50 border border-rose-500/30 text-rose-400'
                        }`}
                      >
                        {allowed ? <Check className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                        <span>{allowed ? 'רואה' : 'חסום'}</span>
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex items-center gap-2 text-xs text-amber-300">
        <ShieldAlert className="w-4 h-4 shrink-0" />
        <span>ככה בכל מילה במשפט המכונה חייבת להתאמץ ולנחש מה יבוא אחר כך — בלי להציץ!</span>
      </div>
    </div>
  );
};

export const Slide06Transformer: React.FC = () => {
  const [exampleIdx, setExampleIdx] = useState(0);
  const [activeIdx, setActiveIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const isDog = exampleIdx === 0;

  const stages = [
    {
      id: 'zones',
      num: '1. מרחב הרעיונות',
      badge: 'נלקח מהאימון',
      preview: isDog ? 'חיות + פעולה + צבעים' : 'ילד + טבע + בגדים',
      desc: 'כל מילה מקבלת את סט המספרים שלה מתוך מפת הרעיונות שכבר נלמדה וננעלה בשלב האימון!',
      color: 'from-violet-600/35 to-violet-950/55 border-violet-400/60',
      kind: 'map',
    },
    {
      id: 'story',
      num: '2. קומות ההבנה והמטריצות',
      badge: 'נלקח מהאימון',
      preview: isDog ? 'כדור משחק • כלב מהיר תפס' : 'שיר בחרוזים • חור בבגד ("לשובב")',
      desc: isDog
        ? 'המשפט עובר דרך הקומות ומטריצות המשקולות המאומנות — "אדום" כבר מבינה שכלב מהיר תפס כדור משחק אדום!'
        : 'המשפט עובר דרך הקומות ומטריצות המשקולות המאומנות — הקומה העמוקה מזהה את הסיפור ואת החריזה ל"לשובב"!',
      color: 'from-amber-600/35 to-amber-950/55 border-amber-400/60',
      kind: 'eye',
    },
    {
      id: 'choose',
      num: '3. המילה הבאה!',
      badge: 'פלט המכונה',
      preview: isDog ? 'בחצר! (67%)' : 'במכנסיו! (95%)',
      desc: isDog
        ? 'השכבה האחרונה נותנת את הציון הגבוה ביותר למילה "בחצר!" — ואפשר להמשיך כך מילה אחרי מילה!'
        : 'השכבה האחרונה נותנת את הציון הגבוה ביותר למילה "במכנסיו!" — ואפשר להמשיך כך מילה אחרי מילה!',
      color: 'from-emerald-600/35 to-emerald-950/55 border-emerald-400/60',
      kind: 'brain',
    },
  ];

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setActiveIdx((prev) => {
        if (prev >= stages.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        soundEngine.playPop();
        return prev + 1;
      });
    }, 1050);
    return () => clearInterval(timer);
  }, [isPlaying, stages.length]);

  const launchJourney = () => {
    soundEngine.playPop();
    setActiveIdx(0);
    setIsPlaying(true);
  };

  const activeStage = stages[activeIdx];

  const renderIcon = (kind: string, cls = 'w-6 h-6') => {
    if (kind === 'map') return <Compass className={`${cls} text-violet-300`} />;
    if (kind === 'eye') return <Eye className={`${cls} text-amber-300`} />;
    return <Brain className={`${cls} text-emerald-300`} />;
  };

  return (
    <div className="w-full h-full min-h-[520px] flex flex-col justify-between rounded-[2rem] bg-gradient-to-b from-slate-900/85 via-slate-950/92 to-slate-950/96 border border-pink-500/30 shadow-2xl px-6 md:px-8 py-4 gap-3">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-block px-3 py-0.5 rounded-full bg-pink-500/20 border border-pink-400/40 text-pink-200 text-xs font-extrabold">
            סוגרים את המכסה • Transformer
          </span>
          <h2 className="text-xl md:text-2xl font-black text-white">
            התמונה השלמה: קודם מאמנים — ואז משתמשים!
          </h2>
        </div>

        <DeepDiveDrawer
          title="בתוך הטרנספורמר: איך 96 קומות לא עושות 'טלפון שבור'?"
          subtitle="כביש עוקף (Residual), מאזן עוצמה (RMSNorm) ומסכת עתיד (Causal Mask)"
          tabs={[
            { id: 'block', label: 'הרכיבים הסודיים של כל קומה', content: <DeepTransformerBridge /> },
            { id: 'mask', label: 'איך מונעים הצצה לעתיד? (Causal Mask)', content: <CausalMaskDemo /> },
          ]}
        />
      </div>

      {/* PHASE 1 (PRE-STAGE): TRAINING */}
      <div className="rounded-3xl bg-gradient-to-l from-amber-950/45 via-slate-950/90 to-violet-950/45 border-2 border-amber-400/45 p-3 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="px-3 py-0.5 rounded-full bg-amber-400 text-slate-950 text-xs font-black">
              שלב א׳ (מקדים) • אימון — Training
            </span>
            <span className="text-xs md:text-sm font-extrabold text-amber-100">
              קורה פעם אחת מראש — כאן בונים את "המוח" של המכונה!
            </span>
          </div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-300 bg-slate-900/80 px-2.5 py-0.5 rounded-full border border-slate-700">
            <Cpu className="w-3.5 h-3.5 text-emerald-300" />
            <span>חודשים על אלפי כרטיסי NVIDIA</span>
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs">
          <div className="flex items-center gap-2.5 px-3 py-2 rounded-2xl bg-slate-950/80 border border-slate-800">
            <BookOpen className="w-4 h-4 text-cyan-300 shrink-0" />
            <span className="text-slate-200">
              <strong className="text-white">קוראים מיליארדי משפטים</strong> ומסתירים מילים כדי להתאמן.
            </span>
          </div>
          <div className="flex items-center gap-2.5 px-3 py-2 rounded-2xl bg-slate-950/80 border border-violet-500/35">
            <Compass className="w-4 h-4 text-violet-300 shrink-0" />
            <span className="text-slate-200">
              <strong className="text-violet-200">מוצאים את מפת הרעיונות</strong> (מספרי המילים — שקף 4).
            </span>
          </div>
          <div className="flex items-center gap-2.5 px-3 py-2 rounded-2xl bg-slate-950/80 border border-amber-500/35">
            <Grid3X3 className="w-4 h-4 text-amber-300 shrink-0" />
            <span className="text-slate-200">
              <strong className="text-amber-200">מכוונים את מטריצות הקומות</strong> (המשקולות — שקף 8).
            </span>
          </div>
        </div>
      </div>

      {/* Bridge Arrow: Training -> Inference */}
      <div className="flex items-center justify-center gap-2 text-xs font-black text-emerald-300 py-0.5">
        <ArrowDown className="w-4 h-4 shrink-0" />
        <span>המספרים ננעלים! מעכשיו המכונה מוכנה לשימוש — בלי לשנות יותר שום משקולת</span>
        <ArrowDown className="w-4 h-4 shrink-0" />
      </div>

      {/* PHASE 2: INFERENCE (LIVE MACHINE) */}
      <div className="rounded-3xl bg-slate-950/85 border-2 border-cyan-400/40 p-4 flex-1 flex flex-col justify-between gap-3">
        {/* Phase 2 Header + Sentence Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-0.5 rounded-full bg-cyan-400 text-slate-950 text-xs font-black">
              שלב ב׳ • שימוש — Inference
            </span>
            <div className="text-sm md:text-base font-black text-white flex flex-wrap items-center gap-1.5">
              <span>{isDog ? '"הכלב המהיר תפס כדור אדום...' : '"...אוי ואבוי לו לשובב, חור גדול...'}</span>
              {activeIdx === 2 && (
                <span className="px-2.5 py-0.5 rounded-xl bg-emerald-500/25 border-2 border-emerald-400 text-emerald-200 animate-slide-up">
                  {isDog ? 'בחצר!"' : 'במכנסיו!"'}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                soundEngine.playPop();
                setExampleIdx((i) => (i === 0 ? 1 : 0));
                setActiveIdx(0);
                setIsPlaying(false);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-amber-400/50 text-amber-200 font-extrabold text-xs cursor-pointer transition"
            >
              <ArrowLeftRight className="w-3.5 h-3.5" />
              <span>החליפו: {isDog ? 'ליונתן הקטן' : 'לכלב והכדור'}</span>
            </button>

            <button
              onClick={launchJourney}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-gradient-to-l from-pink-500 to-violet-500 hover:from-pink-400 hover:to-violet-400 text-white font-black text-xs shadow-lg cursor-pointer transition hover:scale-105"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>{isPlaying ? 'רץ במכונה...' : 'שגר במכונה המאומנת!'}</span>
            </button>
          </div>
        </div>

        {/* 3 Clean Inference Stations (NO redundant Stage 1!) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-stretch flex-1">
          {stages.map((stage, idx) => {
            const isSel = idx === activeIdx;
            const isPassed = idx < activeIdx;
            return (
              <div key={stage.id} className="flex items-center gap-2.5 h-full">
                <button
                  onClick={() => {
                    soundEngine.playPop();
                    setIsPlaying(false);
                    setActiveIdx(idx);
                  }}
                  className={`flex-1 h-full p-4 rounded-2xl bg-gradient-to-b border-2 text-center flex flex-col items-center justify-between gap-2 transition-all duration-300 cursor-pointer ${
                    stage.color
                  } ${
                    isSel
                      ? 'scale-[1.02] ring-2 ring-white shadow-xl opacity-100'
                      : isPassed
                      ? 'opacity-90'
                      : 'opacity-60 hover:opacity-90'
                  }`}
                >
                  <div className="w-full flex items-center justify-between gap-1">
                    <span className="text-xs md:text-sm font-black text-white">{stage.num}</span>
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-slate-950/75 text-amber-200 border border-amber-400/30">
                      {stage.badge}
                    </span>
                  </div>
                  <div className="p-2.5 rounded-2xl bg-slate-950/70 border border-white/10">
                    {renderIcon(stage.kind, 'w-7 h-7')}
                  </div>
                  <div className="text-xs md:text-sm font-mono font-bold px-3 py-1.5 rounded-xl bg-slate-950/85 text-cyan-200 w-full truncate">
                    {stage.preview}
                  </div>
                </button>
                {idx < stages.length - 1 && (
                  <ArrowLeft
                    className={`hidden md:block w-5 h-5 shrink-0 transition-colors ${
                      idx < activeIdx ? 'text-cyan-400' : 'text-slate-600'
                    }`}
                  />
                )}
              </div>
            );
          })}
        </div>

        {/* Live Active Station Explanation + Transformer Note */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 rounded-2xl bg-slate-900/90 border border-slate-800 text-xs">
          <div className="flex items-center gap-2 text-slate-200">
            <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
            <span>
              <strong className="text-white">{activeStage.num}:</strong> {activeStage.desc}
            </span>
          </div>
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-pink-200 shrink-0">
            <Layers className="w-3.5 h-3.5 text-pink-300" />
            <span>האות T ב-ChatGPT = Transformer!</span>
          </span>
        </div>
      </div>
    </div>
  );
};
