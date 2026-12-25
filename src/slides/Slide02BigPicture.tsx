import React, { useState } from 'react';
import { ArrowDown, ArrowLeft, Target, GraduationCap, Sparkles } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';

const FLOW_CARDS = [
  {
    id: 'numbers',
    step: 'א׳',
    title: 'שוברים למספרים',
    visual: (
      <div className="flex flex-wrap justify-center gap-1.5">
        {[
          { w: 'הלכתי', n: '412' },
          { w: 'לים', n: '89' },
          { w: 'ואכלתי', n: '705' },
        ].map((item) => (
          <div key={item.w} className="px-2 py-1 rounded-lg bg-violet-500/20 border border-violet-400/40 text-center">
            <div className="text-xs font-bold text-white">{item.w}</div>
            <div className="text-[10px] font-mono text-violet-300">{item.n}</div>
          </div>
        ))}
      </div>
    ),
    simpleWhy: 'מחשב לא קורא אותיות — רק מספרים.',
    accent: 'border-violet-400/45 from-violet-950/60 to-slate-900',
  },
  {
    id: 'ideas',
    step: 'ב׳',
    title: 'מה כל מילה אומרת?',
    visual: (
      <div className="flex flex-col gap-1 text-xs font-bold text-slate-100">
        <span className="px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-400/30">🚶 הלכתי = בן אדם זז</span>
        <span className="px-2.5 py-1 rounded-lg bg-cyan-500/15 border border-cyan-400/30">🏖️ לים = חוף, קיץ, חם</span>
        <span className="px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-400/30">🍽️ אכלתי = אוכל, טעם</span>
      </div>
    ),
    simpleWhy: 'כל מספר מתחבר למשפחת הרעיונות שלו.',
    accent: 'border-emerald-400/45 from-emerald-950/60 to-slate-900',
  },
  {
    id: 'context',
    step: 'ג׳',
    title: 'מחברים לתמונה אחת!',
    visual: (
      <div className="p-2.5 rounded-xl bg-amber-500/15 border border-amber-400/40 text-center space-y-1.5">
        <div className="text-base">🚶 + 🏖️ + 🍽️</div>
        <div className="text-xs font-extrabold text-amber-200 leading-snug">
          "יש פה בן אדם שהגיע לים ביום חם ומחפש משהו לאכול!"
        </div>
      </div>
    ),
    simpleWhy: 'מחברים את כל המילים יחד להקשר שלם — לא כל מילה לבד.',
    accent: 'border-amber-400/45 from-amber-950/60 to-slate-900',
  },
  {
    id: 'decide',
    step: 'ד׳',
    title: 'מחליטים מה הכי מתאים',
    visual: (
      <div className="space-y-1.5 text-xs font-bold">
        <div className="flex items-center justify-between px-2.5 py-1 rounded-lg bg-emerald-500/25 border border-emerald-400 text-emerald-200">
          <span>🍦 גלידה</span>
          <span className="font-mono">62%</span>
        </div>
        <div className="flex items-center justify-between px-2.5 py-1 rounded-lg bg-slate-800/80 text-slate-300">
          <span>🍉 אבטיח</span>
          <span className="font-mono">28%</span>
        </div>
        <div className="flex items-center justify-between px-2.5 py-1 rounded-lg bg-slate-800/60 text-slate-400">
          <span>🍕 פיצה</span>
          <span className="font-mono">10%</span>
        </div>
      </div>
    ),
    simpleWhy: 'המוח הדיגיטלי משקלל את כל הרמזים ובוחר!',
    accent: 'border-cyan-400/45 from-cyan-950/60 to-slate-900',
  },
];

