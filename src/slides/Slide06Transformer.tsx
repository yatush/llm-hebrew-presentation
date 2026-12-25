import React, { useState } from 'react';
import { Cpu, ArrowLeft, Layers, ShieldAlert } from 'lucide-react';
import { DeepDiveDrawer } from '../components/DeepDiveDrawer';
import { soundEngine } from '../audio/soundEngine';

const SIMPLE_STAGES = [
  {
    id: 'tokens',
    icon: '🧩',
    title: '1. טוקנים',
    short: 'פירוק למספרים',
    desc: 'המשפט נחתך לטוקנים וכל טוקן מקבל מספר סידורי.',
    color: 'from-violet-600/30 to-violet-900/30 border-violet-400/40',
  },
  {
    id: 'embed',
    icon: '🌌',
    title: '2. מפה + מיקום',
    short: 'Embeddings',
    desc: 'כל מספר הופך לנקודה במפת המשמעות + טביעת אצבע של המיקום שלו במשפט.',
    color: 'from-emerald-600/30 to-emerald-900/30 border-emerald-400/40',
  },
  {
    id: 'attn',
    icon: '👀',
    title: '3. קשב (Attention)',
    short: 'המילים מדברות ביניהן',
    desc: 'כל מילה שואלת את שאר המילים במשפט "מי קשור אליי?" ואוספת הקשר.',
    color: 'from-amber-600/30 to-amber-900/30 border-amber-400/40',
  },
  {
    id: 'mlp',
    icon: '🧠',
    title: '4. רשת חשיבה (MLP)',
    short: 'עיבוד ושליפת ידע',
    desc: 'כל מילה "חושבת" על מה שהיא שמעה ושולפת עובדות וידע מהמשקולות.',
    color: 'from-pink-600/30 to-pink-900/30 border-pink-400/40',
  },
  {
    id: 'out',
    icon: '🎯',
    title: '5. ניחוש המילה הבאה',
    short: 'Softmax',
    desc: 'בסוף המודל נותן אחוזים לכל המילים במילון ובוחר את המילה הבאה!',
    color: 'from-cyan-600/30 to-cyan-900/30 border-cyan-400/40',
  },
];

const TRANSFORMER_BLOCKS = [
  {
    id: 'norm1',
    name: 'RMSNorm / LayerNorm (Pre-LN)',
    badge: 'ייצוב מספרים',
    detail:
      'מנרמל את הווקטורים כך שהמספרים לא יתפוצצו או ייעלמו כשהמידע עובר דרך 96 שכבות. שומר על אימון יציב ומהיר.',
  },
  {
    id: 'mha',
    name: 'Masked Multi-Head Self-Attention',
    badge: 'תקשורת בין טוקנים',
    detail:
      'מריץ 32–128 ראשי קשב במקביל (כל ראש מחשב Q, K, V משלו). משתמש ב-Causal Mask כדי שכל מילה תראה רק את העבר ולא תציץ לעתיד!',
  },
  {
    id: 'res1',
    name: 'Residual Connection (Add: x + Attention(x))',
    badge: 'כביש מהיר לגרדיאנטים',
    detail:
      'מחבר את הקלט המקורי לתוצאת השכבה! בלעדיו, אי אפשר לאמן רשת עמוקה (האות והגרדיאנט נעלמים — Vanishing Gradients).',
  },
  {
    id: 'ffn',
    name: 'Feed-Forward Network (MLP / SwiGLU)',
    badge: 'מאגר הידע של המודל',
    detail:
      'רשת נוירונים צפופה שפועלת על כל טוקן בנפרד (מגדילה את הממד פי 4 ואז מכווצת בחזרה). מחקרים הראו שכאן מאוחסנות רוב ה"עובדות" שלמד המודל!',
  },
  {
    id: 'stack',
    name: '× N שכבות זהות (32 עד 128 שכבות!)',
    badge: 'עומק = הבנה מופשטת',
    detail:
      'שכבות מוקדמות לומדות דקדוק וצירופי מילים; שכבות אמצעיות לומדות מושגים ועובדות; שכבות עליונות מתכננות את המילה הבאה.',
  },
];

