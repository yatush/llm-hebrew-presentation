import React, { useEffect, useState } from 'react';
import { Cpu, ArrowLeft, Layers, Play, ShieldAlert } from 'lucide-react';
import { DeepDiveDrawer } from '../components/DeepDiveDrawer';
import { soundEngine } from '../audio/soundEngine';

const JOURNEY_STAGES = [
  {
    id: 'tokens',
    icon: '🧩',
    title: '1. טוקנים',
    preview: '[412, 88, 1205]',
    desc: 'המשפט "הילד אכל" הופך לקוביות עם מספרים.',
    color: 'from-violet-600/35 to-violet-950/50 border-violet-400/50',
  },
  {
    id: 'embed',
    icon: '🌌',
    title: '2. מפה + מיקום',
    preview: '📍 (0.8, -0.2) + #1',
    desc: 'כל טוקן מקבל נקודה במפת המשמעות + תגית מיקום.',
    color: 'from-emerald-600/35 to-emerald-950/50 border-emerald-400/50',
  },
  {
    id: 'attn',
    icon: '👀',
    title: '3. קשב (Attention)',
    preview: '"אכל" ← 85% "הילד"',
    desc: 'המילים מדברות זו עם זו ומבינות את ההקשר.',
    color: 'from-amber-600/35 to-amber-950/50 border-amber-400/50',
  },
  {
    id: 'mlp',
    icon: '🧠',
    title: '4. רשת נוירונים',
    preview: '⚡ נוירוני "אוכל" נדלקים!',
    desc: 'הרשת שראינו בשקופית הקודמת שולפת ידע מהמשקולות.',
    color: 'from-pink-600/35 to-pink-950/50 border-pink-400/50',
  },
  {
    id: 'out',
    icon: '🎯',
    title: '5. המילה הבאה!',
    preview: '🍎 תפוח (64%)',
    desc: 'המודל בוחר את המילה הבאה הכי הגיונית!',
    color: 'from-cyan-600/35 to-cyan-950/50 border-cyan-400/50',
  },
];

const TRANSFORMER_BRIDGE_BLOCKS = [
  {
    id: 'mha',
    name: '1. קשב רב-ראשי (Multi-Head Attention)',
    analogy: 'כיתה שלמה קוראת את המשפט מזוויות שונות',
    detail:
      'במקום זווית מבט אחת, עשרות "ראשי קשב" מחפשים במקביל קשרים שונים: דקדוק, משמעות, כינויים ורגש.',
  },
  {
    id: 'res',
    name: '2. כביש עוקף (Residual Connection: x + Layer(x))',
    analogy: 'שומר שהמידע המקורי לא ייעלם בדרך!',
    detail:
      'תחשבו על משחק "טלפון שבור" עם 96 ילדים — בסוף המשפט מתעוות לגמרי! ה"כביש העוקף" מחבר את המידע המקורי ישירות לכל שכבה כדי שגם אחרי 96 שכבות המודל לא ישכח מה התחיל!',
  },
  {
    id: 'norm',
    name: '3. מאזן עוצמה (LayerNorm)',
    analogy: 'שלט ווליום ששומר שלא יהיה חלש מדי או צורח מדי',
    detail:
      'דואג שהמספרים שעוברים בין השכבות יישארו בטווח מאוזן — כך שהאימון לא "יתפוצץ" או ייתקע.',
  },
  {
    id: 'ffn',
    name: '4. רשת החשיבה (Feed-Forward MLP)',
    analogy: 'הספרייה הפרטית של כל מילה',
    detail:
      'אחרי שהמילים דיברו ביניהן ב-Attention, כל מילה נכנסת לרשת נוירונים צפופה (בדיוק כמו בשקופית 6!) ששולפת עובדות וידע שנלמדו באימון.',
  },
];

const DeepTransformerBridge: React.FC = () => {
  const [selected, setSelected] = useState(TRANSFORMER_BRIDGE_BLOCKS[1]);
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
      <div className="space-y-2">
        <div className="text-xs font-bold text-slate-400 mb-2">
          לחצו על כל רכיב כדי להבין למה אי אפשר בלעדיו:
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
  const words = ['הילד', 'אכל', 'תפוח', 'אדום'];
  return (
    <div className="space-y-4">
      <div className="p-4 rounded-2xl bg-rose-950/35 border border-rose-500/30 text-sm text-white">
        <strong>החידה:</strong> בזמן האימון המודל מקבל את כל המשפט בבת אחת. איך מונעים ממנו "להציץ" למילה הבאה ולרמות במבחן?
        <span className="text-amber-300 font-bold"> שמים לו משקפיים שמסתירים את העתיד (Causal Mask)!</span>
      </div>
      <div className="p-4 rounded-2xl bg-slate-950/90 border border-slate-800 overflow-x-auto">
        <table className="w-full text-center">
          <thead>
            <tr>
              <th className="p-2 text-xs text-slate-400">המילה ↓ רואה את →</th>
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
                        className={`py-2 rounded-lg text-xs font-bold ${
                          allowed
                            ? 'bg-emerald-500/25 border border-emerald-400/40 text-emerald-200'
                            : 'bg-rose-950/50 border border-rose-500/30 text-rose-400'
                        }`}
                      >
                        {allowed ? '✓ רואה' : '🔒 חסום'}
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
        <span>ככה המודל חייב לנחש באמת מה יבוא בהמשך — בלי להציץ!</span>
      </div>
    </div>
  );
};

