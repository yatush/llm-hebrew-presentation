import React, { useEffect, useState } from 'react';
import { Play, SkipForward, RotateCcw, Repeat, Sparkles } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';

/**
 * "The Next-Word Machine" — one interactive scene that previews the WHOLE presentation:
 *  🎯 The goal: continue the sentence, one word at a time, again and again (the loop).
 *  ⚙️ Inside: 4 stations (numbers → meaning → one story → choose) = sections א׳–ד׳ of the deck.
 *  🎓 Learning: the same machine is useless until it has read a lot (= our mystery guests!).
 */

type Level = 'baby' | 'some' | 'expert';

interface StepData {
  meaning: Array<[string, string]>;
  context: string[];
  summary: string;
  cands: Array<[string, number]>;
  chosen: string;
}

const BASE = ['הלכתי', 'לים', 'ואכלתי'];
const TOTAL = 4;

const LEVELS: Record<Level, { label: string; sub: string; books: string; color: string; steps: StepData[]; done: string }> = {
  baby: {
    label: '🍼 מכונה חדשה',
    sub: 'עוד לא קראה כלום',
    books: '',
    color: 'text-rose-300 bg-rose-500/20 border-rose-400/60',
    done: '😵 רעש מוחלט — המכונה עוד לא קראה אף משפט, אז היא מנחשת סתם אותיות!',
    steps: [
      { meaning: [['לים', '❓'], ['אכלתי', '❓']], context: ['😵 אין לי מושג'], summary: 'אף פעם לא קראתי כלום...', cands: [['קזפ', 26], ['ץלמ', 25], ['גחט', 25]], chosen: 'קזפ' },
      { meaning: [['קזפ', '❓']], context: ['😵 ???'], summary: 'סתם מנחשת', cands: [['ץלמ', 26], ['טעש', 25], ['פםג', 24]], chosen: 'ץלמ' },
      { meaning: [['ץלמ', '❓']], context: ['😵 ???'], summary: 'סתם מנחשת', cands: [['גחט', 26], ['רנכ', 25], ['קזפ', 24]], chosen: 'גחט' },
      { meaning: [['גחט', '❓']], context: ['😵 ???'], summary: 'סתם מנחשת', cands: [['שעע', 26], ['מץא', 25], ['לךד', 24]], chosen: 'שעע' },
    ],
  },
  some: {
    label: '📖 קראה קצת',
    sub: 'מכירה מילים, לא מבינה הקשר',
    books: '📕',
    color: 'text-amber-300 bg-amber-500/20 border-amber-400/60',
    done: '😅 מילים אמיתיות — אבל בלי להבין את התמונה: "אכלתי את הים"?! המכונה עוד לא מחברת מי, איפה ומה.',
    steps: [
      { meaning: [['לים', '🌊'], ['אכלתי', '🍽️']], context: ['🤔 מי אכל?', '🌊 את הים?'], summary: 'לא מחברת את התמונה...', cands: [['את', 34], ['הים', 33], ['גלידה', 33]], chosen: 'את' },
      { meaning: [['את', '❓']], context: ['🤔 אכלתי את...?'], summary: 'בוחרת מילה שכבר הופיעה', cands: [['הים', 40], ['של', 30], ['גלידה', 30]], chosen: 'הים' },
      { meaning: [['הים', '🌊']], context: ['😅 אכלתי את הים?!'], summary: 'מילים נכונות, בלי היגיון', cands: [['של', 36], ['ים', 34], ['קרה', 30]], chosen: 'של' },
      { meaning: [['של', '❓']], context: ['🤷 ???'], summary: 'סתם מילה מוכרת', cands: [['ים', 35], ['את', 33], ['.', 32]], chosen: 'ים' },
    ],
  },
  expert: {
    label: '🎓 קראה המון',
    sub: 'מבינה הקשר',
    books: '📚📚📚',
    color: 'text-emerald-300 bg-emerald-500/20 border-emerald-400/60',
    done: '🎉 משפט שלם והגיוני — שנבנה רק מניחוש של מילה אחת בכל פעם!',
    steps: [
      { meaning: [['לים', '🌊☀️🏖️'], ['אכלתי', '🍽️😋']], context: ['🙋 מי? בן אדם', '🏖️ איפה? בים', '🍽️ מה? אוכל'], summary: 'צריך משהו טעים לאכול בים!', cands: [['גלידה', 62], ['אבטיח', 28], ['חול', 2]], chosen: 'גלידה' },
      { meaning: [['גלידה', '🍦❄️😋']], context: ['🍦 אוכל גלידה', '☀️ ביום חם בים'], summary: 'עכשיו מתארים את הגלידה', cands: [['קרה', 55], ['בטעם', 30], ['ענקית', 15]], chosen: 'קרה' },
      { meaning: [['קרה', '❄️🧊']], context: ['🍦 גלידה', '❄️ קרה'], summary: 'אפשר להוסיף עוד תיאור', cands: [['וטעימה', 60], ['ומתוקה', 30], ['ונמסה', 10]], chosen: 'וטעימה' },
      { meaning: [['טעימה', '😋']], context: ['✅ יש מי, איפה ומה'], summary: 'המשפט שלם — שמים נקודה!', cands: [['.', 80], ['עם', 14], ['ואז', 6]], chosen: '.' },
    ],
  },
};

