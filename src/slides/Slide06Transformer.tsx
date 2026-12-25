import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowLeftRight,
  Brain,
  Check,
  Compass,
  Cpu,
  Eye,
  Hash,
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
  const [isFem, setIsFem] = useState(true);
  const [activeIdx, setActiveIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const stages = [
    {
      id: 'numbers',
      num: 'שלב 1',
      title: 'תרגום למספרים',
      preview: isFem ? '[208, 520, 88, 204, 15, 613, 31]' : '[208, 520, 88, 204, 14, 612, 31]',
      desc: `המשפט "החתולה רדפה אחרי הכלב ${isFem ? 'והיא חזרה' : 'והוא חזר'} אל" נחתך לחתיכות (טוקנים) והופך לשורת מספרים.`,
      color: 'from-violet-600/35 to-violet-950/55 border-violet-400/60',
      kind: 'hash',
    },
    {
      id: 'zones',
      num: 'שלב 2',
      title: 'אזורים של רעיונות',
      preview: 'חיות (נקבה/זכר) + מרדף',
      desc: 'כל מספר ממוקם באזור הרעיונות שלו במפה (כולל מיקום במשפט ותכונות של זכר/נקבה).',
      color: 'from-emerald-600/35 to-emerald-950/55 border-emerald-400/60',
      kind: 'map',
    },
    {
      id: 'story',
      num: 'שלב 3',
      title: 'מחברים לסיפור אחד',
      preview: isFem ? '"והיא" ← החתולה (82%)' : '"והוא" ← הכלב (84%)',
      desc: isFem
        ? 'מנגנון הקשב מחבר חצים: החץ של "והיא" מדלג מעל "הכלב" (זכר) וננעל על "החתולה"!'
        : 'מנגנון הקשב מחבר חצים: החץ של "והוא" מוצא את "הכלב" (זכר) ומבין שהכלב הוא זה שחזר!',
      color: 'from-amber-600/35 to-amber-950/55 border-amber-400/60',
      kind: 'eye',
    },
    {
      id: 'choose',
      num: 'שלב 4',
      title: 'המספר הבא ← מילה!',
      preview: isFem ? '412 ← העץ! (68%)' : '418 ← המלונה! (69%)',
      desc: isFem
        ? 'רשת הנוירונים בוחרת את המספר הבא המנצח (412) ומתרגמת אותו חזרה למילה: "העץ!"'
        : 'רשת הנוירונים בוחרת את המספר הבא המנצח (418) ומתרגמת אותו חזרה למילה: "המלונה!"',
      color: 'from-cyan-600/35 to-cyan-950/55 border-cyan-400/60',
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

  const renderIcon = (kind: string, cls = 'w-7 h-7') => {
    if (kind === 'hash') return <Hash className={`${cls} text-violet-300`} />;
    if (kind === 'map') return <Compass className={`${cls} text-emerald-300`} />;
    if (kind === 'eye') return <Eye className={`${cls} text-amber-300`} />;
    return <Brain className={`${cls} text-cyan-300`} />;
  };

  return (
    <div className="w-full rounded-[2rem] bg-gradient-to-b from-slate-900/85 via-slate-950/92 to-slate-950/96 border border-pink-500/30 shadow-2xl px-6 md:px-10 py-3 space-y-2.5">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <span className="inline-block px-3 py-0.5 rounded-full bg-pink-500/20 border border-pink-400/40 text-pink-200 text-xs font-extrabold">
            סוגרים את המכסה • כל 4 השלבים עובדים יחד!
          </span>
          <h2 className="text-2xl md:text-3xl font-black text-white mt-1">
            המכונה השלמה בפעולה (ובשמה המדעי: טרנספורמר!)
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

      {/* Sentence Bar + Launch Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 rounded-2xl bg-slate-950/85 border border-slate-800">
        <div className="text-sm md:text-lg font-black text-white flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-slate-400 ml-1">המשפט שנכנס למכונה:</span>
          <span>"החתולה רדפה אחרי הכלב</span>
          <span className="px-2.5 py-0.5 rounded-lg bg-amber-500/25 border border-amber-400 text-amber-200">
            {isFem ? 'והיא חזרה' : 'והוא חזר'}
          </span>
          <span>אל..."</span>
          {activeIdx === 3 && (
            <span className="px-3 py-0.5 rounded-xl bg-emerald-500/25 border-2 border-emerald-400 text-emerald-200 animate-slide-up">
              {isFem ? 'העץ!' : 'המלונה!'}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              soundEngine.playPop();
              setIsFem((f) => !f);
              setActiveIdx(0);
              setIsPlaying(true);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-amber-400/50 text-amber-200 font-extrabold text-xs cursor-pointer transition"
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
            <span>החליפו: {isFem ? '"והיא" ← "והוא"' : '"והוא" ← "והיא"'}</span>
          </button>

          <button
            onClick={launchJourney}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-gradient-to-l from-pink-500 to-violet-500 hover:from-pink-400 hover:to-violet-400 text-white font-black text-xs md:text-sm shadow-lg cursor-pointer transition hover:scale-105"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>{isPlaying ? 'רץ במכונה...' : 'שגר דרך 4 השלבים!'}</span>
          </button>
        </div>
      </div>

      {/* Two-Part Bracket Headers above the 4 Stations */}
      <div className="hidden md:grid grid-cols-2 gap-3 text-center text-xs font-extrabold">
        <div className="py-1 px-3 rounded-xl bg-violet-500/15 border border-violet-400/35 text-violet-200">
          חלק א׳: המחשב מבין רק מספרים — מייצגים את המילים במספרים (שלבים 1–2)
        </div>
        <div className="py-1 px-3 rounded-xl bg-amber-500/15 border border-amber-400/35 text-amber-200">
          חלק ב׳: מגלים את המספר הבא ← ומתרגמים חזרה למילה! (שלבים 3–4)
        </div>
      </div>

      {/* 4 Animated Stations matching Slide 2 1-to-1! */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-stretch flex-1">
        {stages.map((stage, idx) => {
          const isSel = idx === activeIdx;
          const isPassed = idx < activeIdx;
          return (
            <div key={stage.id} className="flex items-center gap-2">
              <button
                onClick={() => {
                  soundEngine.playPop();
                  setIsPlaying(false);
                  setActiveIdx(idx);
                }}
                className={`flex-1 h-full p-3 rounded-3xl bg-gradient-to-b border-2 text-center flex flex-col items-center justify-between gap-2 transition-all duration-300 cursor-pointer ${
                  stage.color
                } ${
                  isSel
                    ? 'scale-[1.03] ring-2 ring-white shadow-2xl opacity-100'
                    : isPassed
                    ? 'opacity-90'
                    : 'opacity-55 hover:opacity-85'
                }`}
              >
                <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-slate-950/70 text-slate-200">
                  {stage.num}
                </span>
                <div className="p-3 rounded-2xl bg-slate-950/70 border border-white/10">
                  {renderIcon(stage.kind, 'w-7 h-7')}
                </div>
                <div className="font-black text-base md:text-lg text-white">{stage.title}</div>
                <div
                  dir={stage.id === 'numbers' ? 'ltr' : 'rtl'}
                  className="text-xs font-mono font-bold px-2.5 py-1.5 rounded-xl bg-slate-950/85 text-cyan-200 w-full truncate"
                >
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

      {/* Stacked Floors Note + Live Active Station Spotlight */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-center gap-2 text-xs font-bold text-amber-200 bg-amber-500/10 border border-amber-400/30 rounded-xl py-2 px-4">
          <Layers className="w-4 h-4 text-amber-300 shrink-0" />
          <span>
            האות <strong className="text-pink-300">T</strong> ב-ChatGP<strong className="text-pink-300">T</strong> היא <strong>Transformer</strong>! במכונה אמיתית שלבים <strong>3 + 4</strong> חוזרים עשרות קומות זו מעל זו כדי לפצח גם סיפורים מסובכים!
          </span>
        </div>

        <div className="px-4 py-3 rounded-2xl bg-slate-950/90 border border-slate-800 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-slate-900 border border-slate-700 flex items-center justify-center shrink-0">
            {renderIcon(activeStage.kind, 'w-6 h-6')}
          </div>
          <div className="flex-1">
            <div className="text-base md:text-lg font-black text-white flex flex-wrap items-center gap-2">
              <span>
                {activeStage.num}: {activeStage.title}
              </span>
              <Cpu className="w-4 h-4 text-pink-400" />
              <span
                dir={activeStage.id === 'numbers' ? 'ltr' : 'rtl'}
                className="text-xs font-mono px-2.5 py-0.5 rounded-lg bg-cyan-500/20 text-cyan-300"
              >
                {activeStage.preview}
              </span>
            </div>
            <p className="text-slate-300 text-sm md:text-base mt-0.5">{activeStage.desc}</p>
          </div>
          <Sparkles className="w-5 h-5 text-amber-300 hidden sm:block shrink-0" />
        </div>
      </div>
    </div>
  );
};
