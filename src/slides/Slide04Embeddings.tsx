import React, { useEffect, useState } from 'react';
import { Compass, Sparkles, ArrowLeftRight, Play, Plus, Minus } from 'lucide-react';
import { DeepDiveDrawer } from '../components/DeepDiveDrawer';
import { soundEngine } from '../audio/soundEngine';

interface TokenPoint {
  token: string;
  x: number;
  y: number;
  cluster: 'animals' | 'food' | 'royal' | 'parts';
  emoji: string;
  vec: [number, number, number];
}

const TOKEN_POINTS: TokenPoint[] = [
  // Animals (top-left) — Male on left, Female shifted right by +14
  { token: 'כלב', x: 14, y: 22, cluster: 'animals', emoji: '🐶', vec: [0.88, 0.22, -0.41] },
  { token: 'כלבה', x: 28, y: 24, cluster: 'animals', emoji: '🐕', vec: [0.89, 0.25, +0.44] },
  { token: 'חתול', x: 16, y: 36, cluster: 'animals', emoji: '🐱', vec: [0.84, 0.29, -0.38] },
  { token: 'חתולה', x: 30, y: 38, cluster: 'animals', emoji: '🐈', vec: [0.85, 0.31, +0.46] },

  // Food (top-right)
  { token: 'פיצה', x: 70, y: 20, cluster: 'food', emoji: '🍕', vec: [-0.62, 0.88, 0.12] },
  { token: 'גלידה', x: 84, y: 24, cluster: 'food', emoji: '🍦', vec: [-0.58, 0.85, 0.21] },
  { token: 'אבטיח', x: 72, y: 35, cluster: 'food', emoji: '🍉', vec: [-0.66, 0.79, 0.16] },
  { token: 'עוגה', x: 86, y: 37, cluster: 'food', emoji: '🍰', vec: [-0.55, 0.83, 0.25] },

  // Royalty (bottom-left) — EXACT SAME +14 shift from Male to Female!
  { token: 'מלך', x: 14, y: 69, cluster: 'royal', emoji: '👑', vec: [0.12, -0.78, -0.42] },
  { token: 'מלכה', x: 28, y: 71, cluster: 'royal', emoji: '👸', vec: [0.14, -0.75, +0.45] },
  { token: 'נסיך', x: 16, y: 84, cluster: 'royal', emoji: '🤴', vec: [0.09, -0.82, -0.39] },
  { token: 'נסיכה', x: 30, y: 86, cluster: 'royal', emoji: '👑', vec: [0.11, -0.79, +0.47] },

  // Subword Tokens (bottom-right)
  { token: '־ים', x: 70, y: 69, cluster: 'parts', emoji: '🧩', vec: [-0.21, -0.44, -0.92] },
  { token: '־ות', x: 84, y: 71, cluster: 'parts', emoji: '🧩', vec: [-0.19, -0.41, +0.88] },
  { token: 'ה־', x: 71, y: 84, cluster: 'parts', emoji: '🧩', vec: [-0.26, -0.48, -0.75] },
  { token: 'ו־', x: 85, y: 86, cluster: 'parts', emoji: '🧩', vec: [-0.24, -0.46, -0.71] },
];

interface VectorExperiment {
  id: string;
  label: string;
  startToken: string;
  refFrom: string;
  refTo: string;
  resultToken: string;
  formulaParts: { base: string; minus: string; plus: string; res: string };
  step1Text: string;
  step2Text: string;
  step3Text: string;
}

const VECTOR_EXPERIMENTS: VectorExperiment[] = [
  {
    id: 'king-queen',
    label: '👑 מלך − זכר + נקבה = 👸 מלכה',
    startToken: 'מלך',
    refFrom: 'כלב',
    refTo: 'כלבה',
    resultToken: 'מלכה',
    formulaParts: { base: 'מלך', minus: 'כלב', plus: 'כלבה', res: 'מלכה' },
    step1Text: 'מתחילים בנקודה של "מלך" במפה.',
    step2Text: 'לוקחים את החץ שמפריד בין "כלב" ל"כלבה" (כיוון זכר ← נקבה).',
    step3Text: 'מחברים את אותו החץ אל "מלך" — והנקודה נוחתת בדיוק על "מלכה"! 🎉',
  },
  {
    id: 'princess-prince',
    label: '👑 נסיכה − נקבה + זכר = 🤴 נסיך',
    startToken: 'נסיכה',
    refFrom: 'חתולה',
    refTo: 'חתול',
    resultToken: 'נסיך',
    formulaParts: { base: 'נסיכה', minus: 'חתולה', plus: 'חתול', res: 'נסיך' },
    step1Text: 'מתחילים בנקודה של "נסיכה" במפה.',
    step2Text: 'לוקחים את החץ ההפוך — מ"חתולה" ל"חתול" (נקבה ← זכר).',
    step3Text: 'מזיזים את "נסיכה" באותו כיוון — ונוחתים בדיוק על "נסיך"! 🎉',
  },
  {
    id: 'suffix-jump',
    label: '🧩 ־ים − זכר + נקבה = 🧩 ־ות',
    startToken: '־ים',
    refFrom: 'מלך',
    refTo: 'מלכה',
    resultToken: '־ות',
    formulaParts: { base: '־ים', minus: 'מלך', plus: 'מלכה', res: '־ות' },
    step1Text: 'מתחילים בטוקן של סיומת רבים זכר: "־ים".',
    step2Text: 'מעתיקים את החץ שמחבר בין "מלך" ל"מלכה"!',
    step3Text: 'אותו חץ בדיוק לוקח אותנו מ-"־ים" אל הטוקן "־ות"! 🎉',
  },
];

