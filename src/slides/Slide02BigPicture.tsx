import React from 'react';
import {
  ArrowLeft,
  Compass,
  Hash,
  Layers,
  Sparkles,
  Target,
} from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';

const STATIONS = [
  {
    num: 'שלב 1',
    title: 'תרגום למספרים',
    desc: 'מחשב לא מבין אותיות — חותכים מילים לחתיכות והופכים כל אחת למספר.',
    preview: '[12, 45, 88, 204, 71]',
    ltr: true,
    color: 'from-violet-600/35 to-violet-950/60 border-violet-400/55',
    icon: <Hash className="w-7 h-7 text-violet-300" />,
  },
  {
    num: 'שלב 2',
    title: 'מרחב הרעיונות',
    desc: 'כל מילה הופכת לסט של מספרים — נקודה במרחב שבו רעיונות דומים קרובים.',
    preview: 'חתול ליד פיל • נסיך מעל ילד',
    ltr: false,
    color: 'from-cyan-600/35 to-cyan-950/60 border-cyan-400/55',
    icon: <Compass className="w-7 h-7 text-cyan-300" />,
  },
  {
    num: 'שלב 3',
    title: 'קומות של הבנה',
    desc: 'המשפט עובר דרך קומות עד שהמילה האחרונה מבינה את הסיפור כולו.',
    preview: 'כלב מהיר תפס כדור משחק אדום',
    ltr: false,
    color: 'from-amber-600/35 to-amber-950/60 border-amber-400/55',
    icon: <Layers className="w-7 h-7 text-amber-300" />,
  },
  {
    num: 'שלב 4',
    title: 'בוחרים מילה הבאה!',
    desc: 'מהמילה האחרונה מחשבים ציון לכל מילה ובוחרים את ההמשך הכי מתאים.',
    preview: '"בחצר!" (67%) ← וחוזרים שוב!',
    ltr: false,
    color: 'from-emerald-600/35 to-emerald-950/60 border-emerald-400/55',
    icon: <Sparkles className="w-7 h-7 text-emerald-300" />,
  },
];

export const Slide02BigPicture: React.FC = () => {
  return (
    <div className="w-full h-full min-h-[520px] flex flex-col justify-between rounded-[2rem] bg-gradient-to-b from-slate-900/85 via-slate-950/92 to-slate-950/96 border border-cyan-500/35 shadow-2xl px-6 md:px-10 py-4 gap-3 relative overflow-hidden">
      {/* Header */}
      <div className="text-center space-y-2 z-10">
        <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-cyan-500/20 border border-cyan-400/45 text-cyan-200 text-xs font-extrabold">
          <Target className="w-3.5 h-3.5 text-cyan-300" />
          <span>חלק 1: איך המכונה עובדת? • ממעוף הציפור</span>
        </span>
        <h2 className="text-2xl md:text-4xl font-black text-white leading-tight">
          כל המטרה של המכונה: לנחש את המילה הבאה!
        </h2>
        <div className="inline-flex flex-wrap items-center justify-center gap-2 px-5 py-2 rounded-2xl bg-slate-950/85 border border-slate-700/80 text-base md:text-xl font-black text-white">
          <span className="text-slate-400 text-xs md:text-sm font-bold">למשל:</span>
          <span>"הכלב המהיר תפס כדור אדום</span>
          <span className="px-3 py-0.5 rounded-xl bg-emerald-500/20 border-2 border-emerald-400 text-emerald-200">
            בחצר!
          </span>
          <span>"</span>
        </div>
      </div>

      {/* 2-Part Bracket Headers + 4 Bird's-Eye Station Cards */}
      <div className="space-y-2.5 flex-1 flex flex-col justify-center z-10">
        <div className="hidden md:grid grid-cols-2 gap-4 text-center text-xs font-extrabold">
          <div className="py-1.5 px-3 rounded-xl bg-violet-500/15 border border-violet-400/35 text-violet-200">
            שלבים 1–2: המחשב מבין רק מספרים — מייצגים את המילים במספרים
          </div>
          <div className="py-1.5 px-3 rounded-xl bg-amber-500/15 border border-amber-400/35 text-amber-200">
            שלבים 3–4: מבינים את המשפט כולו ← ומנחשים את המילה הבאה!
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-stretch">
          {STATIONS.map((st, idx) => (
            <div key={st.num} className="flex items-center gap-2">
              <div
                className={`flex-1 h-full p-4 rounded-3xl bg-gradient-to-b border-2 text-center flex flex-col items-center justify-between gap-2.5 shadow-xl ${st.color}`}
              >
                <span className="text-xs font-black px-3 py-0.5 rounded-full bg-slate-950/75 text-slate-200">
                  {st.num}
                </span>
                <div className="p-3 rounded-2xl bg-slate-950/75 border border-white/10">
                  {st.icon}
                </div>
                <div className="space-y-1">
                  <h3 className="text-base md:text-lg font-black text-white">{st.title}</h3>
                  <p className="text-xs text-slate-200/90 leading-relaxed">{st.desc}</p>
                </div>
                <div
                  dir={st.ltr ? 'ltr' : 'rtl'}
                  className="w-full text-[11px] font-mono font-bold px-2.5 py-1.5 rounded-xl bg-slate-950/85 text-cyan-200 truncate"
                >
                  {st.preview}
                </div>
              </div>
              {idx < STATIONS.length - 1 && (
                <ArrowLeft className="hidden md:block w-5 h-5 text-slate-500 shrink-0" />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Bridge Note + Next Slide CTA */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1 z-10">
        <div className="flex-1 min-w-[260px] px-4 py-2 rounded-2xl bg-slate-950/80 border border-slate-800 text-xs md:text-sm font-bold text-slate-300">
          בשקפים הבאים ניכנס לכל אחד מ-4 השלבים כאילו המכונה כבר מוכנה — ואז ב<strong className="text-amber-300">חלק 2</strong> נגלה איך בונים ומאמנים אותה מאפס!
        </div>

        <button
          onClick={() => {
            soundEngine.playPop();
            window.dispatchEvent(new CustomEvent('llm-next-slide'));
          }}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-l from-cyan-400 to-violet-400 hover:from-cyan-300 hover:to-violet-300 text-slate-950 text-sm font-black shadow-lg transition hover:scale-105 cursor-pointer shrink-0"
        >
          <span>נתחיל משלב 1: מספרים!</span>
          <ArrowLeft className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
