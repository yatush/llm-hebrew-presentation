import React, { useEffect, useState } from 'react';
import {
  ArrowLeftRight,
  ArrowUpDown,
  Compass,
  Crown,
  Minus,
  PawPrint,
  Play,
  Plus,
  Puzzle,
  Sparkles,
  Users,
} from 'lucide-react';
import { DeepDiveDrawer } from '../components/DeepDiveDrawer';
import { soundEngine } from '../audio/soundEngine';

interface TokenPoint {
  token: string;
  x: number;
  y: number;
  cluster: 'royal' | 'family' | 'animals' | 'parts';
}

// 100% mathematically consistent 2D semantic grid across ALL zones:
// - Moving RIGHT by +20 (dy = 0): ALWAYS Male -> Female!
// - Moving UP by -22 in SVG y (dx = 0): ALWAYS Young -> Adult!
const TOKEN_POINTS: TokenPoint[] = [
  // Zone 1: Royalty (top-left) — dx=+20, dy=-22
  { token: 'מלך', x: 18, y: 22, cluster: 'royal' },
  { token: 'מלכה', x: 38, y: 22, cluster: 'royal' },
  { token: 'נסיך', x: 18, y: 44, cluster: 'royal' },
  { token: 'נסיכה', x: 38, y: 44, cluster: 'royal' },

  // Zone 2: Family (top-right) — EXACT SAME dx=+20, dy=-22
  { token: 'אבא', x: 64, y: 22, cluster: 'family' },
  { token: 'אמא', x: 84, y: 22, cluster: 'family' },
  { token: 'ילד', x: 64, y: 44, cluster: 'family' },
  { token: 'ילדה', x: 84, y: 44, cluster: 'family' },

  // Zone 3: Animals (bottom-left) — EXACT SAME dx=+20, dy=-22, featuring חתול -> חתולה from Slide 2!
  { token: 'חתול', x: 18, y: 66, cluster: 'animals' },
  { token: 'חתולה', x: 38, y: 66, cluster: 'animals' },
  { token: 'גור', x: 18, y: 88, cluster: 'animals' },
  { token: 'גורה', x: 38, y: 88, cluster: 'animals' },

  // Zone 4: Subword Suffix Pieces from Step 1 (bottom-right) — EXACT SAME dx=+20
  { token: '־ים', x: 64, y: 77, cluster: 'parts' },
  { token: '־ות', x: 84, y: 77, cluster: 'parts' },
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
    id: 'cat-female',
    label: 'ימינה (זכר ← נקבה): חתול ← חתולה',
    axis: 'x',
    startToken: 'חתול',
    refFrom: 'ילד',
    refTo: 'ילדה',
    resultToken: 'חתולה',
    formulaParts: { base: 'חתול', minus: 'ילד', plus: 'ילדה', res: 'חתולה' },
    badgeText: '+20 צעדים ימינה',
    step1Text: 'מודדים את החץ מ"ילד" אל "ילדה" (+20 צעדים ימינה = נקבה).',
    step2Text: 'מרימים בדיוק את אותו החץ ומניחים אותו על "חתול" באזור החיות!',
    step3Text: 'הנקודה גולשת ימינה ונוחתת בול על "חתולה" — החתולה מהסיפור שלנו!',
  },
  {
    id: 'king-queen',
    label: 'ימינה (זכר ← נקבה): מלך ← מלכה',
    axis: 'x',
    startToken: 'מלך',
    refFrom: 'ילד',
    refTo: 'ילדה',
    resultToken: 'מלכה',
    formulaParts: { base: 'מלך', minus: 'ילד', plus: 'ילדה', res: 'מלכה' },
    badgeText: '+20 צעדים ימינה',
    step1Text: 'מודדים שוב את אותו מעבר אופקי מ"ילד" אל "ילדה" (+20 ימינה).',
    step2Text: 'מניחים את אותו החץ על "מלך" באזור המלוכה!',
    step3Text: 'הנקודה נוחתת בדיוק על "מלכה"!',
  },
  {
    id: 'kitten-cat',
    label: 'למעלה (צעיר ← מבוגר): גור ← חתול',
    axis: 'y',
    startToken: 'גור',
    refFrom: 'ילד',
    refTo: 'אבא',
    resultToken: 'חתול',
    formulaParts: { base: 'גור', minus: 'ילד', plus: 'אבא', res: 'חתול' },
    badgeText: '+22 צעדים למעלה',
    step1Text: 'מודדים את המעבר האנכי מ"ילד" למעלה אל "אבא" (צעיר ← מבוגר).',
    step2Text: 'מרימים את אותו חץ אנכי ומניחים אותו על "גור" באזור החיות!',
    step3Text: 'הנקודה עולה ישר למעלה ונוחתת בדיוק על "חתול"!',
  },
  {
    id: 'suffix-jump',
    label: 'ימינה על חתיכת סיומת: ־ים ← ־ות',
    axis: 'x',
    startToken: '־ים',
    refFrom: 'אבא',
    refTo: 'אמא',
    resultToken: '־ות',
    formulaParts: { base: '־ים', minus: 'אבא', plus: 'אמא', res: '־ות' },
    badgeText: '+20 צעדים ימינה',
    step1Text: 'מודדים את החץ מ"אבא" אל "אמא" (+20 ימינה).',
    step2Text: 'מניחים אותו על חתיכת הסיומת "־ים" (משלב 1)!',
    step3Text: 'אפילו על סיומות של מילים — אותו חץ מביא אותנו ל-"־ות"!',
  },
];

