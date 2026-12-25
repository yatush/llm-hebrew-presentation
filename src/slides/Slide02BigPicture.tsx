import React, { useEffect, useState } from 'react';
import { ArrowDown, ArrowLeft, Play, Pause, Sparkles, Target, Wrench, GraduationCap } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';

type StageIdx = 0 | 1 | 2 | 3;

const MACHINE_STAGES: Array<{
  idx: StageIdx;
  step: string;
  icon: string;
  title: string;
  sub: string;
  caption: string;
}> = [
  {
    idx: 0,
    step: 'חלק א׳',
    icon: '🔢',
    title: 'תרגום למספרים',
    sub: 'איך מחשב קורא?',
    caption: 'המשפט "הלכתי לים ואכלתי" נחתך לחתיכות (טוקנים), וכל חתיכה מקבלת מספר סידורי!',
  },
  {
    idx: 1,
    step: 'חלק ב׳',
    icon: '🗺️',
    title: 'קשרים בין רעיונות',
    sub: 'מפה דו-ממדית',
    caption: 'כל מספר הופך לנקודה על מפה — "לים" מתקרב לשמש וחוף, ו"אכלתי" מתקרב לגלידה ואבטיח!',
  },
  {
    idx: 2,
    step: 'חלק ג׳',
    icon: '🔦',
    title: 'להבין את ההקשר',
    sub: 'המילים מדברות ביניהן',
    caption: 'קרני אור מחברות בין "לים" ל"אכלתי" — ככה המחשב מבין שמדובר באוכל קר של חוף ים!',
  },
  {
    idx: 3,
    step: 'חלק ד׳',
    icon: '⚡',
    title: 'קבלת החלטה',
    sub: 'שילוב כל הרמזים',
    caption: 'האותות זורמים ברשת הנוירונים והמכונה מחליטה: המילה הבאה הכי הגיונית היא "גלידה" (62%)!',
  },
];