const DeepTransformerBlock: React.FC = () => {
  const [selectedBlock, setSelectedBlock] = useState(TRANSFORMER_BLOCKS[1]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
      <div className="space-y-2">
        <div className="text-xs font-bold text-slate-400 mb-2">לחצו על כל שכבה בבלוק ה-Decoder Transformer:</div>
        {TRANSFORMER_BLOCKS.map((b, idx) => (
          <button
            key={b.id}
            onClick={() => {
              soundEngine.playPop();
              setSelectedBlock(b);
            }}
            className={`w-full text-right p-3.5 rounded-2xl border transition flex items-center justify-between cursor-pointer ${
              selectedBlock.id === b.id
                ? 'bg-violet-600/30 border-violet-400 text-white shadow-lg'
                : 'bg-slate-800/70 border-slate-700 text-slate-300 hover:bg-slate-800'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-lg bg-slate-950/70 font-mono text-xs flex items-center justify-center text-cyan-300">
                {idx + 1}
              </span>
              <span className="font-bold text-sm">{b.name}</span>
            </div>
            <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-950/60 text-cyan-300">
              {b.badge}
            </span>
          </button>
        ))}
      </div>

      <div className="p-5 rounded-2xl bg-slate-950/90 border border-violet-500/35 flex flex-col justify-between space-y-4">
        <div className="space-y-3">
          <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-violet-500/20 text-violet-300">
            {selectedBlock.badge}
          </span>
          <h4 className="text-xl font-black text-white">{selectedBlock.name}</h4>
          <p className="text-sm text-slate-200 leading-relaxed">{selectedBlock.detail}</p>
        </div>

        <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-400 font-mono" dir="ltr">
          h = x + Attention(RMSNorm(x))<br />
          out = h + SwiGLU_FFN(RMSNorm(h))
        </div>
      </div>
    </div>
  );
};

const CausalMaskDemo: React.FC = () => {
  const words = ['הגיבור', 'יצא', 'למסע', 'גדול'];
  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-300">
        כשאנחנו מאמנים מודל לנחש את המילה הבאה, הוא מקבל את כל המשפט במקביל. איך מונעים ממנו "להציץ" במילה הבאה ולרמות?
        משתמשים ב-<strong>Causal Mask</strong> — מאפסים (שמים <code className="text-rose-300">-∞</code> לפני Softmax) את כל המילים שבעתיד!
      </p>
      <div className="p-4 rounded-2xl bg-slate-950/90 border border-slate-800 overflow-x-auto">
        <table className="w-full text-center">
          <thead>
            <tr>
              <th className="p-2 text-xs text-slate-400">המילה הנוכחית ↓ רואה את →</th>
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
                        {allowed ? '✓ רואה' : '🔒 חסום (-∞)'}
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
        <span>כך אימון אחד על משפט של 4 מילים מלמד במקביל 4 בעיות ניחוש בלי שום רמאות!</span>
      </div>
    </div>
  );
};

export const Slide06Transformer: React.FC = () => {
  const [activeStage, setActiveStage] = useState(SIMPLE_STAGES[2]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-pink-300">שלב 4 — הארכיטקטורה המלאה</span>
          <h2 className="text-3xl md:text-5xl font-black text-white mt-1">
            המנוע שבפנים: הטרנספורמר (Transformer) ⚡
          </h2>
        </div>

        <DeepDiveDrawer
          title="אנטומיה מלאה של Decoder Transformer"
          subtitle="איך LayerNorm, Residual Connections, FFN ו-Causal Mask עובדים יחד ב-96 שכבות?"
          tabs={[
            {
              id: 'block',
              label: 'בלוק הטרנספורמר האינטראקטיבי',
              content: <DeepTransformerBlock />,
            },
            {
              id: 'mask',
              label: 'Causal Masking (מסכת עתיד)',
              content: <CausalMaskDemo />,
            },
          ]}
        />
      </div>

      <p className="text-lg text-slate-300 max-w-4xl">
        האות <strong className="text-pink-300">T</strong> ב-ChatGP<strong>T</strong> היא <strong>Transformer</strong>!
        תדמיינו פס ייצור חכם שבו המשפט עובר 5 תחנות — ושימו לב שהתחנות 3 ו-4 חוזרות על עצמן <strong className="text-cyan-300">עשרות פעמים ברצף</strong>!
      </p>

      {/* Visual Interactive Pipeline */}
      <div className="glass-card-bright rounded-3xl p-6 space-y-6 border-pink-500/30">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3 items-stretch">
          {SIMPLE_STAGES.map((stage, idx) => {
            const isSel = stage.id === activeStage.id;
            return (
              <div key={stage.id} className="flex items-center gap-2">
                <button
                  onClick={() => {
                    soundEngine.playPop();
                    setActiveStage(stage);
                  }}
                  className={`flex-1 h-full p-4 rounded-2xl bg-gradient-to-b border text-center flex flex-col items-center justify-center gap-2 transition-all cursor-pointer ${
                    stage.color
                  } ${isSel ? 'scale-105 ring-2 ring-white shadow-xl' : 'opacity-80 hover:opacity-100'}`}
                >
                  <span className="text-3xl">{stage.icon}</span>
                  <div className="font-extrabold text-sm md:text-base text-white">{stage.title}</div>
                  <div className="text-xs text-slate-300">{stage.short}</div>
                </button>
                {idx < SIMPLE_STAGES.length - 1 && (
                  <ArrowLeft className="hidden md:block w-5 h-5 text-slate-500 shrink-0" />
                )}
              </div>
            );
          })}
        </div>

        {/* Highlighted Repeat Loop Badge */}
        <div className="flex items-center justify-center gap-2 text-xs font-bold text-amber-300 bg-amber-500/10 border border-amber-400/25 rounded-xl py-2 px-4">
          <Layers className="w-4 h-4" />
          <span>שכבות 3 (קשב) + 4 (חשיבה) משוכפלות אחת אחרי השנייה 32 עד 96 פעמים — כל שכבה מעמיקה את ההבנה!</span>
        </div>

        {/* Selected Stage Details */}
        <div className="p-5 rounded-2xl bg-slate-950/90 border border-slate-800 flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-slate-900 border border-slate-700 flex items-center justify-center text-3xl shrink-0">
            {activeStage.icon}
          </div>
          <div>
            <div className="text-lg font-black text-white flex items-center gap-2">
              <span>{activeStage.title}</span>
              <Cpu className="w-4 h-4 text-pink-400" />
            </div>
            <p className="text-slate-300 text-base mt-0.5">{activeStage.desc}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