const GENDER_PAIRS: Array<[string, string]> = [
  ['מלך', 'מלכה'],
  ['נסיך', 'נסיכה'],
  ['אבא', 'אמא'],
  ['ילד', 'ילדה'],
  ['חתול', 'חתולה'],
  ['גור', 'גורה'],
  ['־ים', '־ות'],
];

const AGE_PAIRS: Array<[string, string]> = [
  ['נסיך', 'מלך'],
  ['נסיכה', 'מלכה'],
  ['ילד', 'אבא'],
  ['ילדה', 'אמא'],
  ['גור', 'חתול'],
  ['גורה', 'חתולה'],
];

const CLUSTER_COLORS: Record<TokenPoint['cluster'], { dot: string; label: string; name: string }> = {
  royal: { dot: '#c084fc', label: 'text-violet-300', name: 'אזור המלוכה' },
  family: { dot: '#fbbf24', label: 'text-amber-300', name: 'אזור המשפחה' },
  animals: { dot: '#34d399', label: 'text-emerald-300', name: 'אזור החיות' },
  parts: { dot: '#38bdf8', label: 'text-sky-300', name: 'אזור חתיכות סיומת' },
};

function dist(a: TokenPoint, b: TokenPoint) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

const ClusterIcon: React.FC<{ cluster: TokenPoint['cluster']; className?: string }> = ({ cluster, className = 'w-5 h-5' }) => {
  if (cluster === 'royal') return <Crown className={`${className} text-violet-300`} />;
  if (cluster === 'family') return <Users className={`${className} text-amber-300`} />;
  if (cluster === 'animals') return <PawPrint className={`${className} text-emerald-300`} />;
  return <Puzzle className={`${className} text-sky-300`} />;
};

