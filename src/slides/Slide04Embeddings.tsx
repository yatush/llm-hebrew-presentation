import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight, Play, RotateCcw, Sparkles } from 'lucide-react';
import { DeepDiveDrawer } from '../components/DeepDiveDrawer';
import { soundEngine } from '../audio/soundEngine';

/**
 * Slide 4 (Step 2 of 4) — From "One Number (Simplification)" to "A Set of Numbers in 2D -> 3D Space":
 *   Beat 0: Reveal that "one number" was a simplification! Every idea is a SET of numbers:
 *           (25, 55) = אדם זכר ("ילד") placed as a point in XY space!
 *   Beat 1: Only 4 points in 2D (ילד, ילדה, חתול, חתולה) + horizontal arrow (ילד->ילדה = חתול->חתולה).
 *   Beat 2: Smooth 3D tilt! Adding a 3rd number to the set opens a 3rd Axis (מלוכה): ילד -> נסיך, ילדה -> נסיכה.
 *   Beat 3: Same 3D Royalty axis transforms animals too: חתול -> אריה, חתולה -> לביאה!
 *   Beat 4: 3D Spheres (Zones): פיל to the left of חתול, פילה to the left of חתולה (exact same offset!),
 *           and rising up on the Royalty axis: באבר (to the left of אריה) & סלסט (to the left of לביאה) with classic Babar & Celeste artwork!
 */

const BEATS = [
  { id: 'set2d', pill: 'א. סט של מספרים' },
  { id: 'four2d', pill: 'ב. 4 נקודות וקשר' },
  { id: 'axis3d', pill: 'ג. ציר שלישי: מלוכה' },
  { id: 'lions3d', pill: 'ד. חתול ← אריה' },
  { id: 'spheres3d', pill: 'ה. כדורים בתלת-ממד' },
] as const;