export const Slide02BigPicture: React.FC = () => {
  const [highlight, setHighlight] = useState<string | null>(null);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-cyan-300">
            מבט-על פשוט לפני שצוללים פנימה
          </span>
          <h2 className="text-3xl md:text-4xl font-black text-white mt-0.5">
            התמונה הגדולה: איך בינה מלאכותית חושבת? 🗺️
          </h2>
        </div>
        <span className="text-xs font-bold text-slate-300 px-3 py-1.5 rounded-xl bg-slate-800/80 border border-slate-700">
          כל התהליך במבט אחד — מימין לשמאל 👈
        </span>
      </div>

      {/* 3-Tier Unified High-Level Canvas */}
      <div className="glass-card-bright rounded-3xl p-4 md:p-5 space-y-3.5 border-indigo-500/35 shadow-2xl">
        {/* TIER 1: THE GOAL */}
        <div className="p-3.5 rounded-2xl bg-gradient-to-l from-amber-500/15 via-slate-900/90 to-cyan-500/15 border border-amber-400/35 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500/25 border border-amber-400/50 flex items-center justify-center text-amber-300 shrink-0">
              <Target className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[11px] font-extrabold text-amber-300">1. מה המטרה של כל ה-AI?</div>
              <div className="text-sm md:text-base font-black text-white">
                לקבל משפט — ולמצוא את המילה הבאה הכי הגיונית!
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs md:text-sm font-bold bg-slate-950/85 px-3.5 py-1.5 rounded-xl border border-slate-700">
            <span className="text-slate-200">"הלכתי לים ואכלתי..."</span>
            <ArrowLeft className="w-4 h-4 text-amber-400" />
            <span className="px-2 py-0.5 rounded-lg bg-violet-500/30 border border-violet-400/50 text-violet-200">
              ⚙️ המכונה
            </span>
            <ArrowLeft className="w-4 h-4 text-emerald-400" />
            <span className="text-emerald-300 font-black">🍦 "גלידה!"</span>
          </div>
        </div>

        {/* Connector */}
        <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-cyan-300">
          <ArrowDown className="w-4 h-4" />
          <span>2. איך המכונה עושה את זה מבפנים? (ארבעה שלבים שקורים בכל מילה!)</span>
        </div>

        {/* TIER 2: ONE UNIFIED HIGH-LEVEL FLOW — ALL 4 VISIBLE TOGETHER! */}
        <div className="relative p-3.5 rounded-2xl bg-slate-950/80 border border-violet-500/35">
          {/* Gentle animated light-beam bar flowing right-to-left behind the cards */}
          <div className="hidden lg:block absolute top-1/2 left-8 right-8 h-1 -translate-y-1/2 rounded-full bg-slate-800 overflow-hidden pointer-events-none">
            <div
              className="h-full w-1/3 rounded-full bg-gradient-to-l from-transparent via-cyan-400 to-transparent"
              style={{ animation: 'shimmer 3.2s linear infinite' }}
            />
          </div>

          <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-stretch">
            {FLOW_CARDS.map((card, idx) => {
              const isFocus = highlight === card.id;
              return (
                <div key={card.id} className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      soundEngine.playPop();
                      setHighlight(isFocus ? null : card.id);
                    }}
                    className={`flex-1 h-full p-3.5 rounded-2xl bg-gradient-to-b border flex flex-col justify-between gap-3 text-right transition-all cursor-pointer ${
                      card.accent
                    } ${
                      isFocus
                        ? 'scale-[1.03] ring-2 ring-white shadow-2xl'
                        : 'hover:scale-[1.01] hover:border-white/40'
                    }`}
                  >
                    {/* Card Header */}
                    <div className="flex items-center justify-between">
                      <span className="font-black text-sm md:text-base text-white">{card.title}</span>
                      <span className="w-6 h-6 rounded-full bg-slate-950/80 border border-white/20 text-[11px] font-extrabold text-cyan-300 flex items-center justify-center shrink-0">
                        {card.step}
                      </span>
                    </div>

                    {/* Visual Illustration inside the card */}
                    <div className="py-1">{card.visual}</div>

                    {/* Simple 1-line explanation */}
                    <div className="text-[11px] text-slate-300 leading-relaxed border-t border-white/10 pt-2">
                      {card.simpleWhy}
                    </div>
                  </button>

                  {idx < FLOW_CARDS.length - 1 && (
                    <ArrowLeft className="hidden lg:block w-4 h-4 text-cyan-400/80 shrink-0" />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* TIER 3: HOW IT LEARNS */}
        <div className="p-3.5 rounded-2xl bg-gradient-to-l from-emerald-500/15 via-slate-900/90 to-teal-500/15 border border-emerald-400/35 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/25 border border-emerald-400/50 flex items-center justify-center text-emerald-300 shrink-0">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[11px] font-extrabold text-emerald-300">3. והסוד האחרון — איך המכונה לומדת?</div>
              <div className="text-sm md:text-base font-black text-white">
                קוראת המון טקסטים, טועה ומתקנת את עצמה — ואז פותרים את תעלומת האורחים! 🎭
              </div>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-200 bg-slate-950/70 px-3 py-1.5 rounded-xl border border-amber-400/30">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>בשקפים הבאים נכיר כל שלב מקרוב!</span>
          </span>
        </div>
      </div>
    </div>
  );
};
