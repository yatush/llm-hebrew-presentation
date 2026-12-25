import React, { useEffect, useState } from 'react';
import { Compass, Sparkles, ArrowLeftRight, ArrowUpDown, Play, Plus, Minus } from 'lucide-react';
import { DeepDiveDrawer } from '../components/DeepDiveDrawer';
import { soundEngine } from '../audio/soundEngine';

interface TokenPoint {
  token: string;
  x: number;
  y: number;
  cluster: 'royal' | 'family' | 'animals' | 'parts';
  emoji: string;
  vec: [number, number, number];
}

// 100% mathematically consistent 2D semantic grid:
// - Moving RIGHT by +20 (dy = 0): ALWAYS Male -> Female!
// - Moving UP by 22 (dx = 0): ALWAYS Young -> Adult!
const TOKEN_POINTS: TokenPoint[] = [
  // Royalty (top-left)
  { token: 'מלך', x: 18, y: 22, cluster: 'royal', emoji: '👑', vec: [0.18, 0.85, 0.90] },
  { token: 'מלכה', x: 38, y: 22, cluster: 'royal', emoji: '👸', vec: [0.88, 0.85, 0.90] },
  { token: 'נסיך', x: 18, y: 44, cluster: 'royal', emoji: '🤴', vec: [0.18, 0.25, 0.90] },
  { token: 'נסיכה', x: 38, y: 44, cluster: 'royal', emoji: '👑', vec: [0.88, 0.25, 0.90] },

  // Family (top-right) — EXACT SAME +20 horizontal & -22 vertical!
  { token: 'אבא', x: 64, y: 22, cluster: 'family', emoji: '👨', vec: [0.18, 0.85, 0.20] },
  { token: 'אמא', x: 84, y: 22, cluster: 'family', emoji: '👩', vec: [0.88, 0.85, 0.20] },
  { token: 'ילד', x: 64, y: 44, cluster: 'family', emoji: '👦', vec: [0.18, 0.25, 0.20] },
  { token: 'ילדה', x: 84, y: 44, cluster: 'family', emoji: '👧', vec: [0.88, 0.25, 0.20] },

  // Animals (bottom-left) — EXACT SAME +20 horizontal & -18 vertical!
  { token: 'אריה', x: 18, y: 69, cluster: 'animals', emoji: '🦁', vec: [0.18, 0.80, -0.70] },
  { token: 'לביאה', x: 38, y: 69, cluster: 'animals', emoji: '🦁', vec: [0.88, 0.80, -0.70] },
  { token: 'גור', x: 18, y: 87, cluster: 'animals', emoji: '🐶', vec: [0.18, 0.20, -0.70] },
  { token: 'גורה', x: 38, y: 87, cluster: 'animals', emoji: '🐕', vec: [0.88, 0.20, -0.70] },

  // Subword Suffix Tokens (bottom-right) — EXACT SAME +20 horizontal!
  { token: '־ים', x: 64, y: 76, cluster: 'parts', emoji: '🧩', vec: [0.18, 0.50, -0.95] },
  { token: '־ות', x: 84, y: 76, cluster: 'parts', emoji: '🧩', vec: [0.88, 0.50, -0.95] },
];

interface VectorExperiment {
  id: string;
  label: string;
  axis: 'x' | 'y';
  startToken: string;
  refFrom: string;
  refTo: string;
  resultToken: string;
  formulaParts: { base: string; minus: string; plus: string; res: string };
  badgeText: string;
  step1Text: string;
  step2Text: string;
  step3Text: string;
}