const GENDER_PAIRS: Array<[string, string]> = [
  ['כלב', 'כלבה'],
  ['חתול', 'חתולה'],
  ['מלך', 'מלכה'],
  ['נסיך', 'נסיכה'],
  ['־ים', '־ות'],
];

const CLUSTER_COLORS: Record<TokenPoint['cluster'], { dot: string; label: string; name: string }> = {
  animals: { dot: '#34d399', label: 'text-emerald-300', name: 'בעלי חיים' },
  food: { dot: '#fbbf24', label: 'text-amber-300', name: 'אוכל' },
  royal: { dot: '#c084fc', label: 'text-violet-300', name: 'מלוכה' },
  parts: { dot: '#38bdf8', label: 'text-sky-300', name: 'חלקי מילים (טוקנים)' },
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
  const [mode, setMode] = useState<'explore' | 'gender' | 'math'>('explore');
  const [expIdx, setExpIdx] = useState(0);
  // 0 = measure arrow on ref pair, 1 = LIFT & CARRY that exact arrow onto startPt!, 2 = glide star along arrow to resPt!
  const [animStep, setAnimStep] = useState<0 | 1 | 2>(0);

  const byToken = new Map(TOKEN_POINTS.map((p) => [p.token, p]));
  const exp = VECTOR_EXPERIMENTS[expIdx];
  const startPt = byToken.get(exp.startToken)!;
  const refFromPt = byToken.get(exp.refFrom)!;
  const refToPt = byToken.get(exp.refTo)!;
  const resPt = byToken.get(exp.resultToken)!;

  // Auto-play: 0 (measure) -> 1 (pick up & carry arrow onto startPt!) -> 2 (land on result!)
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

  // Vector delta (the "piece" we pick up and move!)
  const dx = refToPt.x - refFromPt.x;
  const dy = refToPt.y - refFromPt.y;
  // Carrying translation: at step 0 the arrow sits at refFromPt; at step >= 1 it slides smoothly to startPt!
  const carryX = animStep >= 1 ? startPt.x - refFromPt.x : 0;
  const carryY = animStep >= 1 ? startPt.y - refFromPt.y : 0;

  const neighbors = TOKEN_POINTS.filter((w) => w.token !== selected.token)
    .map((w) => ({ ...w, similarity: Math.max(12, Math.round(100 - dist(selected, w) * 1.6)) }))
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
            קשרים בין רעיונות: טוקנים דומים גרים קרוב! 🗺️
          </h2>
        </div>

        <DeepDiveDrawer
          title="איך משמעות נשמרת במספרים? (Embeddings ו-Positional Encoding)"
          subtitle="איך המחשב עושה חשבון עם משמעות: מלך − זכר + נקבה = מלכה!"
          tabs={[
            {
              id: 'arithmetic',
              label: 'חשבון עם רעיונות (Vector Arithmetic)',
              content: (
                <div className="space-y-4">
                  <p className="text-sm text-slate-300">
                    במפה על המסך ראינו 2 ממדים, אבל ב-AI אמיתי לכל טוקן יש <strong>אלפי ממדים</strong>!
                    כל כיוון במפה מייצג רעיון — למשל כיוון של <strong>זכר ← נקבה</strong>, או <strong>יחיד ← רבים</strong>!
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
              setMode('explore');
            }}
            className={`px-4 py-2 rounded-2xl text-xs font-extrabold border transition cursor-pointer ${
              mode === 'explore'
                ? 'bg-emerald-500 text-slate-950 border-emerald-300 shadow-lg'
                : 'bg-slate-800/90 text-slate-200 border-slate-700 hover:bg-slate-700'
            }`}
          >
            🧭 חקירת שכונות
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
            <span>קשר זכר ↔ נקבה</span>
          </button>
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
            <span>✨ חיבור והפרדה באנימציה!</span>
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
        {/* Interactive Animated 2D Token Map */}
        <div className="lg:col-span-2 glass-card-bright rounded-3xl p-4 border-emerald-500/30 relative">
          <svg viewBox="0 0 100 100" className="w-full h-[310px] md:h-[345px]">
            <defs>
              <filter id="glowNode">
                <feGaussianBlur stdDeviation="1.6" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Kid-friendly X / Y Coordinate Grid (like Battleship / מפת משבצות!) */}
            {[20, 40, 60, 80].map((v) => (
              <g key={`grid-${v}`}>
                <line x1={v} y1={6} x2={v} y2={94} stroke="rgba(148,163,184,0.12)" strokeWidth="0.35" strokeDasharray="1.5 1.5" />
                <line x1={6} y1={v} x2={94} y2={v} stroke="rgba(148,163,184,0.12)" strokeWidth="0.35" strokeDasharray="1.5 1.5" />
              </g>
            ))}
            {/* X & Y Axes with simple arrows and labels */}
            <line x1={6} y1={94} x2={96} y2={94} stroke="rgba(148,163,184,0.45)" strokeWidth="0.6" />
            <line x1={6} y1={94} x2={6} y2={4} stroke="rgba(148,163,184,0.45)" strokeWidth="0.6" />
            <text x={50} y={98.8} textAnchor="middle" fill="#94a3b8" fontSize="2.7" fontWeight="700">
              ציר X (ימינה / שמאלה): זכר ←————→ נקבה
            </text>
            <text x={3.2} y={50} textAnchor="middle" fill="#94a3b8" fontSize="2.7" fontWeight="700" transform="rotate(-90 3.2 50)">
              ציר Y (נושא / שכונה)
            </text>

            {/* 4 Clean Cluster Halos + Labels */}
            <circle cx="22" cy="30" r="15" fill="rgba(52,211,153,0.08)" />
            <text x="22" y="12" textAnchor="middle" fill="#34d399" fontSize="3.2" fontWeight="700">שכונת בעלי חיים</text>

            <circle cx="78" cy="29" r="15" fill="rgba(251,191,36,0.08)" />
            <text x="78" y="12" textAnchor="middle" fill="#fbbf24" fontSize="3.2" fontWeight="700">שכונת אוכל</text>

            <circle cx="22" cy="77" r="15" fill="rgba(192,132,252,0.08)" />
            <text x="22" y="59" textAnchor="middle" fill="#c084fc" fontSize="3.2" fontWeight="700">שכונת מלוכה</text>

            <circle cx="78" cy="77" r="15" fill="rgba(56,189,248,0.08)" />
            <text x="78" y="59" textAnchor="middle" fill="#38bdf8" fontSize="3.2" fontWeight="700">חלקי מילים (טוקנים)</text>

            {/* MODE 1: Explore — lines to 3 true neighbors */}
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
                  opacity={0.8}
                />
              ))}

            {/* MODE 2: Parallel Male -> Female Vector Arrows */}
            {mode === 'gender' &&
              GENDER_PAIRS.map(([m, f]) => {
                const a = byToken.get(m);
                const b = byToken.get(f);
                if (!a || !b) return null;
                return (
                  <g key={`${m}-${f}`}>
                    <line x1={a.x + 2.5} y1={a.y + 0.3} x2={b.x - 2.8} y2={b.y - 0.3} stroke="#fbbf24" strokeWidth="1.2" />
                    <circle cx={b.x - 2.6} cy={b.y - 0.3} r="1.2" fill="#fbbf24" />
                  </g>
                );
              })}

            {/* MODE 3: PICK UP THE ARROW PIECE & CARRY IT ONTO THE NEW WORD! */}
            {mode === 'math' && (
              <g>
                {/* Ghost outline of where we measured the jump piece originally (refFrom -> refTo) */}
                <line
                  x1={refFromPt.x}
                  y1={refFromPt.y}
                  x2={refToPt.x}
                  y2={refToPt.y}
                  stroke="#22d3ee"
                  strokeWidth="1.0"
                  strokeDasharray="1.8 1.2"
                  opacity="0.55"
                />

                {/* THE MOVING ARROW PIECE ("החתיכה של המעבר") — physically lifts off refFrom->refTo and slides onto startPt! */}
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
                    stroke="#fbbf24"
                    strokeWidth="2.1"
                    strokeLinecap="round"
                    filter="url(#glowNode)"
                  />
                  {/* Arrowhead dot */}
                  <circle cx={refFromPt.x + dx} cy={refFromPt.y + dy} r="1.8" fill="#fbbf24" stroke="#fff" strokeWidth="0.5" />
                  {/* Floating badge showing exact X-step jump */}
                  <rect
                    x={refFromPt.x + dx / 2 - 9}
                    y={refFromPt.y + dy / 2 - 6.5}
                    width="18"
                    height="4.6"
                    rx="1.5"
                    fill="#0f172a"
                    stroke="#fbbf24"
                    strokeWidth="0.45"
                  />
                  <text
                    x={refFromPt.x + dx / 2}
                    y={refFromPt.y + dy / 2 - 3.3}
                    textAnchor="middle"
                    fill="#fbbf24"
                    fontSize="2.5"
                    fontWeight="800"
                  >
                    {dx > 0 ? `+${dx} צעדים ימינה` : `${dx} צעדים שמאלה`}
                  </text>
                </g>

                {/* Celebratory glow + gliding star landing on resPt at step 2 */}
                {animStep >= 2 && (
                  <circle cx={resPt.x} cy={resPt.y} r="6.8" fill="#34d399" opacity="0.32" />
                )}
                {animStep >= 1 && (
                  <circle
                    cx={cometX}
                    cy={cometY}
                    r="3.2"
                    fill="#34d399"
                    stroke="#ffffff"
                    strokeWidth="0.8"
                    filter="url(#glowNode)"
                    style={{ transition: 'cx 0.85s cubic-bezier(0.22, 1, 0.36, 1), cy 0.85s cubic-bezier(0.22, 1, 0.36, 1)' }}
                  />
                )}
              </g>
            )}

            {/* Token Nodes */}
            {TOKEN_POINTS.map((wp) => {
              const isSel = mode === 'explore' && wp.token === selected.token;
              const isMathHighlight =
                mode === 'math' &&
                (wp.token === exp.startToken ||
                  (animStep >= 1 && (wp.token === exp.refFrom || wp.token === exp.refTo)) ||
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
                    <circle cx={wp.x} cy={wp.y} r="5.5" fill={color} opacity={0.28} />
                  )}
                  <circle
                    cx={wp.x}
                    cy={wp.y}
                    r={isSel || isMathHighlight ? 3.2 : 2.2}
                    fill={color}
                    stroke="#0f172a"
                    strokeWidth="0.6"
                  />
                  <text
                    x={wp.x}
                    y={wp.y - 3.8}
                    textAnchor="middle"
                    fill={isSel || isMathHighlight ? '#ffffff' : '#cbd5e1'}
                    fontSize={isSel || isMathHighlight ? '4.1' : '3.2'}
                    fontWeight={isSel || isMathHighlight ? '800' : '600'}
                  >
                    {wp.token}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Right Panel: Switches between Token Inspector & Interactive Vector Math Controls */}
        <div className="glass-card-bright rounded-3xl p-5 flex flex-col justify-between space-y-4 border-slate-700/80">
          {mode === 'math' ? (
            <div className="space-y-4">
              <div className="text-xs font-extrabold text-cyan-300 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>בחרו משוואת רעיונות וצפו בנקודה זזה!</span>
              </div>

              <div className="space-y-2">
                {VECTOR_EXPERIMENTS.map((item, i) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      soundEngine.playPop();
                      setExpIdx(i);
                    }}
                    className={`w-full text-right px-3.5 py-2.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                      expIdx === i
                        ? 'bg-violet-600/35 border-violet-400 text-white shadow'
                        : 'bg-slate-900/80 border-slate-800 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              {/* Visual Equation Pill */}
              <div className="p-3.5 rounded-2xl bg-slate-950/90 border border-amber-400/35 flex flex-wrap items-center justify-center gap-1.5 text-sm font-black text-white">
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
                    className={`p-2.5 rounded-xl border transition-all ${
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
                    [{selected.vec.join(', ')}, ...]
                  </div>
                </div>
              </div>

              <div className="space-y-2 pt-1">
                <div className="text-xs font-bold text-slate-300">השכנים הכי קרובים במפה:</div>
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
              {mode === 'math'
                ? 'ככה המחשב עושה "חשבון" עם משמעות — בלי שאף אחד לימד אותו מילון!'
                : 'לחצו על "✨ חיבור והפרדה באנימציה!" למעלה כדי לראות נקודה ממש זזה על המפה!'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
