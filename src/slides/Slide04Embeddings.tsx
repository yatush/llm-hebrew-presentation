import React, { useEffect, useState } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight, Play, RotateCcw, Sparkles } from 'lucide-react';
import { DeepDiveDrawer } from '../components/DeepDiveDrawer';
import { soundEngine } from '../audio/soundEngine';

/**
 * Slide 4 (Step 2 of 4) — Simplified, Spacious 4-Beat Full-Screen Story:
 *   Beat 0: Placing ONE idea in X/Y space ("חתול = (25, 20)") — every point in space IS numbers!
 *   Beat 1: Placing more ideas — nearby points form Idea Zones ("אזור החיות", "אזור האדם", "אזור המלוכה").
 *   Beat 2: Horizontal relationship (+50 on X: ילד -> ילדה glides onto חתול -> חתולה).
 *   Beat 3: Vertical relationship (+33 on Y: ילד -> מלך glides onto ילדה -> מלכה).
 */

const BEATS = [
  { id: 'place', pill: 'א. מניחים רעיון במרחב' },
  { id: 'zones', pill: 'ב. נוצרים אזורים' },
  { id: 'x-link', pill: 'ג. קשר אופקי (ימינה)' },
  { id: 'y-link', pill: 'ד. קשר אנכי (למעלה)' },
] as const;

interface IdeaPoint {
  word: string;
  mx: number; // Math X in [0..100]
  my: number; // Math Y in [0..100]
  color: string;
}

const POINTS: IdeaPoint[] = [
  // Animals zone (Y ~ 20)
  { word: 'כלב', mx: 14, my: 24, color: '#34d399' },
  { word: 'חתול', mx: 25, my: 20, color: '#34d399' },
  { word: 'חתולה', mx: 75, my: 20, color: '#34d399' },
  // People zone (Y = 55)
  { word: 'ילד', mx: 25, my: 55, color: '#fbbf24' },
  { word: 'ילדה', mx: 75, my: 55, color: '#fbbf24' },
  // Royalty zone (Y = 88)
  { word: 'מלך', mx: 25, my: 88, color: '#c084fc' },
  { word: 'מלכה', mx: 75, my: 88, color: '#c084fc' },
];

// Convert math [0..100] coordinates into wide SVG viewBox [0..210 x 0..102]
const AXIS_X0 = 38;
const AXIS_Y0 = 85;
const toSvgX = (mx: number) => AXIS_X0 + (mx / 100) * 144;
const toSvgY = (my: number) => AXIS_Y0 - (my / 100) * 73;