const VECTOR_EXPERIMENTS: VectorExperiment[] = [
  {
    id: 'king-queen',
    label: '➡️ ימינה (זכר ← נקבה): מלך → מלכה',
    axis: 'x',
    startToken: 'מלך',
    refFrom: 'ילד',
    refTo: 'ילדה',
    resultToken: 'מלכה',
    formulaParts: { base: 'מלך', minus: 'ילד', plus: 'ילדה', res: 'מלכה' },
    badgeText: '+20 צעדים ימינה ➡️',
    step1Text: 'מודדים את המעבר האופקי מ"ילד" אל "ילדה" (+20 ימינה).',
    step2Text: 'מרימים בדיוק את אותה החתיכה ומניחים אותה על "מלך"!',
    step3Text: 'הנקודה גולשת בדיוק ימינה ונוחתת בול על "מלכה"! 🎉',
  },
  {
    id: 'prince-king',
    label: '⬆️ למעלה (צעיר ← מבוגר): נסיך → מלך',
    axis: 'y',
    startToken: 'נסיך',
    refFrom: 'ילד',
    refTo: 'אבא',
    resultToken: 'מלך',
    formulaParts: { base: 'נסיך', minus: 'ילד', plus: 'אבא', res: 'מלך' },
    badgeText: '+22 צעדים למעלה ⬆️',
    step1Text: 'מודדים את המעבר האנכי מ"ילד" למעלה אל "אבא" (צעיר ← מבוגר).',
    step2Text: 'מרימים את אותה החתיכה האנכית ומניחים אותה על "נסיך"!',
    step3Text: 'הנקודה עולה ישר למעלה ונוחתת בדיוק על "מלך"! 🎉',
  },
  {
    id: 'mom-girl',
    label: '⬇️ למטה (מבוגר ← צעיר): אמא → ילדה',
    axis: 'y',
    startToken: 'אמא',
    refFrom: 'מלכה',
    refTo: 'נסיכה',
    resultToken: 'ילדה',
    formulaParts: { base: 'אמא', minus: 'מלכה', plus: 'נסיכה', res: 'ילדה' },
    badgeText: '+22 צעדים למטה ⬇️',
    step1Text: 'מודדים את המעבר האנכי ההפוך מ"מלכה" למטה אל "נסיכה".',
    step2Text: 'מרימים את אותה החתיכה ומניחים אותה על "אמא"!',
    step3Text: 'הנקודה יורדת ישר למטה ונוחתת בדיוק על "ילדה"! 🎉',
  },
  {
    id: 'suffix-jump',
    label: '➡️ ימינה על טוקן סיומת: ־ים → ־ות',
    axis: 'x',
    startToken: '־ים',
    refFrom: 'אבא',
    refTo: 'אמא',
    resultToken: '־ות',
    formulaParts: { base: '־ים', minus: 'אבא', plus: 'אמא', res: '־ות' },
    badgeText: '+20 צעדים ימינה ➡️',
    step1Text: 'מודדים את המעבר מ"אבא" אל "אמא" (+20 ימינה).',
    step2Text: 'מעבירים בדיוק את אותו החץ אל טוקן הסיומת "־ים"!',
    step3Text: 'אפילו על סיומות — אותו חץ בדיוק מביא אותנו ל-"־ות"! 🎉',
  },
];

const GENDER_PAIRS: Array<[string, string]> = [
  ['מלך', 'מלכה'],
  ['נסיך', 'נסיכה'],
  ['אבא', 'אמא'],
  ['ילד', 'ילדה'],
  ['אריה', 'לביאה'],
  ['גור', 'גורה'],
  ['־ים', '־ות'],
];

const AGE_PAIRS: Array<[string, string]> = [
  ['נסיך', 'מלך'],
  ['נסיכה', 'מלכה'],
  ['ילד', 'אבא'],
  ['ילדה', 'אמא'],
  ['גור', 'אריה'],
  ['גורה', 'לביאה'],
];

const CLUSTER_COLORS: Record<TokenPoint['cluster'], { dot: string; label: string; name: string }> = {
  royal: { dot: '#c084fc', label: 'text-violet-300', name: 'מלוכה' },
  family: { dot: '#fbbf24', label: 'text-amber-300', name: 'משפחה' },
  animals: { dot: '#34d399', label: 'text-emerald-300', name: 'בעלי חיים' },
  parts: { dot: '#38bdf8', label: 'text-sky-300', name: 'טוקנים (סיומות)' },
};

function dist(a: TokenPoint, b: TokenPoint) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

