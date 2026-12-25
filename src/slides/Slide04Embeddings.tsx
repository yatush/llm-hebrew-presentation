import React, { useState } from 'react';
import { Compass, Sparkles, ArrowLeftRight } from 'lucide-react';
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

// 4 clean clusters × 4 tokens each — every clicked token connects ONLY to its true neighborhood!
// Notice how Male -> Female pairs (כלב->כלבה, חתול->חתולה, מלך->מלכה, נסיך->נסיכה)
// all share the EXACT SAME vector direction (+14 in X, +2 in Y)!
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

  // Subword Tokens (bottom-right) — bridges directly from Slide 4 (Tokens)!
  { token: '־ים', x: 70, y: 69, cluster: 'parts', emoji: '🧩', vec: [-0.21, -0.44, -0.92] },
  { token: '־ות', x: 84, y: 71, cluster: 'parts', emoji: '🧩', vec: [-0.19, -0.41, +0.88] },
  { token: 'ה־', x: 71, y: 84, cluster: 'parts', emoji: '🧩', vec: [-0.26, -0.48, -0.75] },
  { token: 'ו־', x: 85, y: 86, cluster: 'parts', emoji: '🧩', vec: [-0.24, -0.46, -0.71] },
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
  const [showGenderArrows, setShowGenderArrows] = useState(false);

  // Only show the 3 closest neighbors in the same semantic neighborhood (no confusing cross-cluster jumps!)
  const neighbors = TOKEN_POINTS.filter((w) => w.token !== selected.token)
    .map((w) => ({ ...w, similarity: Math.max(12, Math.round(100 - dist(selected, w) * 1.6)) }))
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, 3);

  const byToken = new Map(TOKEN_POINTS.map((p) => [p.token, p]));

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
                    במפה על המסך ראינו 2 ממדים (ימינה/שמאלה, למעלה/למטה), אבל ב-AI אמיתי לכל טוקן יש <strong>אלפי ממדים</strong>!
                    כל כיוון במפה מייצג רעיון — למשל כיוון של <strong>זכר ← נקבה</strong>, או <strong>יחיד ← רבים</strong>!
                  </p>
                  <div className="p-4 rounded-2xl bg-gradient-to-l from-violet-950/70 to-indigo-950/70 border border-violet-500/35 text-center space-y-2">
                    <div className="text-xs font-bold text-violet-300">בגלל שכל החיצים של זכר ← נקבה מקבילים, המחשב יודע לחשב:</div>
                    <div className="text-xl md:text-2xl font-black text-white">
                      👑 מלך <span className="text-rose-400">−</span> 👨 גבר <span className="text-emerald-400">+</span> 👩 אישה <span className="text-cyan-300">≈</span> 👸 מלכה
                    </div>
                  </div>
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

      {/* Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-base text-slate-300">
          כל טוקן (מילה שלמה או חלק ממילה כמו <code className="text-sky-300">־ים</code> / <code className="text-sky-300">־ות</code>) מקבל מקום על המפה. לחצו על כל טוקן!
        </p>

        <button
          onClick={() => {
            soundEngine.playPop();
            setShowGenderArrows((v) => !v);
          }}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-extrabold border transition cursor-pointer ${
            showGenderArrows
              ? 'bg-amber-500 text-slate-950 border-amber-300 shadow-lg'
              : 'bg-slate-800/90 hover:bg-slate-700 text-amber-300 border-amber-400/40'
          }`}
        >
          <ArrowLeftRight className="w-4 h-4" />
          <span>{showGenderArrows ? 'הסתר קשר זכר ↔ נקבה' : 'הראה קסם: קשר זכר ↔ נקבה! ✨'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Interactive 2D Token Map */}
        <div className="lg:col-span-2 glass-card-bright rounded-3xl p-4 border-emerald-500/30 relative">
          <svg viewBox="0 0 100 100" className="w-full h-[310px] md:h-[345px]">
            {/* 4 Clean Cluster Halos + Labels */}
            <circle cx="22" cy="30" r="15" fill="rgba(52,211,153,0.08)" />
            <text x="22" y="12" textAnchor="middle" fill="#34d399" fontSize="3.2" fontWeight="700">שכונת בעלי חיים</text>

            <circle cx="78" cy="29" r="15" fill="rgba(251,191,36,0.08)" />
            <text x="78" y="12" textAnchor="middle" fill="#fbbf24" fontSize="3.2" fontWeight="700">שכונת אוכל</text>

            <circle cx="22" cy="77" r="15" fill="rgba(192,132,252,0.08)" />
            <text x="22" y="59" textAnchor="middle" fill="#c084fc" fontSize="3.2" fontWeight="700">שכונת מלוכה</text>

            <circle cx="78" cy="77" r="15" fill="rgba(56,189,248,0.08)" />
            <text x="78" y="59" textAnchor="middle" fill="#38bdf8" fontSize="3.2" fontWeight="700">חלקי מילים (טוקנים)</text>

            {/* Parallel Male -> Female Vector Arrows when toggled! */}
            {showGenderArrows &&
              GENDER_PAIRS.map(([m, f]) => {
                const a = byToken.get(m);
                const b = byToken.get(f);
                if (!a || !b) return null;
                return (
                  <g key={`${m}-${f}`}>
                    <line
                      x1={a.x + 2.5}
                      y1={a.y + 0.3}
                      x2={b.x - 2.8}
                      y2={b.y - 0.3}
                      stroke="#fbbf24"
                      strokeWidth="1.1"
                    />
                    <circle cx={b.x - 2.6} cy={b.y - 0.3} r="1.1" fill="#fbbf24" />
                  </g>
                );
              })}

            {/* Lines from selected token to its 3 true neighbors */}
            {!showGenderArrows &&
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

            {/* Token Nodes */}
            {TOKEN_POINTS.map((wp) => {
              const isSel = wp.token === selected.token;
              const color = CLUSTER_COLORS[wp.cluster].dot;
              return (
                <g
                  key={wp.token}
                  onClick={() => {
                    soundEngine.playPop();
                    setSelected(wp);
                  }}
                  className="cursor-pointer"
                >
                  {isSel && <circle cx={wp.x} cy={wp.y} r="5.5" fill={color} opacity={0.25} />}
                  <circle
                    cx={wp.x}
                    cy={wp.y}
                    r={isSel ? 3.2 : 2.2}
                    fill={color}
                    stroke="#0f172a"
                    strokeWidth="0.6"
                  />
                  <text
                    x={wp.x}
                    y={wp.y - 3.8}
                    textAnchor="middle"
                    fill={isSel ? '#ffffff' : '#cbd5e1'}
                    fontSize={isSel ? '4.0' : '3.2'}
                    fontWeight={isSel ? '800' : '600'}
                  >
                    {wp.token}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Selected Token Inspector */}
        <div className="glass-card-bright rounded-3xl p-5 flex flex-col justify-between space-y-4 border-slate-700/80">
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

          <div className="p-3 rounded-xl bg-amber-950/35 border border-amber-500/30 text-xs text-amber-100 flex items-start gap-2">
            <Sparkles className="w-4 h-4 shrink-0 mt-0.5 text-amber-300" />
            <span>
              {showGenderArrows
                ? 'שימו לב שכל החיצים של זכר ← נקבה (כלב←כלבה, מלך←מלכה, ־ים←־ות) מצביעים בדיוק לאותו כיוון!'
                : 'לחצו על "הראה קסם: קשר זכר ↔ נקבה!" למעלה כדי לראות איך המחשב מבין יחסים בין רעיונות!'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