const PositionalEncodingVisual: React.FC = () => {
  const [pos, setPos] = useState(0);
  const words = ['החתולה', 'רדפה', 'אחרי', 'הכלב', 'והיא', 'חזרה'];

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-300">
        בניגוד לבני אדם שקוראים מילה אחרי מילה, <strong>המכונה קוראת את כל המילים במשפט בבת אחת!</strong> לכן מוסיפים לנקודה של כל מילה גם "מספר מיקום" (<strong>Positional Encoding</strong>), כדי להבדיל בין{' '}
        <span className="text-emerald-300">"החתולה רדפה אחרי הכלב"</span> לבין{' '}
        <span className="text-rose-300">"הכלב רדף אחרי החתולה"</span>.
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
          חתימת המיקום שמתווספת למילה "{words[pos]}" (מיקום {pos + 1}):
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
  const [beat, setBeat] = useState(0);
  const [arrowCarried, setArrowCarried] = useState(false);

  // Intercept Space / ArrowLeft / ArrowRight to step calmly through the 4 beats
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

  // Smooth automatic arrow glide on Beats 2 and 3
  useEffect(() => {
    setArrowCarried(false);
    if (beat !== 2 && beat !== 3) return;
    const t = window.setTimeout(() => {
      soundEngine.playPop();
      setArrowCarried(true);
    }, 950);
    return () => clearTimeout(t);
  }, [beat]);

  const replayArrow = () => {
    soundEngine.playPop();
    setArrowCarried(false);
    window.setTimeout(() => {
      soundEngine.playPop();
      setArrowCarried(true);
    }, 850);
  };

  const catX = toSvgX(25);
  const catY = toSvgY(20);
  const femX = toSvgX(75);
  const boyY = toSvgY(55);
  const kingY = toSvgY(88);

  return (
    <div className="w-full h-full min-h-[510px] flex flex-col justify-between rounded-[2rem] bg-gradient-to-b from-slate-900/85 via-slate-950/92 to-slate-950/96 border border-emerald-500/30 shadow-2xl px-6 md:px-10 py-3.5 space-y-2">
      {/* Clean Top Bar: Step Pills + Optional Deep Dive */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-xs font-extrabold ml-1">
            שלב 2 מתוך 4 • מרחב הרעיונות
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
                    : 'bg-slate-800/70 text-slate-400 hover:text-slate-200'
                }`}
              >
                {b.pill}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          {(beat === 2 || beat === 3) && (
            <button
              onClick={replayArrow}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs cursor-pointer transition"
            >
              <Play className="w-3 h-3 fill-current" />
              <span>הזז שוב</span>
            </button>
          )}
          {beat > 0 && (
            <button
              onClick={() => {
                soundEngine.playPop();
                setBeat(0);
              }}
              className="inline-flex items-center gap-1 text-xs font-bold text-slate-400 hover:text-white transition cursor-pointer ml-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>מהתחלה</span>
            </button>
          )}
          <DeepDiveDrawer
            title="איך משמעות נשמרת במספרים? (Embeddings ומיקום במשפט)"
            subtitle="במרחב שעל המסך יש 2 צירים (X ו-Y) — בבינה מלאכותית אמיתית יש אלפי צירים!"
            tabs={[
              {
                id: 'embeddings',
                label: 'מרחב של אלפי מספרים (Embeddings)',
                content: (
                  <div className="space-y-4">
                    <p className="text-sm text-slate-300">
                      על המסך כל מילה קיבלה <strong>2 מספרים בלבד: <code dir="ltr">(X, Y)</code></strong>. במודל שפה אמיתי כמו Gemini או ChatGPT כל מילה מקבלת רשימה של <strong>4,096 מספרים ומעלה</strong> — ציר למין, ציר לגיל, ציר לגודל, ציר לרגש, ציר לאוכל ועוד! לרשימת המספרים הזו קוראים <strong>Embedding</strong>.
                    </p>
                    <div className="p-3.5 rounded-xl bg-slate-950/90 border border-slate-700 font-mono text-center text-cyan-300 text-sm" dir="ltr">
                      חתול = [25, 20, -0.42, 0.91, ... 4,096 מספרים]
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
      </div>

      {/* Focused Short Headline for the Active Beat */}
      <div className="text-center">
        <h2 className="text-2xl md:text-3xl font-black text-white">
          {beat === 0 && 'איך מחשב שומר רעיון? הוא מניח אותו כנקודה במערכת צירים!'}
          {beat === 1 && 'רעיונות דומים יושבים קרוב במרחב — ויוצרים אזורים!'}
          {beat === 2 && 'הקשר במרחב: צעד של +50 ימינה הופך זכר לנקבה בכל אזור!'}
          {beat === 3 && 'וגם למעלה זה עובד: אותו צעד למעלה לוקח מאדם למלוכה!'}
        </h2>
      </div>

      {/* FULL-WIDTH, UNCLUTTERED X/Y COORDINATE STAGE (dir="ltr" keeps SVG coordinates & pairs unflipped!) */}
      <div
        dir="ltr"
        className="flex-1 flex items-center justify-center rounded-3xl bg-slate-950/90 border border-slate-800 px-4 py-2 relative overflow-hidden"
      >
        <svg viewBox="0 0 212 100" className="w-full h-[300px] md:h-[330px]">
          <defs>
            {/* userSpaceOnUse avoids 0-height clipping on horizontal/vertical lines! */}
            <filter id="mapGlow" filterUnits="userSpaceOnUse" x="0" y="0" width="212" height="100">
              <feGaussianBlur stdDeviation="1.4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Subtle Coordinate Grid */}
          {[25, 50, 75, 100].map((mx) => (
            <line
              key={`gx-${mx}`}
              x1={toSvgX(mx)}
              y1={10}
              x2={toSvgX(mx)}
              y2={AXIS_Y0}
              stroke="rgba(148,163,184,0.12)"
              strokeWidth="0.4"
              strokeDasharray="1.8 1.8"
            />
          ))}
          {[20, 55, 88].map((my) => (
            <line
              key={`gy-${my}`}
              x1={AXIS_X0}
              y1={toSvgY(my)}
              x2={188}
              y2={toSvgY(my)}
              stroke="rgba(148,163,184,0.12)"
              strokeWidth="0.4"
              strokeDasharray="1.8 1.8"
            />
          ))}

          {/* Main X & Y Axes */}
          <line x1={AXIS_X0} y1={AXIS_Y0} x2={190} y2={AXIS_Y0} stroke="#94a3b8" strokeWidth="0.8" />
          <line x1={AXIS_X0} y1={AXIS_Y0} x2={AXIS_X0} y2={8} stroke="#94a3b8" strokeWidth="0.8" />

          {/* X-Axis Ruler Ticks */}
          <text x={AXIS_X0} y={91.5} textAnchor="middle" fill="#64748b" fontSize="3.2" fontWeight="700">0</text>
          <text x={catX} y={92} textAnchor="middle" fill="#38bdf8" fontSize="3.5" fontWeight="800">X = 25 (זכר)</text>
          <text x={toSvgX(50)} y={91.5} textAnchor="middle" fill="#64748b" fontSize="3.2" fontWeight="700">50</text>
          <text x={femX} y={92} textAnchor="middle" fill="#f472b6" fontSize="3.5" fontWeight="800">X = 75 (נקבה)</text>
          <text x={toSvgX(100)} y={91.5} textAnchor="middle" fill="#64748b" fontSize="3.2" fontWeight="700">100</text>
          <text x={catX} y={98.2} textAnchor="middle" fill="#fbbf24" fontSize="3.6" fontWeight="900">
            זכר
          </text>
          <line x1={catX + 9} y1={97} x2={femX - 11} y2={97} stroke="#fbbf24" strokeWidth="0.9" />
          <polygon points={`${femX - 9},${97} ${femX - 12.5},${95.3} ${femX - 12.5},${98.7}`} fill="#fbbf24" />
          <text x={femX} y={98.2} textAnchor="middle" fill="#fbbf24" fontSize="3.6" fontWeight="900">
            נקבה
          </text>

          {/* Y-Axis Title + Ruler Ticks (cleanly to the LEFT of x=38!) */}
          <text x={7} y={48} textAnchor="middle" fill="#34d399" fontSize="3.5" fontWeight="800" transform="rotate(-90 7 48)">
            סוג הרעיון ↑
          </text>
          <text x={24} y={catY + 1.2} textAnchor="middle" fill="#34d399" fontSize="3.2" fontWeight="800">20 (חיה)</text>
          <text x={24} y={boyY + 1.2} textAnchor="middle" fill="#fbbf24" fontSize="3.2" fontWeight="800">55 (אדם)</text>
          <text x={24} y={kingY + 1.2} textAnchor="middle" fill="#c084fc" fontSize="3.2" fontWeight="800">88 (מלוכה)</text>

          {/* BEAT 0: Placing ONE Single Idea ("חתול = (25, 20)") with clear crosshairs! */}
          {beat === 0 && (
            <g>
              {/* Dashed Crosshair Guides to X=25 and Y=20 */}
              <line
                x1={catX}
                y1={AXIS_Y0}
                x2={catX}
                y2={catY}
                stroke="#38bdf8"
                strokeWidth="1.1"
                strokeDasharray="2.2 1.6"
              />
              <line
                x1={AXIS_X0}
                y1={catY}
                x2={catX}
                y2={catY}
                stroke="#34d399"
                strokeWidth="1.1"
                strokeDasharray="2.2 1.6"
              />

              {/* Glowing Single Point: חתול */}
              <circle cx={catX} cy={catY} r="7.5" fill="#34d399" opacity="0.25" />
              <circle cx={catX} cy={catY} r="3.8" fill="#34d399" stroke="#ffffff" strokeWidth="1" filter="url(#mapGlow)" />

              {/* Big Clear Coordinate Callout Box */}
              <rect
                x={catX - 23}
                y={catY - 21}
                width="46"
                height="15"
                rx="3.5"
                fill="#0f172a"
                stroke="#34d399"
                strokeWidth="0.85"
              />
              <text x={catX} y={catY - 14.2} textAnchor="middle" fill="#ffffff" fontSize="4.6" fontWeight="900">
                חתול
              </text>
              <text x={catX} y={catY - 8.4} textAnchor="middle" fill="#6ee7b7" fontSize="3.5" fontWeight="800">
                (25, 20)
              </text>

              {/* Gentle Riddle Ghost Point at (75, 20) */}
              <line
                x1={femX}
                y1={AXIS_Y0}
                x2={femX}
                y2={catY}
                stroke="#f472b6"
                strokeWidth="0.8"
                strokeDasharray="2 1.6"
                opacity="0.65"
              />
              <circle
                cx={femX}
                cy={catY}
                r="3.8"
                fill="rgba(244,114,182,0.16)"
                stroke="#f472b6"
                strokeWidth="0.95"
                strokeDasharray="1.5 1.2"
              />
              <text x={femX} y={catY - 6.5} textAnchor="middle" fill="#f9a8d4" fontSize="3.9" fontWeight="800">
                ? = (75, 20)
              </text>
            </g>
          )}

          {/* BEATS 1..3: Soft Idea-Zone Halos + Clean Points */}
          {beat >= 1 && (
            <>
              {/* 3 Horizontal Zone Halos */}
              <rect x="46" y={catY - 10} width="120" height="17" rx="8" fill="rgba(52,211,153,0.08)" stroke="rgba(52,211,153,0.32)" strokeWidth="0.45" strokeDasharray="2 1.5" />
              <text x="186" y={catY + 1} textAnchor="middle" fill="#34d399" fontSize="3.4" fontWeight="800">אזור החיות</text>

              <rect x="60" y={boyY - 9} width="106" height="16" rx="8" fill="rgba(251,191,36,0.08)" stroke="rgba(251,191,36,0.32)" strokeWidth="0.45" strokeDasharray="2 1.5" />
              <text x="186" y={boyY + 1} textAnchor="middle" fill="#fbbf24" fontSize="3.4" fontWeight="800">אזור האדם</text>

              <rect x="60" y={kingY - 9} width="106" height="16" rx="8" fill="rgba(192,132,252,0.08)" stroke="rgba(192,132,252,0.32)" strokeWidth="0.45" strokeDasharray="2 1.5" />
              <text x="186" y={kingY + 1} textAnchor="middle" fill="#c084fc" fontSize="3.4" fontWeight="800">אזור המלוכה</text>

              {/* Points */}
              {POINTS.map((pt) => {
                const sx = toSvgX(pt.mx);
                const sy = toSvgY(pt.my);
                const isTarget =
                  (beat === 2 && arrowCarried && pt.word === 'חתולה') ||
                  (beat === 3 && arrowCarried && pt.word === 'מלכה');
                return (
                  <g key={pt.word}>
                    {isTarget && <circle cx={sx} cy={sy} r="7.5" fill={pt.color} opacity="0.3" />}
                    <circle
                      cx={sx}
                      cy={sy}
                      r={isTarget ? 3.6 : 2.8}
                      fill={pt.color}
                      stroke="#0f172a"
                      strokeWidth="0.7"
                    />
                    <text
                      x={sx}
                      y={sy - 4.3}
                      textAnchor="middle"
                      fill="#ffffff"
                      fontSize={isTarget ? '4.5' : '3.8'}
                      fontWeight="900"
                    >
                      {pt.word}
                    </text>
                    {beat === 1 && (
                      <text
                        x={sx}
                        y={sy + 5.6}
                        textAnchor="middle"
                        fill="#94a3b8"
                        fontSize="2.7"
                        fontWeight="700"
                      >
                        ({pt.mx}, {pt.my})
                      </text>
                    )}
                  </g>
                );
              })}
            </>
          )}

          {/* BEAT 2: Horizontal Relationship (+50 on X: ילד -> ילדה carried down to חתול -> חתולה!) */}
          {beat === 2 && (
            <g style={{ pointerEvents: 'none' }}>
              {/* Ghost reference arrow on ילד -> ילדה */}
              <line
                x1={catX + 3.5}
                y1={boyY}
                x2={femX - 4}
                y2={boyY}
                stroke="#38bdf8"
                strokeWidth="1.0"
                strokeDasharray="2 1.5"
                opacity="0.6"
              />
              {/* Gliding Horizontal Arrow Piece */}
              <g
                style={{
                  transform: `translate(0px, ${arrowCarried ? catY - boyY : 0}px)`,
                  transition: 'transform 1.0s cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              >
                <line
                  x1={catX + 3.5}
                  y1={boyY}
                  x2={femX - 5}
                  y2={boyY}
                  stroke="#fbbf24"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  filter="url(#mapGlow)"
                />
                <polygon
                  points={`${femX - 3},${boyY} ${femX - 7.5},${boyY - 2.8} ${femX - 7.5},${boyY + 2.8}`}
                  fill="#fbbf24"
                />
                <rect
                  x={(catX + femX) / 2 - 18}
                  y={boyY + 2.8}
                  width="36"
                  height="6.2"
                  rx="2"
                  fill="#0f172a"
                  stroke="#fbbf24"
                  strokeWidth="0.65"
                />
                <text
                  x={(catX + femX) / 2}
                  y={boyY + 7}
                  textAnchor="middle"
                  fill="#fbbf24"
                  fontSize="3.1"
                  fontWeight="900"
                >
                  צעד ימינה (לנקבה)
                </text>
              </g>
            </g>
          )}

          {/* BEAT 3: Vertical Relationship (+33 on Y: ילד -> מלך carried right to ילדה -> מלכה!) */}
          {beat === 3 && (
            <g style={{ pointerEvents: 'none' }}>
              {/* Ghost reference arrow on ילד -> מלך (starts cleanly above the label "ילד") */}
              <line
                x1={catX}
                y1={boyY - 8}
                x2={catX}
                y2={kingY + 4}
                stroke="#38bdf8"
                strokeWidth="1.0"
                strokeDasharray="2 1.5"
                opacity="0.6"
              />
              {/* Gliding Vertical Arrow Piece */}
              <g
                style={{
                  transform: `translate(${arrowCarried ? femX - catX : 0}px, 0px)`,
                  transition: 'transform 1.0s cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              >
                <line
                  x1={catX}
                  y1={boyY - 8}
                  x2={catX}
                  y2={kingY + 5.5}
                  stroke="#34d399"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  filter="url(#mapGlow)"
                />
                <polygon
                  points={`${catX},${kingY + 3.2} ${catX - 2.8},${kingY + 7.5} ${catX + 2.8},${kingY + 7.5}`}
                  fill="#34d399"
                />
                <rect
                  x={catX - 38}
                  y={(boyY - 4 + kingY) / 2 - 3.1}
                  width="35"
                  height="6.2"
                  rx="2"
                  fill="#0f172a"
                  stroke="#34d399"
                  strokeWidth="0.65"
                />
                <text
                  x={catX - 20.5}
                  y={(boyY - 4 + kingY) / 2 + 1.1}
                  textAnchor="middle"
                  fill="#34d399"
                  fontSize="3.1"
                  fontWeight="900"
                >
                  צעד למעלה (למלוכה)
                </text>
              </g>
            </g>
          )}
        </svg>
      </div>

      {/* ONE Simple 1-Line Caption + Calm Step Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <button
          onClick={() => {
            if (beat > 0) {
              soundEngine.playPop();
              setBeat((b) => b - 1);
            }
          }}
          disabled={beat === 0}
          className="inline-flex items-center gap-1 px-3.5 py-2 rounded-2xl bg-slate-800/80 hover:bg-slate-700 disabled:opacity-25 text-slate-200 text-xs md:text-sm font-bold border border-slate-700 transition cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
          <span>שלב קודם</span>
        </button>

        <p className="text-sm md:text-lg font-bold text-slate-200 text-center flex-1">
          {beat === 0 && (
            <>
              כל נקודה במרחב היא המספרים שלה:{' '}
              <strong className="text-emerald-300">
                חתול = <span dir="ltr">(25, 20)</span>
              </strong>
              . מי לדעתכם נמצא ב-
              <strong className="text-pink-300" dir="ltr">
                (75, 20)
              </strong>
              ?
            </>
          )}
          {beat === 1 && (
            <>
              בדיוק —{' '}
              <strong className="text-pink-300">
                חתולה = <span dir="ltr">(75, 20)</span>
              </strong>
              ! כל מקום במרחב אומר רעיון, ונקודות קרובות יוצרות <strong className="text-emerald-300">אזור</strong>.
            </>
          )}
          {beat === 2 && (
            <>
              מעתיקים את החץ מ<strong className="text-amber-300">ילד לילדה (+50 ימינה)</strong> אל{' '}
              <strong className="text-emerald-300">
                חתול <span dir="ltr">(25, 20)</span>
              </strong>{' '}
              ← ומגיעים בול ל
              <strong className="text-emerald-300">
                חתולה <span dir="ltr">(75, 20)</span>
              </strong>
              !
            </>
          )}
          {beat === 3 && (
            <>
              מעתיקים את החץ מ<strong className="text-amber-300">ילד למלך (+33 למעלה)</strong> אל{' '}
              <strong className="text-pink-300">
                ילדה <span dir="ltr">(75, 55)</span>
              </strong>{' '}
              ← ומגיעים בול ל
              <strong className="text-violet-300">
                מלכה <span dir="ltr">(75, 88)</span>
              </strong>
              !
            </>
          )}
        </p>

        {beat < BEATS.length - 1 ? (
          <button
            onClick={() => {
              soundEngine.playPop();
              setBeat((b) => b + 1);
            }}
            className="inline-flex items-center gap-1.5 px-6 py-2 rounded-2xl bg-gradient-to-l from-emerald-400 to-cyan-400 hover:from-emerald-300 hover:to-cyan-300 text-slate-950 font-black text-sm md:text-base shadow-lg transition hover:scale-105 cursor-pointer"
          >
            <span>השלב הבא</span>
            <ChevronLeft className="w-4 h-4" />
          </button>
        ) : (
          <div className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 font-extrabold text-xs md:text-sm">
            <Sparkles className="w-4 h-4" />
            <span>המשך לשקף הבא</span>
            <ArrowLeft className="w-4 h-4" />
          </div>
        )}
      </div>
    </div>
  );
};