export const Slide06Transformer: React.FC = () => {
  const [activeIdx, setActiveIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setActiveIdx((prev) => {
        if (prev >= JOURNEY_STAGES.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        soundEngine.playPop();
        return prev + 1;
      });
    }, 1150);
    return () => clearInterval(timer);
  }, [isPlaying]);

  const launchJourney = () => {
    soundEngine.playPop();
    setActiveIdx(0);
    setIsPlaying(true);
  };

  const activeStage = JOURNEY_STAGES[activeIdx];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-pink-300">שלב 6 — מחברים את כל החלקים!</span>
          <h2 className="text-3xl md:text-5xl font-black text-white mt-1">
            איך הכול עובד יחד כמכונה אחת? (טרנספורמר) 🏭
          </h2>
        </div>

        <DeepDiveDrawer
          title="בתוך הטרנספורמר: איך 96 שכבות לא עושות 'טלפון שבור'?"
          subtitle="כביש עוקף (Residual), מאזן עוצמה (LayerNorm) ומסכת עתיד (Causal Mask)"
          tabs={[
            { id: 'block', label: 'הרכיבים הסודיים של הבלוק', content: <DeepTransformerBridge /> },
            { id: 'mask', label: 'איך מונעים מהמודל להציץ? (Causal Mask)', content: <CausalMaskDemo /> },
          ]}
        />
      </div>

      {/* Main Animated Assembly Line */}
      <div className="glass-card-bright rounded-3xl p-6 space-y-6 border-pink-500/35 shadow-2xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm md:text-base font-bold text-slate-200">
            האות <span className="text-pink-400 font-black">T</span> ב-ChatGP<span className="text-pink-400 font-black">T</span> היא <strong>Transformer</strong>! לחצו לשגר משפט דרך המכונה:
          </div>
          <button
            onClick={launchJourney}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-l from-pink-500 to-violet-500 hover:from-pink-400 hover:to-violet-400 text-white font-black text-sm shadow-lg cursor-pointer transition hover:scale-105"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>{isPlaying ? 'המשפט בדרך...' : 'שגר משפט! 🚀'}</span>
          </button>
        </div>

        {/* 5 Visual Animated Stations */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3 items-stretch">
          {JOURNEY_STAGES.map((stage, idx) => {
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
                  className={`flex-1 h-full p-4 rounded-2xl bg-gradient-to-b border text-center flex flex-col items-center justify-center gap-2 transition-all duration-300 cursor-pointer ${
                    stage.color
                  } ${
                    isSel
                      ? 'scale-105 ring-2 ring-white shadow-2xl opacity-100'
                      : isPassed
                      ? 'opacity-90'
                      : 'opacity-55 hover:opacity-85'
                  }`}
                >
                  <span className={`text-3xl ${isSel ? 'animate-bounce' : ''}`}>{stage.icon}</span>
                  <div className="font-extrabold text-sm md:text-base text-white">{stage.title}</div>
                  <div className="text-[11px] font-mono px-2 py-1 rounded-lg bg-slate-950/75 text-cyan-200 w-full truncate">
                    {stage.preview}
                  </div>
                </button>
                {idx < JOURNEY_STAGES.length - 1 && (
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

        {/* Highlighted Repeat Loop */}
        <div className="flex items-center justify-center gap-2 text-xs font-bold text-amber-300 bg-amber-500/10 border border-amber-400/25 rounded-xl py-2 px-4">
          <Layers className="w-4 h-4 shrink-0" />
          <span>תחנות 3 (קשב) + 4 (רשת נוירונים) חוזרות על עצמן 32 עד 96 פעמים ברצף — כל סיבוב מעמיק את ההבנה!</span>
        </div>

        {/* Live Active Station Spotlight */}
        <div className="p-5 rounded-2xl bg-slate-950/90 border border-slate-800 flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-slate-900 border border-slate-700 flex items-center justify-center text-3xl shrink-0">
            {activeStage.icon}
          </div>
          <div>
            <div className="text-lg font-black text-white flex items-center gap-2">
              <span>{activeStage.title}</span>
              <Cpu className="w-4 h-4 text-pink-400" />
              <span className="text-xs font-mono px-2 py-0.5 rounded-lg bg-cyan-500/20 text-cyan-300">
                {activeStage.preview}
              </span>
            </div>
            <p className="text-slate-300 text-base mt-0.5">{activeStage.desc}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