const STATIONS = [
  { letter: 'א׳', icon: '🔢', title: 'תרגום למספרים', purpose: 'המחשב מבין רק מספרים' },
  { letter: 'ב׳', icon: '💭', title: 'מה כל מילה אומרת?', purpose: 'לכל מילה יש רעיונות קרובים' },
  { letter: 'ג׳', icon: '🧩', title: 'מחברים לסיפור אחד', purpose: 'מי? איפה? מה קורה?' },
  { letter: 'ד׳', icon: '🎯', title: 'בוחרים מילה', purpose: 'מה הכי מתאים להמשך?' },
];

// Station centers measured from the RIGHT edge (RTL grid: station א׳ is on the right)
const ORB_POS = [12.5, 37.5, 62.5, 87.5, 101];

function tokId(w: string): number {
  let h = 7;
  for (const c of w) h = (h * 31 + c.charCodeAt(0)) % 997;
  return 100 + (h % 900);
}

export const Slide02BigPicture: React.FC = () => {
  const [level, setLevel] = useState<Level>('expert');
  const [round, setRound] = useState(0); // how many words were generated so far
  const [phase, setPhase] = useState(-1); // -1 idle, 0..3 at station, 4 = word leaving the machine
  const [auto, setAuto] = useState(false);

  const lvl = LEVELS[level];
  const running = phase >= 0;
  const finished = round >= TOTAL;

  // Move the "thought" through the stations
  useEffect(() => {
    if (phase < 0) return;
    // First word slow (so the teacher can explain each station), then faster loops
    const ms = phase < 4 ? (round === 0 ? 1150 : 600) : round === 0 ? 800 : 600;
    const t = window.setTimeout(() => {
      if (phase < 4) {
        soundEngine.playPop();
        setPhase(phase + 1);
      } else {
        soundEngine.playTransition();
        setRound((r) => r + 1);
        setPhase(-1);
      }
    }, ms);
    return () => clearTimeout(t);
  }, [phase, round]);

  // Auto-complete: keep looping until the sentence is done
  useEffect(() => {
    if (!auto || phase !== -1) return;
    if (round >= TOTAL) {
      setAuto(false);
      return;
    }
    const t = window.setTimeout(() => setPhase(0), round === 0 ? 50 : 350);
    return () => clearTimeout(t);
  }, [auto, phase, round]);

  const reset = (nextLevel?: Level) => {
    soundEngine.playPop();
    if (nextLevel) setLevel(nextLevel);
    setAuto(false);
    setPhase(-1);
    setRound(0);
  };

  const stepOnce = () => {
    if (running || finished) return;
    setPhase(0);
  };

  const runAll = () => {
    if (running || finished) return;
    soundEngine.playPop();
    setAuto(true);
  };

  // Which step's "thoughts" are shown inside the stations
  const displayStep = running ? round : round - 1;
  const visibleUpTo = running ? Math.min(phase, 3) : round > 0 ? 3 : -1;
  const stepData = displayStep >= 0 ? lvl.steps[displayStep] : null;
  const sentenceBefore = displayStep >= 0 ? [...BASE, ...lvl.steps.slice(0, displayStep).map((s) => s.chosen)] : BASE;

  const generated = lvl.steps.slice(0, round).map((s) => s.chosen);
  const genColor = level === 'expert' ? 'text-emerald-200 bg-emerald-500/20 border-emerald-400/60' : level === 'some' ? 'text-amber-200 bg-amber-500/20 border-amber-400/60' : 'text-rose-200 bg-rose-500/20 border-rose-400/60';

  const renderBubble = (i: number) => {
    if (!stepData) return null;
    if (i === 0) {
      return (
        <div className="space-y-0.5">
          {sentenceBefore.slice(-3).map((w, k) => (
            <div key={k} className="flex items-center justify-between text-[11px] font-bold">
              <span className="text-white">{w}</span>
              <span className="font-mono text-violet-300">← {tokId(w)}</span>
            </div>
          ))}
        </div>
      );
    }
    if (i === 1) {
      return (
        <div className="space-y-1">
          {stepData.meaning.map(([w, e]) => (
            <div key={w} className="flex items-center justify-between text-xs font-bold">
              <span className="text-white">{w}</span>
              <span>{e}</span>
            </div>
          ))}
        </div>
      );
    }
    if (i === 2) {
      return (
        <div className="space-y-1">
          <div className="flex flex-wrap gap-1">
            {stepData.context.map((c) => (
              <span key={c} className="px-1.5 py-0.5 rounded-md bg-slate-950/70 text-[10.5px] font-bold text-white">
                {c}
              </span>
            ))}
          </div>
          <div className="text-[11px] font-extrabold text-amber-200">💡 {stepData.summary}</div>
        </div>
      );
    }
    return (
      <div className="space-y-1">
        {stepData.cands.map(([w, p]) => {
          const win = w === stepData.chosen;
          return (
            <div key={w} className="flex items-center gap-1.5 text-[11px] font-bold">
              <span className={`w-12 truncate ${win ? 'text-white' : 'text-slate-400'}`}>{w}</span>
              <div className="flex-1 h-2 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className={`h-full rounded-full ${win ? 'bg-emerald-400' : 'bg-slate-500'}`}
                  style={{ width: `${Math.max(4, p)}%` }}
                />
              </div>
              <span className={`w-8 text-left font-mono ${win ? 'text-emerald-300' : 'text-slate-500'}`}>{p}%</span>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="space-y-3">
      {/* Header */}
      <div>
        <span className="text-xs font-extrabold uppercase tracking-wider text-cyan-300">התמונה הגדולה</span>
        <h2 className="text-3xl md:text-4xl font-black text-white mt-0.5">מכונת המילה הבאה 🤖</h2>
        <p className="text-sm md:text-base text-slate-300 mt-1">
          כל בינה מלאכותית עושה רק דבר אחד: <strong className="text-amber-300">מנחשת את המילה הבאה — ושוב, ושוב, ושוב.</strong> בואו נפעיל אותה!
        </p>
      </div>

      {/* 🎯 THE SENTENCE (the goal) */}
      <div className="rounded-2xl bg-slate-950/85 border border-slate-700/80 px-4 py-3">
        <div className="text-[11px] font-extrabold text-amber-300 mb-1.5">🎯 המטרה: להמשיך את המשפט</div>
        <div className="flex flex-wrap items-center gap-2 min-h-[44px] text-xl md:text-2xl font-black text-white">
          {BASE.map((w) => (
            <span key={w}>{w}</span>
          ))}
          {generated.map((w, i) =>
            w === '.' ? (
              <span key={`${level}-${i}`} className="-mr-1.5 text-emerald-300 animate-slide-up">.</span>
            ) : (
              <span
                key={`${level}-${i}`}
                className={`px-2.5 py-0.5 rounded-xl border animate-slide-up ${genColor} ${
                  i === generated.length - 1 ? 'ring-2 ring-white/60' : ''
                }`}
              >
                {w}
              </span>
            )
          )}
          {!finished && (
            <span className="px-3 py-0.5 rounded-xl border-2 border-dashed border-amber-400/70 text-amber-300 animate-pulse">?</span>
          )}
        </div>
        {finished && <div className="mt-1.5 text-xs md:text-sm font-bold text-slate-200 animate-slide-up">{lvl.done}</div>}
      </div>

      {/* ⚙️ THE MACHINE */}
      <div className="relative rounded-3xl glass-card-bright border-violet-500/40 p-3.5 pt-3 shadow-2xl">
        <div className="flex items-center justify-between mb-2">
          <div className="text-[11px] font-extrabold text-violet-300">
            ⚙️ בתוך המכונה — 4 תחנות שכל מילה עוברת (נכיר כל אחת בשקפים הבאים)
          </div>
          {round > 0 && !finished && !running && (
            <div className="text-[11px] font-bold text-cyan-300 flex items-center gap-1">
              <Repeat className="w-3.5 h-3.5" />
              <span>המילה נכנסה לסוף המשפט — המכונה מוכנה לסיבוב {round + 1}!</span>
            </div>
          )}
        </div>

        {/* Orb track */}
        <div className="relative h-4 mb-1.5">
          <div className="absolute top-1/2 inset-x-0 h-0.5 -translate-y-1/2 bg-gradient-to-l from-violet-500/40 via-cyan-400/40 to-emerald-400/40 rounded-full" />
          <div
            key={`orb-${round}-${level}`}
            className="absolute top-1/2 w-4 h-4 -translate-y-1/2 rounded-full bg-white shadow-[0_0_16px_6px_rgba(34,211,238,0.75)]"
            style={{
              right: `calc(${running ? ORB_POS[phase] : 0}% - 8px)`,
              opacity: running ? 1 : 0,
              transition: 'right 0.6s cubic-bezier(0.22,1,0.36,1), opacity 0.2s',
            }}
          />
        </div>

        {/* 4 Stations */}
        <div className="grid grid-cols-4 gap-2.5">
          {STATIONS.map((st, i) => {
            const isActive = running && phase === i;
            const showBubble = i <= visibleUpTo && stepData !== null;
            return (
              <div
                key={st.letter}
                className={`rounded-2xl border p-2.5 transition-all duration-300 ${
                  isActive
                    ? 'bg-violet-600/30 border-cyan-300 ring-2 ring-cyan-300/60 scale-[1.03] shadow-xl'
                    : showBubble
                    ? 'bg-slate-900/90 border-violet-400/40'
                    : 'bg-slate-900/60 border-slate-800'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-1.5">
                    <span className={`text-xl ${isActive ? 'animate-bounce' : ''}`}>{st.icon}</span>
                    <span className="font-extrabold text-xs md:text-sm text-white leading-tight">{st.title}</span>
                  </div>
                  <span className="text-[10px] font-extrabold text-cyan-300 bg-slate-950/70 rounded-full px-1.5">{st.letter}</span>
                </div>
                <div className="h-[78px] rounded-xl bg-slate-950/60 border border-white/5 p-2 overflow-hidden">
                  {showBubble ? (
                    <div className="animate-slide-up">{renderBubble(i)}</div>
                  ) : (
                    <div className="h-full flex items-center justify-center text-center text-[11px] text-slate-500 font-semibold">
                      {st.purpose}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Word leaving the machine */}
        {phase === 4 && stepData && (
          <div className="absolute -top-3 left-6 px-3 py-1.5 rounded-2xl bg-emerald-500 text-slate-950 font-black text-sm shadow-xl animate-slide-up flex items-center gap-1.5">
            <Sparkles className="w-4 h-4" />
            <span>"{stepData.chosen}" ← עולה לסוף המשפט!</span>
          </div>
        )}

        {round === 0 && !running && (
          <div className="absolute inset-x-0 bottom-2 flex justify-center pointer-events-none">
            <span className="px-3 py-1 rounded-full bg-slate-950/90 border border-cyan-400/40 text-xs font-bold text-cyan-200 animate-pulse">
              👇 לחצו "הפעילו את המכונה" כדי לראות מה קורה בפנים
            </span>
          </div>
        )}
      </div>

      {/* 🎓 CONTROLS: learning level + run */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-extrabold text-emerald-300">🎓 הסוד: כמה המכונה קראה?</span>
          {(Object.keys(LEVELS) as Level[]).map((k) => (
            <button
              key={k}
              onClick={() => reset(k)}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border transition cursor-pointer ${
                level === k ? `${LEVELS[k].color} shadow` : 'bg-slate-800/80 border-slate-700 text-slate-300 hover:bg-slate-700'
              }`}
              title={LEVELS[k].sub}
            >
              {LEVELS[k].label} {LEVELS[k].books}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={runAll}
            disabled={running || finished}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-l from-violet-600 to-cyan-600 hover:from-violet-500 hover:to-cyan-500 disabled:opacity-40 text-white font-black text-sm shadow-lg cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>הפעילו את המכונה!</span>
          </button>
          <button
            onClick={stepOnce}
            disabled={running || finished}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 border border-slate-600 text-slate-100 font-bold text-xs cursor-pointer"
          >
            <SkipForward className="w-4 h-4" />
            <span>מילה אחת</span>
          </button>
          <button
            onClick={() => reset()}
            className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-300 font-bold text-xs cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>מהתחלה</span>
          </button>
        </div>
      </div>

      {/* Mystery hook */}
      <div className="rounded-2xl bg-gradient-to-l from-violet-950/70 via-slate-900/80 to-cyan-950/70 border border-indigo-400/30 px-4 py-2 text-xs md:text-sm font-bold text-slate-200">
        🕵️ האורחים המסתוריים שלנו הם בדיוק מכונות כאלה — וכרגע הם <span className="text-rose-300">🍼 מכונות חדשות</span>. בזמן שנלמד, הם קוראים ולומדים ברקע!
      </div>
    </div>
  );
};