export const Slide02BigPicture: React.FC = () => {
  const [activeStage, setActiveStage] = useState<StageIdx>(0);
  const [isPlaying, setIsPlaying] = useState(true);

  // Smooth auto-cycling animation through stages א -> ב -> ג -> ד!
  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setActiveStage((prev) => ((prev + 1) % 4) as StageIdx);
    }, 3200);
    return () => clearInterval(timer);
  }, [isPlaying]);

  const selectStage = (idx: StageIdx) => {
    soundEngine.playPop();
    setActiveStage(idx);
    setIsPlaying(false);
  };

  const currentStage = MACHINE_STAGES[activeStage];

  return (
    <div className="space-y-3.5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-cyan-300">
            מבט-על לפני שפותחים את מכסה המנוע
          </span>
          <h2 className="text-3xl md:text-4xl font-black text-white mt-0.5">
            התמונה הגדולה: מה קורה בתוך הבינה המלאכותית? 🗺️
          </h2>
        </div>

        <button
          onClick={() => {
            soundEngine.playPop();
            setIsPlaying((p) => !p);
          }}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-black border transition cursor-pointer ${
            isPlaying
              ? 'bg-amber-500/20 border-amber-400/50 text-amber-200 hover:bg-amber-500/30'
              : 'bg-gradient-to-l from-violet-600 to-cyan-600 border-cyan-300 text-white shadow-lg'
          }`}
        >
          {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
          <span>{isPlaying ? 'השהה אנימציה' : 'הפעל אנימציה חיה ▶'}</span>
        </button>
      </div>

      {/* 3-Tier Visual Hierarchy */}
      <div className="glass-card-bright rounded-3xl p-4 space-y-3 border-indigo-500/35 shadow-2xl">
        {/* TIER 1: THE GOAL */}
        <div className="p-3 rounded-2xl bg-gradient-to-l from-amber-500/15 via-slate-900/90 to-cyan-500/15 border border-amber-400/35 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500/25 border border-amber-400/50 flex items-center justify-center text-amber-300 shrink-0">
              <Target className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[11px] font-extrabold text-amber-300">1. המטרה (מבחוץ)</div>
              <div className="text-sm md:text-base font-black text-white">למצוא את המילה הבאה הכי הגיונית!</div>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs md:text-sm font-bold bg-slate-950/85 px-3.5 py-1.5 rounded-xl border border-slate-700">
            <span className="text-slate-200">"הלכתי לים ואכלתי..."</span>
            <ArrowLeft className="w-4 h-4 text-amber-400" />
            <span className="px-2 py-0.5 rounded-lg bg-violet-500/30 border border-violet-400/50 text-violet-200 font-mono">
              ⚙️ המכונה
            </span>
            <ArrowLeft className="w-4 h-4 text-emerald-400" />
            <span
              className={`font-black transition-all duration-500 ${
                activeStage === 3 ? 'text-emerald-300 scale-110' : 'text-slate-400'
              }`}
            >
              {activeStage === 3 ? '🍦 "גלידה!"' : '???'}
            </span>
          </div>
        </div>

        {/* Connector 1 -> 2 */}
        <div className="flex items-center justify-center gap-1.5 text-[11px] font-bold text-cyan-300">
          <ArrowDown className="w-3.5 h-3.5 animate-bounce" />
          <span>2. פותחים את מכסה המנוע! צפו איך המשפט עובר את 4 השלבים (א׳–ד׳):</span>
        </div>

        {/* TIER 2: INSIDE THE MACHINE — 4 clickable stage tabs + LIVE VISUAL ANIMATION THEATER */}
        <div className="p-3.5 rounded-2xl bg-slate-950/85 border border-violet-500/40 space-y-3">
          {/* 4 Stage Tabs */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
            {MACHINE_STAGES.map((st, idx) => {
              const isAct = st.idx === activeStage;
              return (
                <div key={st.step} className="flex items-center gap-1">
                  <button
                    onClick={() => selectStage(st.idx)}
                    className={`flex-1 px-3 py-2 rounded-xl border text-right transition-all cursor-pointer flex items-center justify-between gap-2 ${
                      isAct
                        ? 'bg-gradient-to-l from-violet-600/45 to-cyan-600/35 border-cyan-300 ring-2 ring-cyan-300/50 scale-[1.02]'
                        : 'bg-slate-900/90 border-slate-800 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <div>
                      <div className="text-[10px] font-bold text-cyan-300">{st.step}</div>
                      <div className="font-extrabold text-xs md:text-sm text-white leading-tight">{st.title}</div>
                    </div>
                    <span className={`text-xl ${isAct ? 'animate-bounce' : ''}`}>{st.icon}</span>
                  </button>
                  {idx < 3 && <ArrowLeft className="hidden lg:block w-3.5 h-3.5 text-slate-600 shrink-0" />}
                </div>
              );
            })}
          </div>

          {/* LIVE VISUAL ANIMATION THEATER */}
          <div className="relative rounded-2xl bg-gradient-to-b from-slate-900/95 to-slate-950 border border-slate-800 p-4 min-h-[175px] flex flex-col items-center justify-center overflow-hidden">
            {/* STAGE 0 (א׳): Sentence chopped into colorful Token Pills + Numbers! */}
            {activeStage === 0 && (
              <div key="st0" className="w-full space-y-4 animate-slide-up text-center">
                <div className="text-xs font-bold text-violet-300">
                  ✂️ המחשב חותך את המשפט לחתיכות והופך כל חתיכה למספר:
                </div>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  {[
                    { word: 'הלכתי', id: '#412', cls: 'bg-violet-500/25 border-violet-400 text-violet-100' },
                    { word: 'לים', id: '#89', cls: 'bg-cyan-500/25 border-cyan-400 text-cyan-100' },
                    { word: 'ו־', id: '#12', cls: 'bg-amber-500/25 border-amber-400 text-amber-100' },
                    { word: 'אכלתי', id: '#705', cls: 'bg-emerald-500/25 border-emerald-400 text-emerald-100' },
                  ].map((tok, i) => (
                    <div
                      key={tok.word}
                      className={`px-4 py-2.5 rounded-2xl border-2 flex flex-col items-center gap-1 shadow-lg animate-slide-up ${tok.cls}`}
                      style={{ animationDelay: `${i * 120}ms` }}
                    >
                      <span className="text-lg md:text-xl font-black">{tok.word}</span>
                      <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-md bg-slate-950/70">
                        {tok.id}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* STAGE 1 (ב׳): Tokens land on a glowing 2D Idea Map! */}
            {activeStage === 1 && (
              <div key="st1" className="w-full animate-slide-up">
                <svg viewBox="0 0 600 155" className="w-full h-36">
                  {/* Subtle grid */}
                  <line x1="20" y1="142" x2="580" y2="142" stroke="rgba(148,163,184,0.3)" strokeWidth="1" />
                  <line x1="300" y1="12" x2="300" y2="142" stroke="rgba(148,163,184,0.2)" strokeDasharray="4 4" />

                  {/* Beach / Summer Neighborhood (Right) */}
                  <circle cx="455" cy="76" r="60" fill="rgba(34,211,238,0.09)" stroke="rgba(34,211,238,0.3)" strokeDasharray="4 3" />
                  <text x="455" y="26" textAnchor="middle" fill="#22d3ee" fontSize="11" fontWeight="800">שכונת ים וקיץ</text>
                  <line x1="455" y1="78" x2="505" y2="58" stroke="#22d3ee" strokeWidth="1.5" strokeDasharray="3 2" />
                  <line x1="455" y1="78" x2="412" y2="102" stroke="#22d3ee" strokeWidth="1.5" strokeDasharray="3 2" />
                  <circle cx="455" cy="78" r="14" fill="#06b6d4" stroke="#fff" strokeWidth="2" />
                  <text x="455" y="82" textAnchor="middle" fill="#fff" fontSize="12" fontWeight="900">לים</text>
                  <circle cx="505" cy="58" r="9" fill="#0891b2" />
                  <text x="505" y="44" textAnchor="middle" fill="#bae6fd" fontSize="11" fontWeight="700">☀️ שמש</text>
                  <circle cx="412" cy="102" r="9" fill="#0891b2" />
                  <text x="412" y="122" textAnchor="middle" fill="#bae6fd" fontSize="11" fontWeight="700">🏖️ חוף</text>

                  {/* Food Neighborhood (Left) */}
                  <circle cx="155" cy="76" r="60" fill="rgba(52,211,153,0.09)" stroke="rgba(52,211,153,0.3)" strokeDasharray="4 3" />
                  <text x="155" y="26" textAnchor="middle" fill="#34d399" fontSize="11" fontWeight="800">שכונת אוכל</text>
                  <line x1="155" y1="78" x2="105" y2="58" stroke="#34d399" strokeWidth="1.5" strokeDasharray="3 2" />
                  <line x1="155" y1="78" x2="205" y2="102" stroke="#34d399" strokeWidth="1.5" strokeDasharray="3 2" />
                  <circle cx="155" cy="78" r="16" fill="#10b981" stroke="#fff" strokeWidth="2" />
                  <text x="155" y="82" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="900">אכלתי</text>
                  <circle cx="105" cy="58" r="9" fill="#059669" />
                  <text x="105" y="44" textAnchor="middle" fill="#a7f3d0" fontSize="11" fontWeight="700">🍦 גלידה</text>
                  <circle cx="205" cy="102" r="9" fill="#059669" />
                  <text x="205" y="122" textAnchor="middle" fill="#a7f3d0" fontSize="11" fontWeight="700">🍉 אבטיח</text>
                </svg>
              </div>
            )}

            {/* STAGE 2 (ג׳): Glowing Context Light-Beams connecting "לים" and "אכלתי"! */}
            {activeStage === 2 && (
              <div key="st2" className="w-full animate-slide-up">
                <svg viewBox="0 0 600 150" className="w-full h-36">
                  {/* Glowing attention beam between "לים" (x=370) and "אכלתי" (x=150) */}
                  <path
                    d="M 370 100 Q 260 15 150 100"
                    fill="none"
                    stroke="#fbbf24"
                    strokeWidth="6"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 480 100 Q 315 45 150 100"
                    fill="none"
                    stroke="#38bdf8"
                    strokeWidth="2.5"
                    opacity="0.55"
                  />
                  {/* Travelling light pulse along the golden arc */}
                  <circle r="5" fill="#ffffff">
                    <animateMotion dur="1.3s" repeatCount="indefinite" path="M 370 100 Q 260 15 150 100" />
                  </circle>

                  {/* Center context realization pill */}
                  <rect x="192" y="16" width="136" height="24" rx="12" fill="#0f172a" stroke="#fbbf24" strokeWidth="1.5" />
                  <text x="260" y="32" textAnchor="middle" fill="#fde68a" fontSize="11" fontWeight="800">
                    💡 ים + אוכל = משהו קר!
                  </text>

                  {/* Word boxes */}
                  {[
                    { x: 480, label: 'הלכתי', active: false },
                    { x: 370, label: 'לים', active: true },
                    { x: 260, label: 'ו־', active: false },
                    { x: 150, label: 'אכלתי', active: true },
                  ].map((w) => (
                    <g key={w.label}>
                      <rect
                        x={w.x - 42}
                        y={96}
                        width="84"
                        height="38"
                        rx="12"
                        fill={w.active ? 'rgba(245, 158, 11, 0.25)' : 'rgba(30, 41, 59, 0.9)'}
                        stroke={w.active ? '#fbbf24' : '#475569'}
                        strokeWidth={w.active ? 2 : 1}
                      />
                      <text x={w.x} y={120} textAnchor="middle" fill="#fff" fontSize="15" fontWeight="800">
                        {w.label}
                      </text>
                    </g>
                  ))}
                </svg>
              </div>
            )}

            {/* STAGE 3 (ד׳): Mini Neural Network firing pulses -> "גלידה 62%!" */}
            {activeStage === 3 && (
              <div key="st3" className="w-full animate-slide-up">
                <svg viewBox="0 0 600 150" className="w-full h-36">
                  {/* Synapses from Inputs (Right x=480) -> Hidden (x=320) -> Outputs (Left x=150) */}
                  {[40, 110].map((y1, i) =>
                    [30, 75, 120].map((y2, h) => (
                      <g key={`l1-${i}-${h}`}>
                        <line x1={480} y1={y1} x2={320} y2={y2} stroke="#38bdf8" strokeWidth="2.2" opacity="0.55" />
                        <circle r="3" fill="#67e8f9">
                          <animateMotion dur={`${0.9 + h * 0.2}s`} repeatCount="indefinite" path={`M 480 ${y1} L 320 ${y2}`} />
                        </circle>
                      </g>
                    ))
                  )}
                  {[30, 75, 120].map((y1, h) =>
                    [35, 80, 125].map((y2, o) => (
                      <g key={`l2-${h}-${o}`}>
                        <line
                          x1={320}
                          y1={y1}
                          x2={165}
                          y2={y2}
                          stroke={o === 0 ? '#34d399' : '#64748b'}
                          strokeWidth={o === 0 ? 3.2 : 1.3}
                          opacity={o === 0 ? 0.9 : 0.35}
                        />
                        {o === 0 && (
                          <circle r="3.5" fill="#6ee7b7">
                            <animateMotion dur="0.9s" repeatCount="indefinite" path={`M 320 ${y1} L 165 ${y2}`} />
                          </circle>
                        )}
                      </g>
                    ))
                  )}

                  {/* Input clues (Right) */}
                  <rect x="475" y="24" width="95" height="30" rx="10" fill="#0e7490" stroke="#22d3ee" strokeWidth="1.5" />
                  <text x="522" y="43" textAnchor="middle" fill="#fff" fontSize="12" fontWeight="800">🏖️ רמז: ים</text>
                  <rect x="475" y="94" width="95" height="30" rx="10" fill="#047857" stroke="#34d399" strokeWidth="1.5" />
                  <text x="522" y="113" textAnchor="middle" fill="#fff" fontSize="12" fontWeight="800">🍽️ רמז: אוכל</text>

                  {/* Hidden Neurons (Middle) */}
                  {[30, 75, 120].map((y, idx) => (
                    <circle key={idx} cx={320} cy={y} r="13" fill="#7c3aed" stroke="#c4b5fd" strokeWidth="2" />
                  ))}

                  {/* Output Decisions (Left) */}
                  {[
                    { y: 35, label: '🍦 גלידה 62%', win: true },
                    { y: 80, label: '🍉 אבטיח 28%', win: false },
                    { y: 125, label: '🍕 פיצה 10%', win: false },
                  ].map((o) => (
                    <g key={o.label}>
                      <rect
                        x="28"
                        y={o.y - 16}
                        width="138"
                        height="32"
                        rx="11"
                        fill={o.win ? 'rgba(16, 185, 129, 0.32)' : 'rgba(30, 41, 59, 0.85)'}
                        stroke={o.win ? '#34d399' : '#475569'}
                        strokeWidth={o.win ? 2.2 : 1}
                      />
                      <text
                        x="97"
                        y={o.y + 4}
                        textAnchor="middle"
                        fill={o.win ? '#6ee7b7' : '#cbd5e1'}
                        fontSize={o.win ? '13' : '11.5'}
                        fontWeight={o.win ? '900' : '600'}
                      >
                        {o.label}
                      </text>
                    </g>
                  ))}
                </svg>
              </div>
            )}

            {/* Live Stage Caption */}
            <div className="mt-2 px-4 py-1.5 rounded-xl bg-slate-900/90 border border-slate-700/80 text-xs md:text-sm font-bold text-cyan-100 flex items-center gap-2">
              <Wrench className="w-4 h-4 text-violet-300 shrink-0" />
              <span>{currentStage.caption}</span>
            </div>
          </div>
        </div>

        {/* TIER 3: HOW IT LEARNS */}
        <div className="p-3 rounded-2xl bg-gradient-to-l from-emerald-500/15 via-slate-900/90 to-teal-500/15 border border-emerald-400/35 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/25 border border-emerald-400/50 flex items-center justify-center text-emerald-300 shrink-0">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[11px] font-extrabold text-emerald-300">3. איך המכונה נהיית חכמה?</div>
              <div className="text-sm md:text-base font-black text-white">
                קוראת טקסטים, טועה, מתקנת את עצמה — ואז פותרים את תעלומת שני האורחים! 🎭
              </div>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-200 bg-slate-950/70 px-3 py-1.5 rounded-xl border border-amber-400/30">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>בשקפים הבאים נצלול לכל שלב!</span>
          </span>
        </div>
      </div>
    </div>
  );
};