const PositionalEncodingVisual: React.FC = () => {
  const [pos, setPos] = useState(2);
  const words = ['הילד', 'ליטף', 'את', 'הכלב', 'החמוד'];

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-300">
        בניגוד לבני אדם שקוראים מילה אחרי מילה, <strong>טרנספורמר קורא את כל הטוקנים במשפט בבת אחת!</strong>
        אם לא נוסיף לכל טוקן "תגית מיקום" (<strong>Positional Encoding</strong>), המודל לא יידע להבדיל בין{' '}
        <span className="text-emerald-300">"הכלב רדף אחרי החתול"</span> לבין{' '}
        <span className="text-rose-300">"החתול רדף אחרי הכלב"</span>!
      </p>

      <div className="flex flex-wrap gap-2">
        {words.map((w, idx) => (
          <button
            key={idx}
            onClick={() => {
              soundEngine.playPop();
              setPos(idx);
            }}
            className={`px-3.5 py-2 rounded-xl text-sm font-bold border transition cursor-pointer ${
              pos === idx
                ? 'bg-cyan-600 border-cyan-300 text-white'
                : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <span className="font-mono text-xs opacity-75 ml-1.5">מיקום {idx + 1}</span>
            {w}
          </button>
        ))}
      </div>

      <div className="p-4 rounded-2xl bg-slate-950/90 border border-cyan-500/30 space-y-2">
        <div className="text-xs text-slate-400">
          גלי סינוס וקוסינוס יוצרים חתימה ייחודית לכל מיקום (מיקום {pos + 1}):
        </div>
        <div className="grid grid-cols-8 gap-1.5" dir="ltr">
          {Array.from({ length: 8 }).map((_, d) => {
            const val = d % 2 === 0 ? Math.sin(pos / Math.pow(10, d / 4)) : Math.cos(pos / Math.pow(10, d / 4));
            const norm = (val + 1) / 2;
            return (
              <div key={d} className="text-center">
                <div
                  className="h-10 rounded-lg border border-white/15 flex items-center justify-center font-mono text-[11px] font-bold text-white"
                  style={{
                    backgroundColor: `rgba(34, 211, 238, ${0.15 + norm * 0.7})`,
                  }}
                >
                  {val.toFixed(2)}
                </div>
                <div className="text-[10px] font-mono text-slate-500 mt-1">d{d}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export const Slide04Embeddings: React.FC = () => {
  const [selected, setSelected] = useState<TokenPoint>(TOKEN_POINTS[0]);
  const [mode, setMode] = useState<'explore' | 'gender' | 'age' | 'math'>('math');
  const [expIdx, setExpIdx] = useState(0);
  const [animStep, setAnimStep] = useState<0 | 1 | 2>(0);

  const byToken = new Map(TOKEN_POINTS.map((p) => [p.token, p]));
  const exp = VECTOR_EXPERIMENTS[expIdx];
  const startPt = byToken.get(exp.startToken)!;
  const refFromPt = byToken.get(exp.refFrom)!;
  const refToPt = byToken.get(exp.refTo)!;
  const resPt = byToken.get(exp.resultToken)!;

  useEffect(() => {
    if (mode !== 'math') return;
    setAnimStep(0);
    const t1 = window.setTimeout(() => {
      soundEngine.playPop();
      setAnimStep(1);
    }, 950);
    const t2 = window.setTimeout(() => {
      soundEngine.playPop();
      setAnimStep(2);
    }, 2150);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [mode, expIdx]);

  const replayAnimation = () => {
    soundEngine.playPop();
    setAnimStep(0);
    window.setTimeout(() => {
      soundEngine.playPop();
      setAnimStep(1);
    }, 900);
    window.setTimeout(() => {
      soundEngine.playPop();
      setAnimStep(2);
    }, 2050);
  };

  const dx = refToPt.x - refFromPt.x;
  const dy = refToPt.y - refFromPt.y;
  const carryX = animStep >= 1 ? startPt.x - refFromPt.x : 0;
  const carryY = animStep >= 1 ? startPt.y - refFromPt.y : 0;

  // Neighbors inside the same cluster (never jumping weirdly across clusters)
  const neighbors = TOKEN_POINTS.filter((w) => w.token !== selected.token && w.cluster === selected.cluster)
    .map((w) => ({ ...w, similarity: Math.max(45, Math.round(100 - dist(selected, w) * 1.4)) }))
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, 3);

  const cometX = animStep === 2 ? resPt.x : startPt.x;
  const cometY = animStep === 2 ? resPt.y : startPt.y;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-300">שלב 3 — להבין משמעות</span>
          <h2 className="text-3xl md:text-5xl font-black text-white mt-1">
            קשרים בין רעיונות: מפת משבצות דו-ממדית! 🗺️
          </h2>
        </div>

        <DeepDiveDrawer
          title="איך משמעות נשמרת במספרים? (Embeddings ו-Positional Encoding)"
          subtitle="במפה שלנו יש 2 כיוונים (מין וגיל) — ב-AI אמיתי יש אלפי כיוונים במקביל!"
          tabs={[
            {
              id: 'arithmetic',
              label: 'חשבון עם רעיונות (Vector Arithmetic)',
              content: (
                <div className="space-y-4">
                  <p className="text-sm text-slate-300">
                    כאן ראינו 2 צירים בלבד: <strong>ימינה/שמאלה (זכר/נקבה)</strong> ו<strong>למעלה/למטה (צעיר/מבוגר)</strong>.
                    במודל שפה אמיתי יש <strong>4,096 עד 12,288 צירים</strong> — ציר לגודל, ציר לרגש, ציר לזמן עבר/עתיד, ציר למדינה/בירה!
                  </p>
                  <div className="p-3.5 rounded-xl bg-slate-950/90 border border-slate-700 font-mono text-center text-cyan-300 text-sm" dir="ltr">
                    CosineSimilarity(A, B) = (A · B) / (‖A‖ × ‖B‖)
                  </div>
                </div>
              ),
            },
            {
              id: 'pos',
              label: 'איך המחשב זוכר את סדר המילים?',
              content: <PositionalEncodingVisual />,
            },
          ]}
        />
      </div>

      {/* Mode Switcher Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => {
              soundEngine.playPop();
              setMode('math');
            }}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl text-xs font-extrabold border transition cursor-pointer ${
              mode === 'math'
                ? 'bg-gradient-to-l from-violet-500 to-cyan-500 text-white border-cyan-300 shadow-lg'
                : 'bg-slate-800/90 text-cyan-300 border-cyan-400/40 hover:bg-slate-700'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>✨ מרימים חץ ומעבירים!</span>
          </button>
          <button
            onClick={() => {
              soundEngine.playPop();
              setMode('gender');
            }}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl text-xs font-extrabold border transition cursor-pointer ${
              mode === 'gender'
                ? 'bg-amber-500 text-slate-950 border-amber-300 shadow-lg'
                : 'bg-slate-800/90 text-amber-300 border-amber-400/40 hover:bg-slate-700'
            }`}
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
            <span>ציר X: זכר ↔ נקבה</span>
          </button>
          <button
            onClick={() => {
              soundEngine.playPop();
              setMode('age');
            }}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl text-xs font-extrabold border transition cursor-pointer ${
              mode === 'age'
                ? 'bg-emerald-400 text-slate-950 border-emerald-200 shadow-lg'
                : 'bg-slate-800/90 text-emerald-300 border-emerald-400/40 hover:bg-slate-700'
            }`}
          >
            <ArrowUpDown className="w-3.5 h-3.5" />
            <span>ציר Y: צעיר ↕ מבוגר</span>
          </button>
          <button
            onClick={() => {
              soundEngine.playPop();
              setMode('explore');
            }}
            className={`px-4 py-2 rounded-2xl text-xs font-extrabold border transition cursor-pointer ${
              mode === 'explore'
                ? 'bg-indigo-500 text-white border-indigo-300 shadow-lg'
                : 'bg-slate-800/90 text-slate-200 border-slate-700 hover:bg-slate-700'
            }`}
          >
            🧭 חקירת שכונות
          </button>
        </div>

        {mode === 'math' && (
          <button
            onClick={replayAnimation}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>הפעל שוב</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Interactive 2D Semantic Grid */}
        <div className="lg:col-span-2 glass-card-bright rounded-3xl p-4 border-emerald-500/30 relative">
          <svg viewBox="0 0 100 102" className="w-full h-[315px] md:h-[350px]">
            <defs>
              <filter id="glowNode">
                <feGaussianBlur stdDeviation="1.4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Battleship-style X / Y Grid */}
            {[20, 40, 60, 80].map((v) => (
              <g key={`grid-${v}`}>
                <line x1={v} y1={6} x2={v} y2={94} stroke="rgba(148,163,184,0.12)" strokeWidth="0.35" strokeDasharray="1.5 1.5" />
                <line x1={7} y1={v} x2={95} y2={v} stroke="rgba(148,163,184,0.12)" strokeWidth="0.35" strokeDasharray="1.5 1.5" />
              </g>
            ))}

            {/* X & Y Axes with 100% consistent labels! */}
            <line x1={7} y1={94} x2={96} y2={94} stroke="rgba(148,163,184,0.5)" strokeWidth="0.6" />
            <line x1={7} y1={94} x2={7} y2={4} stroke="rgba(148,163,184,0.5)" strokeWidth="0.6" />
            <text x={52} y={99.5} textAnchor="middle" fill="#fbbf24" fontSize="2.8" fontWeight="800">
              ציר X (ימינה): זכר —————→ נקבה
            </text>
            <text x={3.2} y={50} textAnchor="middle" fill="#34d399" fontSize="2.8" fontWeight="800" transform="rotate(-90 3.2 50)">
              ציר Y (למעלה): צעיר / קטן —————→ מבוגר / גדול
            </text>

            {/* 4 Clean Cluster Halos + Labels */}
            <rect x="10" y="12" width="36" height="38" rx="6" fill="rgba(192,132,252,0.07)" stroke="rgba(192,132,252,0.2)" strokeWidth="0.35" />
            <text x="28" y="10" textAnchor="middle" fill="#c084fc" fontSize="3.1" fontWeight="800">שכונת מלוכה</text>

            <rect x="56" y="12" width="36" height="38" rx="6" fill="rgba(251,191,36,0.07)" stroke="rgba(251,191,36,0.2)" strokeWidth="0.35" />
            <text x="74" y="10" textAnchor="middle" fill="#fbbf24" fontSize="3.1" fontWeight="800">שכונת משפחה</text>

            <rect x="10" y="59" width="36" height="33" rx="6" fill="rgba(52,211,153,0.07)" stroke="rgba(52,211,153,0.2)" strokeWidth="0.35" />
            <text x="28" y="57" textAnchor="middle" fill="#34d399" fontSize="3.1" fontWeight="800">שכונת בעלי חיים</text>

            <rect x="56" y="64" width="36" height="24" rx="6" fill="rgba(56,189,248,0.07)" stroke="rgba(56,189,248,0.2)" strokeWidth="0.35" />
            <text x="74" y="62" textAnchor="middle" fill="#38bdf8" fontSize="3.1" fontWeight="800">טוקנים (סיומות)</text>

            {/* MODE 1: Explore */}
            {mode === 'explore' &&
              neighbors.map((n) => (
                <line
                  key={n.token}
                  x1={selected.x}
                  y1={selected.y}
                  x2={n.x}
                  y2={n.y}
                  stroke={CLUSTER_COLORS[selected.cluster].dot}
                  strokeWidth="0.7"
                  strokeDasharray="1.8 1.2"
                  opacity={0.85}
                />
              ))}

            {/* MODE 2: Horizontal X-Axis (Male -> Female) */}
            {mode === 'gender' &&
              GENDER_PAIRS.map(([m, f]) => {
                const a = byToken.get(m);
                const b = byToken.get(f);
                if (!a || !b) return null;
                return (
                  <g key={`${m}-${f}`}>
                    <line x1={a.x + 2.8} y1={a.y} x2={b.x - 3.2} y2={b.y} stroke="#fbbf24" strokeWidth="1.2" />
                    <circle cx={b.x - 3.0} cy={b.y} r="1.2" fill="#fbbf24" />
                  </g>
                );
              })}

            {/* MODE 3: Vertical Y-Axis (Young -> Adult) */}
            {mode === 'age' &&
              AGE_PAIRS.map(([young, adult]) => {
                const a = byToken.get(young);
                const b = byToken.get(adult);
                if (!a || !b) return null;
                return (
                  <g key={`${young}-${adult}`}>
                    <line x1={a.x} y1={a.y - 3.2} x2={b.x} y2={b.y + 3.2} stroke="#34d399" strokeWidth="1.2" />
                    <circle cx={b.x} cy={b.y + 3.0} r="1.2" fill="#34d399" />
                  </g>
                );
              })}

            {/* Token Nodes */}
            {TOKEN_POINTS.map((wp) => {
              const isSel = mode === 'explore' && wp.token === selected.token;
              const isMathHighlight =
                mode === 'math' &&
                (wp.token === exp.startToken ||
                  wp.token === exp.refFrom ||
                  wp.token === exp.refTo ||
                  (animStep >= 2 && wp.token === exp.resultToken));
              const color = CLUSTER_COLORS[wp.cluster].dot;
              return (
                <g
                  key={wp.token}
                  onClick={() => {
                    soundEngine.playPop();
                    setSelected(wp);
                    if (mode !== 'explore') setMode('explore');
                  }}
                  className="cursor-pointer"
                >
                  {(isSel || isMathHighlight) && (
                    <circle cx={wp.x} cy={wp.y} r="5.0" fill={color} opacity={0.28} />
                  )}
                  <circle
                    cx={wp.x}
                    cy={wp.y}
                    r={isSel || isMathHighlight ? 3.0 : 2.1}
                    fill={color}
                    stroke="#0f172a"
                    strokeWidth="0.6"
                  />
                  <text
                    x={wp.x}
                    y={wp.y - 3.5}
                    textAnchor="middle"
                    fill={isSel || isMathHighlight ? '#ffffff' : '#cbd5e1'}
                    fontSize={isSel || isMathHighlight ? '3.9' : '3.2'}
                    fontWeight={isSel || isMathHighlight ? '800' : '600'}
                  >
                    {wp.token}
                  </text>
                </g>
              );
            })}

            {/* MODE 4: Rendered LAST (highest z-index!) — Physically Lifting & Carrying Arrow Piece! */}
            {mode === 'math' && (
              <g style={{ pointerEvents: 'none' }}>
                {/* Ghost reference line */}
                <line
                  x1={refFromPt.x}
                  y1={refFromPt.y}
                  x2={refToPt.x}
                  y2={refToPt.y}
                  stroke="#22d3ee"
                  strokeWidth="1.0"
                  strokeDasharray="1.8 1.2"
                  opacity="0.6"
                />

                {/* Moving Arrow Piece (exact horizontal OR exact vertical!) */}
                <g
                  style={{
                    transform: `translate(${carryX}px, ${carryY}px)`,
                    transition: 'transform 1.0s cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                >
                  <line
                    x1={refFromPt.x}
                    y1={refFromPt.y}
                    x2={refFromPt.x + dx}
                    y2={refFromPt.y + dy}
                    stroke={exp.axis === 'x' ? '#fbbf24' : '#34d399'}
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    filter="url(#glowNode)"
                  />
                  <circle
                    cx={refFromPt.x + dx}
                    cy={refFromPt.y + dy}
                    r="1.9"
                    fill={exp.axis === 'x' ? '#fbbf24' : '#34d399'}
                    stroke="#fff"
                    strokeWidth="0.5"
                  />
                  {/* Floating badge positioned cleanly away from node labels */}
                  <rect
                    x={exp.axis === 'x' ? refFromPt.x + dx / 2 - 12 : refFromPt.x + 3.2}
                    y={exp.axis === 'x' ? refFromPt.y + 3.2 : refFromPt.y + dy / 2 - 2.6}
                    width="24"
                    height="5.2"
                    rx="1.8"
                    fill="#0f172a"
                    fillOpacity="0.96"
                    stroke={exp.axis === 'x' ? '#fbbf24' : '#34d399'}
                    strokeWidth="0.55"
                  />
                  <text
                    x={exp.axis === 'x' ? refFromPt.x + dx / 2 : refFromPt.x + 15.2}
                    y={exp.axis === 'x' ? refFromPt.y + 6.7 : refFromPt.y + dy / 2 + 0.9}
                    textAnchor="middle"
                    fill={exp.axis === 'x' ? '#fbbf24' : '#34d399'}
                    fontSize="2.35"
                    fontWeight="800"
                  >
                    {exp.badgeText}
                  </text>
                </g>

                {animStep >= 2 && (
                  <circle cx={resPt.x} cy={resPt.y} r="6.5" fill="#34d399" opacity="0.32" />
                )}
                {animStep >= 1 && (
                  <circle
                    cx={cometX}
                    cy={cometY}
                    r="3.2"
                    fill="#ffffff"
                    stroke={exp.axis === 'x' ? '#fbbf24' : '#34d399'}
                    strokeWidth="1.2"
                    filter="url(#glowNode)"
                    style={{ transition: 'cx 0.85s cubic-bezier(0.22, 1, 0.36, 1), cy 0.85s cubic-bezier(0.22, 1, 0.36, 1)' }}
                  />
                )}
              </g>
            )}
          </svg>
        </div>

        {/* Right Panel */}
        <div className="glass-card-bright rounded-3xl p-5 flex flex-col justify-between space-y-4 border-slate-700/80">
          {mode === 'math' ? (
            <div className="space-y-3.5">
              <div className="text-xs font-extrabold text-cyan-300 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>נסו מעבר אופקי (ימינה) או אנכי (למעלה/למטה):</span>
              </div>

              <div className="space-y-1.5">
                {VECTOR_EXPERIMENTS.map((item, i) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      soundEngine.playPop();
                      setExpIdx(i);
                    }}
                    className={`w-full text-right px-3 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                      expIdx === i
                        ? 'bg-violet-600/35 border-violet-400 text-white shadow'
                        : 'bg-slate-900/80 border-slate-800 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              {/* Visual Equation */}
              <div className="p-3 rounded-2xl bg-slate-950/90 border border-amber-400/35 flex flex-wrap items-center justify-center gap-1.5 text-sm font-black text-white">
                <span className="px-2 py-0.5 rounded-lg bg-violet-500/25 text-violet-200">{exp.formulaParts.base}</span>
                <Minus className="w-3.5 h-3.5 text-rose-400" />
                <span className="px-2 py-0.5 rounded-lg bg-rose-500/20 text-rose-200">{exp.formulaParts.minus}</span>
                <Plus className="w-3.5 h-3.5 text-emerald-400" />
                <span className="px-2 py-0.5 rounded-lg bg-emerald-500/20 text-emerald-200">{exp.formulaParts.plus}</span>
                <span className="text-amber-300">=</span>
                <span className="px-2.5 py-0.5 rounded-lg bg-amber-500 text-slate-950">{exp.formulaParts.res}</span>
              </div>

              {/* Live 3-Step Narration */}
              <div className="space-y-1.5 text-xs">
                {[exp.step1Text, exp.step2Text, exp.step3Text].map((txt, idx) => (
                  <div
                    key={idx}
                    className={`p-2 rounded-xl border transition-all ${
                      animStep >= idx
                        ? 'bg-slate-900/90 border-cyan-500/40 text-white font-semibold'
                        : 'bg-slate-950/40 border-slate-800/50 text-slate-500'
                    }`}
                  >
                    <span className="font-mono text-cyan-300 ml-1.5">{idx + 1}.</span>
                    {txt}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-400 flex items-center gap-1">
                  <Compass className="w-3.5 h-3.5 text-emerald-300" />
                  <span>טוקן נבחר</span>
                </span>
                <span className={`text-xs font-bold ${CLUSTER_COLORS[selected.cluster].label}`}>
                  שכונת {CLUSTER_COLORS[selected.cluster].name}
                </span>
              </div>

              <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800">
                <span className="text-3xl">{selected.emoji}</span>
                <div>
                  <div className="text-2xl font-black text-white">{selected.token}</div>
                  <div className="text-xs font-mono text-cyan-300 mt-0.5" dir="ltr">
                    X={selected.x}, Y={100 - selected.y}
                  </div>
                </div>
              </div>

              <div className="space-y-2 pt-1">
                <div className="text-xs font-bold text-slate-300">השכנים הקרובים בשכונה:</div>
                {neighbors.map((n) => (
                  <button
                    key={n.token}
                    onClick={() => {
                      soundEngine.playPop();
                      setSelected(n);
                    }}
                    className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-800 transition cursor-pointer"
                  >
                    <span className="font-bold text-white flex items-center gap-2">
                      <span>{n.emoji}</span>
                      <span>{n.token}</span>
                    </span>
                    <span className="font-mono text-xs font-bold text-emerald-300">
                      קרבה {n.similarity}%
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="p-3 rounded-xl bg-amber-950/35 border border-amber-500/30 text-xs text-amber-100 flex items-start gap-2">
            <Sparkles className="w-4 h-4 shrink-0 mt-0.5 text-amber-300" />
            <span>
              ימינה = מזכר לנקבה, למעלה = מצעיר למבוגר — כל כיוון במפה הוא רעיון אמיתי!
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