const PositionalEncodingVisual: React.FC = () => {
  const [pos, setPos] = useState(0);
  const words = ['החתולה', 'רדפה', 'אחרי', 'הכלב', 'והיא', 'חזרה'];

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-300">
        בניגוד לבני אדם שקוראים מילה אחרי מילה, <strong>המכונה קוראת את כל המילים במשפט בבת אחת!</strong> אם לא נוסיף לכל מילה "מספר מיקום" (<strong>Positional Encoding</strong>), המכונה לא תדע להבדיל בין{' '}
        <span className="text-emerald-300">"החתולה רדפה אחרי הכלב"</span> לבין{' '}
        <span className="text-rose-300">"הכלב רדף אחרי החתולה"</span>!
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
          חתימת המיקום המתמטית שמתווספת למילה "{words[pos]}" (מיקום {pos + 1}):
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
  const [selected, setSelected] = useState<TokenPoint>(TOKEN_POINTS[9]); // חתולה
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

  const neighbors = TOKEN_POINTS.filter((w) => w.token !== selected.token && w.cluster === selected.cluster)
    .map((w) => ({ ...w, similarity: Math.max(45, Math.round(100 - dist(selected, w) * 1.4)) }))
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, 3);

  const cometX = animStep === 2 ? resPt.x : startPt.x;
  const cometY = animStep === 2 ? resPt.y : startPt.y;

  return (
    <div className="w-full rounded-[2rem] bg-gradient-to-b from-slate-900/85 via-slate-950/92 to-slate-950/96 border border-emerald-500/30 shadow-2xl px-6 md:px-10 py-3.5 space-y-2.5">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <span className="inline-block px-3 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-xs font-extrabold">
            שלב 2 מתוך 4 • מה כל מספר אומר? (אזורים של רעיונות)
          </span>
          <h2 className="text-2xl md:text-3xl font-black text-white mt-1">
            מפת הרעיונות: לכל אזור ולכל כיוון יש משמעות!
          </h2>
        </div>

        <DeepDiveDrawer
          title="איך משמעות נשמרת במספרים? (Embeddings ומיקום במשפט)"
          subtitle="במפה שלנו יש 2 כיוונים (מין וגיל) — בבינה מלאכותית אמיתית יש אלפי כיוונים במקביל!"
          tabs={[
            {
              id: 'arithmetic',
              label: 'חשבון עם רעיונות (Embeddings)',
              content: (
                <div className="space-y-4">
                  <p className="text-sm text-slate-300">
                    בשפה המקצועית, לנקודה של כל מילה במפה קוראים <strong>Embedding (שיבוץ וקטורי)</strong>. כאן ציירנו מפה עם <strong>2 צירים בלבד</strong>: ימינה/שמאלה (זכר/נקבה) ולמעלה/למטה (צעיר/מבוגר). במודל אמיתי יש <strong>4,096 צירים ומעלה</strong> — ציר לגודל, ציר לרגש, ציר לאוכל, ציר למקומות ועוד!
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
            className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-2xl text-xs font-extrabold border transition cursor-pointer ${
              mode === 'math'
                ? 'bg-gradient-to-l from-violet-500 to-cyan-500 text-white border-cyan-300 shadow-lg'
                : 'bg-slate-800/90 text-cyan-300 border-cyan-400/40 hover:bg-slate-700'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>מרימים חץ ומעבירים בין אזורים!</span>
          </button>
          <button
            onClick={() => {
              soundEngine.playPop();
              setMode('gender');
            }}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-2xl text-xs font-extrabold border transition cursor-pointer ${
              mode === 'gender'
                ? 'bg-amber-500 text-slate-950 border-amber-300 shadow-lg'
                : 'bg-slate-800/90 text-amber-300 border-amber-400/40 hover:bg-slate-700'
            }`}
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
            <span>כיוון ימינה: זכר ← נקבה</span>
          </button>
          <button
            onClick={() => {
              soundEngine.playPop();
              setMode('age');
            }}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-2xl text-xs font-extrabold border transition cursor-pointer ${
              mode === 'age'
                ? 'bg-emerald-400 text-slate-950 border-emerald-200 shadow-lg'
                : 'bg-slate-800/90 text-emerald-300 border-emerald-400/40 hover:bg-slate-700'
            }`}
          >
            <ArrowUpDown className="w-3.5 h-3.5" />
            <span>כיוון למעלה: צעיר ← מבוגר</span>
          </button>
          <button
            onClick={() => {
              soundEngine.playPop();
              setMode('explore');
            }}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-2xl text-xs font-extrabold border transition cursor-pointer ${
              mode === 'explore'
                ? 'bg-indigo-500 text-white border-indigo-300 shadow-lg'
                : 'bg-slate-800/90 text-slate-200 border-slate-700 hover:bg-slate-700'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            <span>לחיצה חופשית על אזורים</span>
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

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3.5 items-stretch">
        {/* Interactive 2D Idea-Zones Map */}
        <div className="lg:col-span-2 rounded-3xl bg-slate-950/85 border border-slate-800 p-2.5 relative flex items-center justify-center">
          <svg viewBox="0 0 100 103" className="w-full h-[250px] md:h-[260px]">
            <defs>
              <filter id="glowNode">
                <feGaussianBlur stdDeviation="1.4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Map Grid */}
            {[20, 40, 60, 80].map((v) => (
              <g key={`grid-${v}`}>
                <line x1={v} y1={6} x2={v} y2={94} stroke="rgba(148,163,184,0.12)" strokeWidth="0.35" strokeDasharray="1.5 1.5" />
                <line x1={7} y1={v} x2={95} y2={v} stroke="rgba(148,163,184,0.12)" strokeWidth="0.35" strokeDasharray="1.5 1.5" />
              </g>
            ))}

            {/* X & Y Axes */}
            <line x1={7} y1={94} x2={96} y2={94} stroke="rgba(148,163,184,0.5)" strokeWidth="0.6" />
            <line x1={7} y1={94} x2={7} y2={4} stroke="rgba(148,163,184,0.5)" strokeWidth="0.6" />
            <text x={52} y={100} textAnchor="middle" fill="#fbbf24" fontSize="2.8" fontWeight="800">
              ציר X (ימינה): זכר —————→ נקבה
            </text>
            <text x={3.2} y={50} textAnchor="middle" fill="#34d399" fontSize="2.8" fontWeight="800" transform="rotate(-90 3.2 50)">
              ציר Y (למעלה): צעיר —————→ מבוגר
            </text>

            {/* 4 Idea-Zones ("אזורים") matching Slide 2 terminology! */}
            <rect x="10" y="12" width="36" height="38" rx="6" fill="rgba(192,132,252,0.08)" stroke="rgba(192,132,252,0.28)" strokeWidth="0.4" strokeDasharray="1.5 1" />
            <text x="28" y="10" textAnchor="middle" fill="#c084fc" fontSize="3.1" fontWeight="800">אזור המלוכה</text>

            <rect x="56" y="12" width="36" height="38" rx="6" fill="rgba(251,191,36,0.08)" stroke="rgba(251,191,36,0.28)" strokeWidth="0.4" strokeDasharray="1.5 1" />
            <text x="74" y="10" textAnchor="middle" fill="#fbbf24" fontSize="3.1" fontWeight="800">אזור המשפחה</text>

            <rect x="10" y="56" width="36" height="36" rx="6" fill="rgba(52,211,153,0.09)" stroke="rgba(52,211,153,0.32)" strokeWidth="0.4" strokeDasharray="1.5 1" />
            <text x="28" y="54" textAnchor="middle" fill="#34d399" fontSize="3.1" fontWeight="800">אזור החיות (מהסיפור שלנו!)</text>

            <rect x="56" y="65" width="36" height="23" rx="6" fill="rgba(56,189,248,0.08)" stroke="rgba(56,189,248,0.28)" strokeWidth="0.4" strokeDasharray="1.5 1" />
            <text x="74" y="63" textAnchor="middle" fill="#38bdf8" fontSize="3.1" fontWeight="800">אזור חתיכות סיומת</text>

            {/* MODE: Explore */}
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

            {/* MODE: Horizontal X-Axis (Male -> Female) */}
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

            {/* MODE: Vertical Y-Axis (Young -> Adult) */}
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

            {/* MODE: Physically Lifting & Carrying Arrow Piece across Zones! */}
            {mode === 'math' && (
              <g style={{ pointerEvents: 'none' }}>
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
                  <rect
                    x={exp.axis === 'x' ? refFromPt.x + dx / 2 - 11.5 : refFromPt.x + 3.2}
                    y={exp.axis === 'x' ? refFromPt.y + 3.0 : refFromPt.y + dy / 2 - 2.6}
                    width="23"
                    height="5.0"
                    rx="1.8"
                    fill="#0f172a"
                    fillOpacity="0.96"
                    stroke={exp.axis === 'x' ? '#fbbf24' : '#34d399'}
                    strokeWidth="0.55"
                  />
                  <text
                    x={exp.axis === 'x' ? refFromPt.x + dx / 2 : refFromPt.x + 14.7}
                    y={exp.axis === 'x' ? refFromPt.y + 6.4 : refFromPt.y + dy / 2 + 0.8}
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

        {/* Right Interactive Story Panel */}
        <div className="rounded-3xl bg-slate-950/85 border border-slate-800 p-3.5 flex flex-col justify-between space-y-2">
          {mode === 'math' ? (
            <div className="space-y-2">
              <div className="text-xs font-extrabold text-cyan-300 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>בחרו ניסוי של העברת חץ בין אזורים:</span>
              </div>

              <div className="space-y-1">
                {VECTOR_EXPERIMENTS.map((item, i) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      soundEngine.playPop();
                      setExpIdx(i);
                    }}
                    className={`w-full text-right px-2.5 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                      expIdx === i
                        ? 'bg-emerald-500/25 border-emerald-400 text-white shadow'
                        : 'bg-slate-900/80 border-slate-800 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              {/* Visual Equation */}
              <div className="p-2 rounded-2xl bg-slate-900 border border-amber-400/35 flex flex-wrap items-center justify-center gap-1.5 text-xs md:text-sm font-black text-white">
                <span className="px-2 py-0.5 rounded-lg bg-violet-500/25 text-violet-200">{exp.formulaParts.base}</span>
                <Minus className="w-3.5 h-3.5 text-rose-400" />
                <span className="px-2 py-0.5 rounded-lg bg-rose-500/20 text-rose-200">{exp.formulaParts.minus}</span>
                <Plus className="w-3.5 h-3.5 text-emerald-400" />
                <span className="px-2 py-0.5 rounded-lg bg-emerald-500/20 text-emerald-200">{exp.formulaParts.plus}</span>
                <span className="text-amber-300">=</span>
                <span className="px-2.5 py-0.5 rounded-lg bg-amber-500 text-slate-950">{exp.formulaParts.res}</span>
              </div>

              {/* Live 3-Step Narration */}
              <div className="space-y-1 text-[11px] leading-snug">
                {[exp.step1Text, exp.step2Text, exp.step3Text].map((txt, idx) => (
                  <div
                    key={idx}
                    className={`px-2.5 py-1.5 rounded-xl border transition-all ${
                      animStep >= idx
                        ? 'bg-slate-900 border-cyan-500/40 text-white font-semibold'
                        : 'bg-slate-950/40 border-slate-800/50 text-slate-500'
                    }`}
                  >
                    <span className="font-mono text-cyan-300 ml-1">{idx + 1}.</span>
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
                  <span>נקודה נבחרת במפה</span>
                </span>
                <span className={`text-xs font-bold ${CLUSTER_COLORS[selected.cluster].label}`}>
                  {CLUSTER_COLORS[selected.cluster].name}
                </span>
              </div>

              <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-slate-900 border border-slate-800">
                <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                  <ClusterIcon cluster={selected.cluster} className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-2xl font-black text-white">{selected.token}</div>
                  <div className="text-xs font-mono text-cyan-300 mt-0.5" dir="ltr">
                    X={selected.x}, Y={100 - selected.y}
                  </div>
                </div>
              </div>

              <div className="space-y-2 pt-1">
                <div className="text-xs font-bold text-slate-300">שכנים קרובים באותו אזור:</div>
                {neighbors.map((n) => (
                  <button
                    key={n.token}
                    onClick={() => {
                      soundEngine.playPop();
                      setSelected(n);
                    }}
                    className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 transition cursor-pointer"
                  >
                    <span className="font-bold text-white flex items-center gap-2">
                      <ClusterIcon cluster={n.cluster} className="w-4 h-4" />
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

          <div className="p-2.5 rounded-xl bg-emerald-950/40 border border-emerald-500/30 text-xs text-emerald-100 flex items-start gap-2">
            <Sparkles className="w-4 h-4 shrink-0 mt-0.5 text-emerald-300" />
            <span>
              בזכות המפה הזאת המכונה ידעה בשקף 2 ש<strong>"החתולה"</strong> היא גם באזור החיות וגם בצד של <strong>נקבה</strong>!
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