const PositionalEncodingVisual: React.FC = () => {
  const [pos, setPos] = useState(0);
  const words = ['החתולה', 'רדפה', 'אחרי', 'הכלב', 'והיא', 'חזרה'];

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-300">
        בניגוד לבני אדם שקוראים מילה אחרי מילה, <strong>המכונה קוראת את כל המילים במשפט בבת אחת!</strong> לכן מוסיפים לסט המספרים של כל מילה גם את המיקום שלה במשפט (<strong>Positional Encoding</strong>), כדי להבדיל בין{' '}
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
          סט המספרים של המיקום שמתווסף למילה "{words[pos]}" (מיקום {pos + 1}):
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

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

export const Slide04Embeddings: React.FC = () => {
  const [beat, setBeat] = useState(0);
  // Continuous 2D (0) -> 3D (1) camera projection parameter
  const [tilt, setTilt] = useState(0);
  const tiltRef = useRef(0);
  const [stepAnimDone, setStepAnimDone] = useState(false);

  // Smooth 60fps 2D <-> 3D camera transition when crossing between Beat <=1 (2D) and Beat >=2 (3D)
  useEffect(() => {
    const target = beat >= 2 ? 1 : 0;
    if (Math.abs(tiltRef.current - target) < 0.005) {
      tiltRef.current = target;
      setTilt(target);
      return;
    }
    const from = tiltRef.current;
    const t0 = performance.now();
    const duration = 900;
    let raf = 0;

    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / duration);
      const ease = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      const val = lerp(from, target, ease);
      tiltRef.current = val;
      setTilt(val);
      if (p < 1) {
        raf = requestAnimationFrame(tick);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [beat]);

  // Trigger secondary arrow glide on Beats 1, 2, 3
  useEffect(() => {
    setStepAnimDone(false);
    if (beat === 1 || beat === 2 || beat === 3) {
      const delay = beat === 2 ? 850 : 700;
      const timer = window.setTimeout(() => {
        soundEngine.playPop();
        setStepAnimDone(true);
      }, delay);
      return () => clearTimeout(timer);
    }
  }, [beat]);

  const replayBeatAnim = () => {
    soundEngine.playPop();
    setStepAnimDone(false);
    window.setTimeout(() => {
      soundEngine.playPop();
      setStepAnimDone(true);
    }, 650);
  };

  // Intercept Space / ArrowLeft / ArrowRight to step calmly through the 5 beats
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

  /**
   * Project normalized 3D coordinates (u, v, w) in [0..1]^3 onto SVG (220 x 104):
   *   u = ציר X: זכר (25 -> u=0) ---> נקבה (75 -> u=1)
   *   v = ציר Y: חיה (20 -> v=0) ---> אדם  (55 -> v=1)
   *   w = ציר Z: רגיל (0 -> w=0) ---> מלוכה (80 -> w=1)
   */
  const project = (u: number, v: number, w: number): { x: number; y: number } => {
    const ox = lerp(52, 58, tilt);
    const oy = lerp(80, 83, tilt);

    const ux = lerp(112, 86, tilt);
    const uy = 0;

    const vx = lerp(0, 38, tilt);
    const vy = lerp(-54, -25, tilt);

    const wx = 0;
    const wy = lerp(0, -40, tilt);

    const su = 0.22 + u * 0.68;
    const sv = 0.20 + v * 0.68;
    const sw = w * 0.88;

    return {
      x: ox + su * ux + sv * vx + sw * wx,
      y: oy + su * uy + sv * vy + sw * wy,
    };
  };

  const axisOrigin = { x: lerp(52, 58, tilt), y: lerp(80, 83, tilt) };
  const axisXEnd = {
    x: axisOrigin.x + lerp(124, 100, tilt),
    y: axisOrigin.y,
  };
  const axisYEnd = {
    x: axisOrigin.x + lerp(0, 44, tilt),
    y: axisOrigin.y + lerp(-64, -29, tilt),
  };
  const axisZEnd = {
    x: axisOrigin.x,
    y: axisOrigin.y + lerp(0, -59, tilt),
  };

  // 8 Cube Corners:
  //   X: 25 = זכר, 75 = נקבה
  //   Y: 20 = חיה, 55 = אדם (צעיר)
  //   Z: 0  = רגיל, 80 = מלוכה
  const pCat = project(0, 0, 0);        // חתול (25, 20)
  const pCatF = project(1, 0, 0);       // חתולה (75, 20)
  const pBoy = project(0, 1, 0);        // ילד — אדם זכר (25, 55)
  const pGirl = project(1, 1, 0);       // ילדה — אדם נקבה (75, 55)
  const pLion = project(0, 0, 1);       // אריה (25, 20, 80)
  const pLionF = project(1, 0, 1);      // לביאה (75, 20, 80)
  const pPrince = project(0, 1, 1);     // נסיך (25, 55, 80)
  const pPrincess = project(1, 1, 1);   // נסיכה (75, 55, 80)

  // Exact same offset vector Δ = (-0.22, -0.05, 0) from Cat -> Elephant across ALL 4 corners!
  // So פיל is to the LEFT of חתול, פילה is to the LEFT of חתולה, באבר is to the LEFT of אריה, and סלסט is to the LEFT of לביאה!
  const ELEPHANT_DU = -0.22;
  const ELEPHANT_DV = -0.05;
  const pElephant = project(0 + ELEPHANT_DU, 0 + ELEPHANT_DV, 0);     // פיל (משמאל לחתול)
  const pElephantF = project(1 + ELEPHANT_DU, 0 + ELEPHANT_DV, 0);    // פילה (משמאל לחתולה!)
  const pBabar = project(0 + ELEPHANT_DU, 0 + ELEPHANT_DV, 1);        // באבר — מלך הפילים (משמאל לאריה)
  const pCeleste = project(1 + ELEPHANT_DU, 0 + ELEPHANT_DV, 1);      // סלסט — מלכת הפילים (משמאל ללביאה!)

  return (
    <div className="w-full h-full min-h-[510px] flex flex-col justify-between rounded-[2rem] bg-gradient-to-b from-slate-900/85 via-slate-950/92 to-slate-950/96 border border-emerald-500/30 shadow-2xl px-6 md:px-10 py-3.5 space-y-2">
      {/* Top Bar: Step Pills + Optional Deep Dive */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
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
                className={`px-2.5 py-1 rounded-full text-xs font-extrabold transition-all cursor-pointer ${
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
          {(beat === 1 || beat === 3) && (
            <button
              onClick={replayBeatAnim}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs cursor-pointer transition"
            >
              <Play className="w-3 h-3 fill-current" />
              <span>הפעל שוב</span>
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
            title="מספר אחד ← סט של 2 מספרים ← 3 מספרים ← 4,096 מספרים! (Embeddings)"
            subtitle="איך סט של מספרים מייצג כל רעיון אפשרי בעולם?"
            tabs={[
              {
                id: 'embeddings',
                label: 'מהו וקטור משמעות (Embedding)?',
                content: (
                  <div className="space-y-4">
                    <p className="text-sm text-slate-300">
                      המספר הבודד משלב 1 (למשל <code className="text-violet-300">#312</code>) הוא רק "מספר תעודת זהות" — הוא לא אומר למחשב כלום על המשמעות! לכן בשלב 2 כל מילה הופכת ל<strong>סט של מספרים</strong> (שנקרא במתמטיקה <strong>וקטור / Embedding</strong>):
                    </p>
                    <div className="p-3.5 rounded-xl bg-slate-950/90 border border-slate-700 font-mono text-center text-cyan-300 text-sm" dir="ltr">
                      2D: [25, 55]  →  3D: [25, 55, 80]  →  Gemini/GPT: [0.25, 0.55, 0.80, -0.41, ... 4,096 מספרים!]
                    </div>
                    <p className="text-sm text-slate-300">
                      כל מספר בסט הוא ציר של תכונה אחרת — וכמו שראינו עם הכדורים בתלת-ממד, רעיונות דומים מקבלים סטים קרובים של מספרים ויושבים באותו אזור במרחב!
                    </p>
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

      {/* Focused Short Headline + Beat 0 "Simplification -> Set of Numbers" Visual Pill */}
      <div className="text-center space-y-1.5">
        <h2 className="text-xl md:text-3xl font-black text-white">
          {beat === 0 && 'גילוי חשוב: מילה היא לא מספר אחד — אלא סט של מספרים!'}
          {beat === 1 && '4 נקודות בדו-ממד: אותו צעד ימינה הופך ילד לילדה — וחתול לחתולה!'}
          {beat === 2 && 'מוסיפים מספר שלישי לסט — ציר הייחוס (רגיל ← מלוכה): ילד ← נסיך, וילדה ← נסיכה!'}
          {beat === 3 && 'אותו ציר מלוכה עובד גם על חיות: חתול ← אריה, וחתולה ← לביאה!'}
          {beat === 4 && 'כדורים בתלת-ממד: פיל ← באבר (ליד אריה), ופילה ← סלסט (ליד לביאה)!'}
        </h2>

        {beat === 0 && (
          <div className="inline-flex flex-wrap items-center justify-center gap-2.5 px-4 py-1 rounded-2xl bg-slate-900/95 border border-amber-400/40 text-xs md:text-sm font-bold">
            <span className="text-slate-400 line-through">ילד = 312 (מספר אחד היה רק פישוט!)</span>
            <span className="text-amber-300 font-black">←</span>
            <span className="text-emerald-300 font-black">
              באמת: ילד = סט של מספרים{' '}
              <span
                style={{ direction: 'ltr', unicodeBidi: 'bidi-override' }}
                className="inline-block font-mono text-white bg-emerald-500/25 px-2 py-0.5 rounded-lg border border-emerald-400/50"
              >
                (25, 55)
              </span>{' '}
              = זכר (25) + אדם (55)!
            </span>
          </div>
        )}
      </div>

      {/* FULL-SCREEN 2D -> 3D INTERACTIVE CANVAS */}
      <div
        dir="ltr"
        className="flex-1 flex items-center justify-center rounded-3xl bg-slate-950/90 border border-slate-800 px-3 py-1 relative overflow-hidden"
      >
        {/* Classic "המלך באבר" Reference Illustration Card on Beat 4 */}
        {beat === 4 && (
          <div
            dir="rtl"
            className="hidden md:flex flex-col items-center gap-1.5 p-2 rounded-2xl bg-slate-900/95 border border-amber-400/50 shadow-2xl absolute top-3 right-3 z-10 w-44 animate-slide-up"
          >
            <img
              src="./images/babar_celeste.jpg"
              alt="המלך באבר והמלכה סלסט"
              className="w-full h-28 object-cover object-top rounded-xl border border-amber-300/40"
            />
            <div className="text-[11px] leading-tight text-center font-bold text-amber-200">
              מתוך "המלך באבר":
              <br />
              <span className="text-white font-black">באבר</span> (מלך הפילים) ו<span className="text-pink-200 font-black">סלסט</span> (המלכה)
            </div>
          </div>
        )}
        <svg viewBox="0 0 220 107" className="w-full h-[280px] md:h-[310px]">
          <defs>
            <filter id="spaceGlow" filterUnits="userSpaceOnUse" x="0" y="0" width="220" height="107">
              <feGaussianBlur stdDeviation="1.3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            {/* 3D Translucent Glass Sphere Gradients for Beat 4 */}
            <radialGradient id="emeraldSphere" cx="35%" cy="30%" r="65%">
              <stop offset="0%" stopColor="#a7f3d0" stopOpacity="0.42" />
              <stop offset="55%" stopColor="#10b981" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#065f46" stopOpacity="0.06" />
            </radialGradient>
            <radialGradient id="purpleSphere" cx="35%" cy="30%" r="65%">
              <stop offset="0%" stopColor="#f5d0fe" stopOpacity="0.42" />
              <stop offset="55%" stopColor="#c084fc" stopOpacity="0.20" />
              <stop offset="100%" stopColor="#581c87" stopOpacity="0.07" />
            </radialGradient>
            <clipPath id="babarClip">
              <circle cx={pBabar.x - 8} cy={pBabar.y - 9} r="6.6" />
            </clipPath>
            <clipPath id="celesteClip">
              <circle cx={pCeleste.x - 8} cy={pCeleste.y - 9} r="6.6" />
            </clipPath>
          </defs>

          {/* Floor Grid Quadrilateral (tilts smoothly from 2D plane into 3D floor!) */}
          <polygon
            points={`${axisOrigin.x},${axisOrigin.y} ${axisXEnd.x},${axisXEnd.y} ${
              axisXEnd.x + (axisYEnd.x - axisOrigin.x)
            },${axisXEnd.y + (axisYEnd.y - axisOrigin.y)} ${axisYEnd.x},${axisYEnd.y}`}
            fill="rgba(30,41,59,0.32)"
            stroke="rgba(148,163,184,0.18)"
            strokeWidth="0.45"
          />

          {/* Subtle Floor Grid Lines */}
          {[0, 1].map((u) => {
            const a = project(u, -0.15, 0);
            const b = project(u, 1.15, 0);
            return (
              <line
                key={`gu-${u}`}
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke="rgba(148,163,184,0.14)"
                strokeWidth="0.4"
                strokeDasharray="1.6 1.6"
              />
            );
          })}
          {[0, 1].map((v) => {
            const a = project(-0.15, v, 0);
            const b = project(1.15, v, 0);
            return (
              <line
                key={`gv-${v}`}
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke="rgba(148,163,184,0.14)"
                strokeWidth="0.4"
                strokeDasharray="1.6 1.6"
              />
            );
          })}

          {/* Axis 1 (X): זכר (25) ---> נקבה (75) */}
          <line x1={axisOrigin.x} y1={axisOrigin.y} x2={axisXEnd.x} y2={axisXEnd.y} stroke="#fbbf24" strokeWidth="1.0" />
          <polygon
            points={`${axisXEnd.x + 2},${axisXEnd.y} ${axisXEnd.x - 2},${axisXEnd.y - 1.8} ${axisXEnd.x - 2},${axisXEnd.y + 1.8}`}
            fill="#fbbf24"
          />
          <text x={pCat.x} y={axisOrigin.y + 13} textAnchor="middle" fill="#fbbf24" fontSize="3.2" fontWeight="800">
            25 (זכר)
          </text>
          <text x={pCatF.x} y={axisOrigin.y + 13} textAnchor="middle" fill="#fbbf24" fontSize="3.2" fontWeight="800">
            75 (נקבה)
          </text>
          <text x={(pCat.x + pCatF.x) / 2} y={axisOrigin.y + 19} textAnchor="middle" fill="#fbbf24" fontSize="3.3" fontWeight="900">
            ציר 1: זכר / נקבה
          </text>

          {/* Axis 2 (Y): חיה (20) ---> אדם (55) — both labels on the SAME side & SAME green color! */}
          <line x1={axisOrigin.x} y1={axisOrigin.y} x2={axisYEnd.x} y2={axisYEnd.y} stroke="#34d399" strokeWidth="1.0" />
          {beat >= 2 && (
            <line
              x1={axisXEnd.x}
              y1={axisXEnd.y}
              x2={axisXEnd.x + (axisYEnd.x - axisOrigin.x)}
              y2={axisYEnd.y}
              stroke="#34d399"
              strokeWidth="0.9"
              opacity={0.75}
            />
          )}
          <text
            x={beat >= 2 ? axisXEnd.x + 17 : axisOrigin.x - 14}
            y={pCat.y + 1}
            textAnchor="middle"
            fill="#34d399"
            fontSize="3.2"
            fontWeight="800"
          >
            20 (חיה)
          </text>
          <text
            x={beat >= 2 ? axisXEnd.x + (axisYEnd.x - axisOrigin.x) + 14 : axisOrigin.x - 14}
            y={pBoy.y + 1}
            textAnchor="middle"
            fill="#34d399"
            fontSize="3.2"
            fontWeight="800"
          >
            55 (אדם)
          </text>
          <text
            x={beat >= 2 ? axisXEnd.x + (axisYEnd.x - axisOrigin.x) * 0.5 + 28 : axisOrigin.x - 14}
            y={(pCat.y + pBoy.y) / 2 + 1}
            textAnchor="middle"
            fill="#34d399"
            fontSize="3.1"
            fontWeight="900"
          >
            ציר 2: חיה / אדם
          </text>

          {/* Axis 3 (Z — ייחוס: 30 רגיל ---> 80 מלוכה): Rises up smoothly when tilt > 0.05! */}
          {tilt > 0.05 && (
            <g opacity={Math.min(1, tilt * 1.3)}>
              <line
                x1={axisOrigin.x}
                y1={axisOrigin.y}
                x2={axisZEnd.x}
                y2={axisZEnd.y}
                stroke="#c084fc"
                strokeWidth="1.3"
                filter="url(#spaceGlow)"
              />
              <polygon
                points={`${axisZEnd.x},${axisZEnd.y - 2.5} ${axisZEnd.x - 2.2},${axisZEnd.y + 2} ${axisZEnd.x + 2.2},${axisZEnd.y + 2}`}
                fill="#c084fc"
              />
              <text
                x={axisZEnd.x}
                y={axisZEnd.y - 4.5}
                textAnchor="middle"
                fill="#c084fc"
                fontSize="3.4"
                fontWeight="900"
              >
                ציר 3: ייחוס
              </text>
              <text
                x={axisZEnd.x - 13}
                y={pPrince.y + 1}
                textAnchor="middle"
                fill="#d8b4fe"
                fontSize="3.1"
                fontWeight="800"
              >
                80 (מלוכה)
              </text>
              <text
                x={axisOrigin.x - 13}
                y={axisOrigin.y - 1}
                textAnchor="middle"
                fill="#d8b4fe"
                fontSize="3.1"
                fontWeight="800"
              >
                30 (רגיל)
              </text>
            </g>
          )}

          {/* Subtle 3D Cube Wireframe Edges once in 3D */}
          {beat >= 2 && tilt > 0.3 && (
            <g opacity={tilt * 0.35} stroke="#94a3b8" strokeWidth="0.45" strokeDasharray="1.5 1.5">
              <line x1={pCat.x} y1={pCat.y} x2={pCatF.x} y2={pCatF.y} />
              <line x1={pBoy.x} y1={pBoy.y} x2={pGirl.x} y2={pGirl.y} />
              <line x1={pCat.x} y1={pCat.y} x2={pBoy.x} y2={pBoy.y} />
              <line x1={pCatF.x} y1={pCatF.y} x2={pGirl.x} y2={pGirl.y} />
              <line x1={pPrince.x} y1={pPrince.y} x2={pPrincess.x} y2={pPrincess.y} />
              {beat >= 3 && (
                <>
                  <line x1={pLion.x} y1={pLion.y} x2={pLionF.x} y2={pLionF.y} />
                  <line x1={pLion.x} y1={pLion.y} x2={pPrince.x} y2={pPrince.y} />
                  <line x1={pLionF.x} y1={pLionF.y} x2={pPrincess.x} y2={pPrincess.y} />
                </>
              )}
            </g>
          )}

          {/* BEAT 4: 3D Translucent Glowing Spheres ("כדורים של אזורי חיות בתלת-ממד") */}
          {beat === 4 && (
            <g>
              {/* Animal Male Sphere: חתול + פיל */}
              <circle
                cx={(pCat.x + pElephant.x) / 2}
                cy={(pCat.y + pElephant.y) / 2 - 1}
                r="13.5"
                fill="url(#emeraldSphere)"
                stroke="#34d399"
                strokeWidth="0.65"
                strokeDasharray="2 1.2"
              />
              {/* Animal Female Sphere: חתולה + פילה */}
              <circle
                cx={(pCatF.x + pElephantF.x) / 2}
                cy={(pCatF.y + pElephantF.y) / 2 - 1}
                r="13.5"
                fill="url(#emeraldSphere)"
                stroke="#34d399"
                strokeWidth="0.65"
                strokeDasharray="2 1.2"
              />
              {/* Royal Animal Male Sphere: אריה + באבר */}
              <circle
                cx={(pLion.x + pBabar.x) / 2}
                cy={(pLion.y + pBabar.y) / 2 - 1}
                r="14.5"
                fill="url(#purpleSphere)"
                stroke="#c084fc"
                strokeWidth="0.7"
                strokeDasharray="2 1.2"
              />
              {/* Royal Animal Female Sphere: לביאה + סלסט */}
              <circle
                cx={(pLionF.x + pCeleste.x) / 2}
                cy={(pLionF.y + pCeleste.y) / 2 - 1}
                r="14.5"
                fill="url(#purpleSphere)"
                stroke="#c084fc"
                strokeWidth="0.7"
                strokeDasharray="2 1.2"
              />

              {/* Royalty Links for Elephants (פיל -> באבר, פילה -> סלסט) */}
              <line
                x1={pElephant.x}
                y1={pElephant.y - 3}
                x2={pBabar.x}
                y2={pBabar.y + 3}
                stroke="#fbbf24"
                strokeWidth="1.0"
                strokeDasharray="1.8 1.3"
                opacity="0.85"
              />
              <line
                x1={pElephantF.x}
                y1={pElephantF.y - 3}
                x2={pCeleste.x}
                y2={pCeleste.y + 3}
                stroke="#fbbf24"
                strokeWidth="1.0"
                strokeDasharray="1.8 1.3"
                opacity="0.85"
              />
            </g>
          )}

          {/* BEAT 0: Placing "(25, 55) = אדם זכר (ילד)" and "(25, 20) = חתול" as SETS of numbers in XY! */}
          {beat === 0 && (
            <g>
              {/* Primary Highlight: (25, 55) = ילד (אדם זכר!) */}
              <line
                x1={pBoy.x}
                y1={axisOrigin.y}
                x2={pBoy.x}
                y2={pBoy.y}
                stroke="#38bdf8"
                strokeWidth="1.1"
                strokeDasharray="2.2 1.5"
              />
              <line
                x1={axisOrigin.x}
                y1={pBoy.y}
                x2={pBoy.x}
                y2={pBoy.y}
                stroke="#fbbf24"
                strokeWidth="1.1"
                strokeDasharray="2.2 1.5"
              />

              <circle cx={pBoy.x} cy={pBoy.y} r="7.5" fill="#fbbf24" opacity="0.25" />
              <circle cx={pBoy.x} cy={pBoy.y} r="3.8" fill="#fbbf24" stroke="#ffffff" strokeWidth="1" />

              <rect
                x={pBoy.x + 6}
                y={pBoy.y - 8}
                width="54"
                height="15.5"
                rx="3.5"
                fill="#0f172a"
                stroke="#fbbf24"
                strokeWidth="0.85"
              />
              <text x={pBoy.x + 33} y={pBoy.y - 1.5} textAnchor="middle" fill="#ffffff" fontSize="4.2" fontWeight="900">
                ילד (אדם זכר)
              </text>
              <text x={pBoy.x + 33} y={pBoy.y + 4.3} textAnchor="middle" fill="#fde68a" fontSize="3.4" fontWeight="800">
                (25, 55)
              </text>

              {/* Second comparison point: (25, 20) = חתול (חיה זכר) */}
              <line
                x1={axisOrigin.x}
                y1={pCat.y}
                x2={pCat.x}
                y2={pCat.y}
                stroke="#34d399"
                strokeWidth="0.9"
                strokeDasharray="2 1.5"
              />
              <circle cx={pCat.x} cy={pCat.y} r="3.2" fill="#34d399" stroke="#ffffff" strokeWidth="0.8" />
              <rect
                x={pCat.x + 6}
                y={pCat.y - 7.5}
                width="46"
                height="14"
                rx="3.5"
                fill="#0f172a"
                stroke="#34d399"
                strokeWidth="0.75"
              />
              <text x={pCat.x + 29} y={pCat.y - 1.5} textAnchor="middle" fill="#ffffff" fontSize="3.9" fontWeight="900">
                חתול (חיה זכר)
              </text>
              <text x={pCat.x + 29} y={pCat.y + 3.8} textAnchor="middle" fill="#6ee7b7" fontSize="3.2" fontWeight="800">
                (25, 20)
              </text>
            </g>
          )}

          {/* BEATS 1..4: The 4 Base Points (חתול, חתולה, ילד, ילדה — NO royalty on Beat 1!) */}
          {beat >= 1 &&
            [
              { pt: pCat, label: 'חתול', coords: '(25, 20)', color: '#34d399', dx: beat === 4 ? 2.5 : 0 },
              { pt: pCatF, label: 'חתולה', coords: '(75, 20)', color: '#34d399', dx: beat === 4 ? 3 : 0 },
              { pt: pBoy, label: 'ילד', coords: '(25, 55)', color: '#fbbf24', dx: 0 },
              { pt: pGirl, label: 'ילדה', coords: '(75, 55)', color: '#fbbf24', dx: 0 },
            ].map((item) => (
              <g key={item.label}>
                <circle
                  cx={item.pt.x}
                  cy={item.pt.y}
                  r={2.9}
                  fill={item.color}
                  stroke="#0f172a"
                  strokeWidth="0.7"
                />
                <text
                  x={item.pt.x + item.dx}
                  y={item.pt.y - 4.2}
                  textAnchor="middle"
                  fill="#ffffff"
                  fontSize="3.8"
                  fontWeight="900"
                >
                  {item.label}
                </text>
                {beat === 1 && (
                  <text
                    x={item.pt.x}
                    y={item.pt.y + 5.6}
                    textAnchor="middle"
                    fill="#94a3b8"
                    fontSize="2.7"
                    fontWeight="700"
                  >
                    {item.coords}
                  </text>
                )}
              </g>
            ))}

          {/* BEAT 1: 2D Horizontal Arrow Gliding from (ילד -> ילדה) down onto (חתול -> חתולה) */}
          {beat === 1 && (
            <g style={{ pointerEvents: 'none' }}>
              <line
                x1={pBoy.x + 3.5}
                y1={pBoy.y}
                x2={pGirl.x - 4}
                y2={pGirl.y}
                stroke="#38bdf8"
                strokeWidth="0.9"
                strokeDasharray="2 1.5"
                opacity="0.6"
              />
              <g
                style={{
                  transform: `translate(0px, ${stepAnimDone ? pCat.y - pBoy.y : 0}px)`,
                  transition: 'transform 0.95s cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              >
                <line
                  x1={pBoy.x + 3.5}
                  y1={pBoy.y}
                  x2={pGirl.x - 5}
                  y2={pGirl.y}
                  stroke="#fbbf24"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  filter="url(#spaceGlow)"
                />
                <polygon
                  points={`${pGirl.x - 3},${pGirl.y} ${pGirl.x - 7.2},${pGirl.y - 2.6} ${pGirl.x - 7.2},${pGirl.y + 2.6}`}
                  fill="#fbbf24"
                />
                <rect
                  x={(pBoy.x + pGirl.x) / 2 - 19}
                  y={pBoy.y - 9.5}
                  width="38"
                  height="5.8"
                  rx="2"
                  fill="#0f172a"
                  stroke="#fbbf24"
                  strokeWidth="0.6"
                />
                <text
                  x={(pBoy.x + pGirl.x) / 2}
                  y={pBoy.y - 5.5}
                  textAnchor="middle"
                  fill="#fbbf24"
                  fontSize="3.0"
                  fontWeight="900"
                >
                  צעד ימינה (לנקבה)
                </text>
              </g>
            </g>
          )}

          {/* BEATS 2..4: Royalty Axis Arrows & Nodes for People (ילד -> נסיך, ילדה -> נסיכה) */}
          {beat >= 2 && tilt > 0.25 && (
            <g opacity={Math.min(1, (tilt - 0.2) * 1.4)}>
              <line
                x1={pBoy.x}
                y1={pBoy.y - 7}
                x2={pPrince.x}
                y2={pPrince.y + 4.5}
                stroke="#c084fc"
                strokeWidth={beat === 2 ? '2.2' : '1.2'}
                strokeDasharray={beat === 2 ? undefined : '2 1.4'}
                filter={beat === 2 ? 'url(#spaceGlow)' : undefined}
              />
              <polygon
                points={`${pPrince.x},${pPrince.y + 2.8} ${pPrince.x - 2.3},${pPrince.y + 6.5} ${pPrince.x + 2.3},${pPrince.y + 6.5}`}
                fill="#c084fc"
              />

              <line
                x1={pGirl.x}
                y1={pGirl.y - 7}
                x2={pPrincess.x}
                y2={pPrincess.y + 4.5}
                stroke="#c084fc"
                strokeWidth={beat === 2 ? '2.2' : '1.2'}
                strokeDasharray={beat === 2 ? undefined : '2 1.4'}
                filter={beat === 2 ? 'url(#spaceGlow)' : undefined}
              />
              <polygon
                points={`${pPrincess.x},${pPrincess.y + 2.8} ${pPrincess.x - 2.3},${pPrincess.y + 6.5} ${pPrincess.x + 2.3},${pPrincess.y + 6.5}`}
                fill="#c084fc"
              />

              {[
                { pt: pPrince, label: 'נסיך', coords: '(25, 55, 80)' },
                { pt: pPrincess, label: 'נסיכה', coords: '(75, 55, 80)' },
              ].map((r) => (
                <g key={r.label}>
                  {beat === 2 && <circle cx={r.pt.x} cy={r.pt.y} r="6.5" fill="#c084fc" opacity="0.28" />}
                  <circle cx={r.pt.x} cy={r.pt.y} r="3.1" fill="#c084fc" stroke="#ffffff" strokeWidth="0.7" />
                  <text x={r.pt.x} y={r.pt.y - 4.4} textAnchor="middle" fill="#f3e8ff" fontSize="4.0" fontWeight="900">
                    {r.label}
                  </text>
                  {beat === 2 && (
                    <text x={r.pt.x} y={r.pt.y - 9.2} textAnchor="middle" fill="#d8b4fe" fontSize="2.6" fontWeight="700">
                      {r.coords}
                    </text>
                  )}
                </g>
              ))}
            </g>
          )}

          {/* BEATS 3..4: Same 3D Royalty Axis Arrows Transform Animals! (חתול -> אריה, חתולה -> לביאה) */}
          {beat >= 3 && (
            <g>
              <g
                style={{
                  transform:
                    beat === 3 && !stepAnimDone
                      ? `translate(${pBoy.x - pCat.x}px, ${pBoy.y - pCat.y}px)`
                      : 'translate(0px, 0px)',
                  transition: 'transform 0.95s cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              >
                <line
                  x1={pCat.x}
                  y1={pCat.y - 7}
                  x2={pLion.x}
                  y2={pLion.y + 4.8}
                  stroke="#e879f9"
                  strokeWidth={beat === 3 ? '2.4' : '1.3'}
                  strokeDasharray={beat === 3 ? undefined : '2 1.4'}
                  filter={beat === 3 ? 'url(#spaceGlow)' : undefined}
                />
                <polygon
                  points={`${pLion.x},${pLion.y + 3} ${pLion.x - 2.4},${pLion.y + 6.8} ${pLion.x + 2.4},${pLion.y + 6.8}`}
                  fill="#e879f9"
                />

                <line
                  x1={pCatF.x}
                  y1={pCatF.y - 7}
                  x2={pLionF.x}
                  y2={pLionF.y + 4.8}
                  stroke="#e879f9"
                  strokeWidth={beat === 3 ? '2.4' : '1.3'}
                  strokeDasharray={beat === 3 ? undefined : '2 1.4'}
                  filter={beat === 3 ? 'url(#spaceGlow)' : undefined}
                />
                <polygon
                  points={`${pLionF.x},${pLionF.y + 3} ${pLionF.x - 2.4},${pLionF.y + 6.8} ${pLionF.x + 2.4},${pLionF.y + 6.8}`}
                  fill="#e879f9"
                />
              </g>

              {(beat > 3 || stepAnimDone) &&
                [
                  { pt: pLion, label: 'אריה', dx: beat === 4 ? 2.5 : 0 },
                  { pt: pLionF, label: 'לביאה', dx: beat === 4 ? 3 : 0 },
                ].map((item) => (
                  <g key={item.label}>
                    {beat === 3 && <circle cx={item.pt.x} cy={item.pt.y} r="7" fill="#e879f9" opacity="0.3" />}
                    <circle cx={item.pt.x} cy={item.pt.y} r="3.2" fill="#e879f9" stroke="#ffffff" strokeWidth="0.7" />
                    <text
                      x={item.pt.x + item.dx}
                      y={item.pt.y - 4.4}
                      textAnchor="middle"
                      fill="#fdf4ff"
                      fontSize="4.1"
                      fontWeight="900"
                    >
                      {item.label}
                    </text>
                  </g>
                ))}
            </g>
          )}

          {/* BEAT 4: פיל, פילה, באבר & סלסט — ALL consistently to the LEFT of their Cat counterparts! */}
          {beat === 4 && (
            <g>
              {/* Parallel offset lines showing חתול->פיל, חתולה->פילה, אריה->באבר, לביאה->סלסט are identical transitions! */}
              <line x1={pCat.x - 2.5} y1={pCat.y + 0.5} x2={pElephant.x + 2.8} y2={pElephant.y - 0.3} stroke="#38bdf8" strokeWidth="0.9" />
              <line x1={pCatF.x - 2.5} y1={pCatF.y + 0.5} x2={pElephantF.x + 2.8} y2={pElephantF.y - 0.3} stroke="#38bdf8" strokeWidth="0.9" />
              <line x1={pLion.x - 2.5} y1={pLion.y + 0.5} x2={pBabar.x + 2.8} y2={pBabar.y - 0.3} stroke="#fbbf24" strokeWidth="0.9" />
              <line x1={pLionF.x - 2.5} y1={pLionF.y + 0.5} x2={pCeleste.x + 2.8} y2={pCeleste.y - 0.3} stroke="#fbbf24" strokeWidth="0.9" />

              {/* Circular King Babar & Queen Celeste Portraits floating right next to their 3D points! */}
              <image
                href="./images/babar.jpg"
                x={pBabar.x - 14.6}
                y={pBabar.y - 15.6}
                width="13.2"
                height="13.2"
                clipPath="url(#babarClip)"
                preserveAspectRatio="xMidYMid slice"
              />
              <circle cx={pBabar.x - 8} cy={pBabar.y - 9} r="6.6" fill="none" stroke="#fbbf24" strokeWidth="0.7" />

              <image
                href="./images/celeste.jpg"
                x={pCeleste.x - 14.6}
                y={pCeleste.y - 15.6}
                width="13.2"
                height="13.2"
                clipPath="url(#celesteClip)"
                preserveAspectRatio="xMidYMid slice"
              />
              <circle cx={pCeleste.x - 8} cy={pCeleste.y - 9} r="6.6" fill="none" stroke="#f472b6" strokeWidth="0.7" />

              {[
                { pt: pElephant, label: 'פיל', color: '#38bdf8', lx: pElephant.x - 2, ly: pElephant.y - 3.8 },
                { pt: pElephantF, label: 'פילה', color: '#38bdf8', lx: pElephantF.x - 2.5, ly: pElephantF.y - 3.8 },
                { pt: pBabar, label: 'באבר', color: '#fbbf24', lx: pBabar.x, ly: pBabar.y + 5.8 },
                { pt: pCeleste, label: 'סלסט', color: '#f472b6', lx: pCeleste.x, ly: pCeleste.y + 5.8 },
              ].map((d) => (
                <g key={d.label}>
                  <circle cx={d.pt.x} cy={d.pt.y} r="5.2" fill={d.color} opacity="0.24" />
                  <circle cx={d.pt.x} cy={d.pt.y} r="2.7" fill={d.color} stroke="#ffffff" strokeWidth="0.65" />
                  <text x={d.lx} y={d.ly} textAnchor="middle" fill="#ffffff" fontSize="3.2" fontWeight="900">
                    {d.label}
                  </text>
                </g>
              ))}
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

        <p className="text-sm md:text-base font-bold text-slate-200 text-center flex-1">
          {beat === 0 && (
            <>
              קודם אמרנו מספר אחד לשם הפישוט — באמת כל מילה היא <strong className="text-amber-300">סט של מספרים</strong> שקובע את המקום שלה במרחב!
            </>
          )}
          {beat === 1 && (
            <>
              רק 4 נקודות בדו-ממד: <strong className="text-amber-300">ילד, ילדה</strong> ו-<strong className="text-emerald-300">חתול, חתולה</strong> — ואותו צעד ימינה מעביר מזכר לנקבה!
            </>
          )}
          {beat === 2 && (
            <>
              מוסיפים מספר שלישי לסט (<strong className="text-violet-300">ציר הייחוס</strong>): <strong className="text-amber-300">ילד <span dir="ltr">(25, 55, 30)</span> ← נסיך <span dir="ltr">(25, 55, 80)</span></strong>, ו<strong className="text-amber-300">ילדה ← נסיכה</strong>!
            </>
          )}
          {beat === 3 && (
            <>
              מעתיקים את <strong className="text-violet-300">אותו צעד מלוכה</strong> אל החיות: <strong className="text-emerald-300">חתול ← אריה</strong>, ו<strong className="text-emerald-300">חתולה ← לביאה</strong>!
            </>
          )}
          {beat === 4 && (
            <>
              <strong className="text-cyan-300">פיל</strong> משמאל לחתול ו<strong className="text-cyan-300">פילה</strong> משמאל לחתולה — ובציר המלוכה הם עולים ל<strong className="text-amber-300">מלך באבר</strong> (ליד אריה) ול<strong className="text-pink-300">מלכה סלסט</strong> (ליד לביאה)!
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
          <button
            onClick={() => window.dispatchEvent(new CustomEvent('llm-next-slide'))}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-2xl bg-gradient-to-l from-emerald-400 to-cyan-400 hover:from-emerald-300 hover:to-cyan-300 text-slate-950 font-black text-xs md:text-sm shadow-lg transition hover:scale-105 cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>המשך לשקף הבא</span>
            <ArrowLeft className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};
