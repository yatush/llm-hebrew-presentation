import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowLeftRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Flame,
  HelpCircle,
  Home,
  PawPrint,
  RotateCcw,
  Sparkles,
  TreePine,
  XCircle,
} from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';

/**
 * Slide 2 — Full-Screen Step-by-Step Story ("התמונה הגדולה").
 *
 * Interactive sentence where BOTH gender ("והוא חזר" vs "והיא חזרה") AND animal order
 * dynamically move the connection arrow across the sentence and flip the next word:
 *   - "החתולה רדפה אחרי הכלב והוא חזר אל [ ? ]" -> חץ קצר אל "הכלב" (זכר) -> "המלונה!"
 *   - "החתולה רדפה אחרי הכלב והיא חזרה אל [ ? ]" -> החץ מדלג מעל "הכלב" עד "החתולה" (נקבה) -> "העץ!"
 */

const BEATS = [
  { id: 'goal', pill: 'המטרה: המילה הבאה' },
  { id: 'numbers', pill: '1. תרגום למספרים' },
  { id: 'zones', pill: '2. אזור של רעיונות' },
  { id: 'story', pill: '3. מחברים לסיפור אחד' },
  { id: 'choose', pill: '4. בוחרים מילה' },
  { id: 'learn', pill: 'איך לומדים את זה?' },
] as const;

export const Slide02BigPicture: React.FC = () => {
  const [beat, setBeat] = useState(0);
  // Default: "החתולה רדפה אחרי הכלב" (chaserIsCat = true) + "והוא חזר" (pronounIsFem = false)
  const [chaserIsCat, setChaserIsCat] = useState(true);
  const [pronounIsFem, setPronounIsFem] = useState(false);
  const [activeZone, setActiveZone] = useState<'animals' | 'chase' | 'pointer'>('animals');

  // Refs for pixel-accurate animated SVG arc in Beat 3
  const sentenceBoxRef = useRef<HTMLDivElement | null>(null);
  const firstAnimalRef = useRef<HTMLDivElement | null>(null);
  const secondAnimalRef = useRef<HTMLDivElement | null>(null);
  const pronounRef = useRef<HTMLDivElement | null>(null);

  const [arcCoords, setArcCoords] = useState<{ startX: number; endX: number; width: number }>({
    startX: 260,
    endX: 390,
    width: 760,
  });
  const animArcRef = useRef<{ startX: number; endX: number; width: number }>(arcCoords);

  // Determine whether the pronoun ("והוא"/"והיא") targets the 1st animal (far right, long jump!)
  // or the 2nd animal (middle, short jump!)
  const targetsFirstAnimal =
    (chaserIsCat && pronounIsFem) || (!chaserIsCat && !pronounIsFem);

  // Measure exact pill centers and smoothly tween the SVG arc across the sentence
  useLayoutEffect(() => {
    if (beat !== 3) return;

    let rafId = 0;
    const measureAndAnimate = (animate: boolean) => {
      const box = sentenceBoxRef.current;
      const pron = pronounRef.current;
      const targetEl = targetsFirstAnimal ? firstAnimalRef.current : secondAnimalRef.current;
      if (!box || !pron || !targetEl) return;

      const boxRect = box.getBoundingClientRect();
      const pronRect = pron.getBoundingClientRect();
      const targetRect = targetEl.getBoundingClientRect();

      const nextWidth = Math.max(320, boxRect.width);
      const nextStartX = pronRect.left + pronRect.width / 2 - boxRect.left;
      const nextEndX = targetRect.left + targetRect.width / 2 - boxRect.left;

      if (!animate) {
        const snap = { startX: nextStartX, endX: nextEndX, width: nextWidth };
        animArcRef.current = snap;
        setArcCoords(snap);
        return;
      }

      const fromStart = animArcRef.current.startX;
      const fromEnd = animArcRef.current.endX;
      const t0 = performance.now();
      const duration = 420;

      const tick = (now: number) => {
        const p = Math.min(1, (now - t0) / duration);
        const ease = 1 - Math.pow(1 - p, 3);
        const cur = {
          startX: fromStart + (nextStartX - fromStart) * ease,
          endX: fromEnd + (nextEndX - fromEnd) * ease,
          width: nextWidth,
        };
        animArcRef.current = cur;
        setArcCoords(cur);
        if (p < 1) {
          rafId = requestAnimationFrame(tick);
        }
      };
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(tick);
    };

    // Initial snap on mount of Beat 3, animate on toggles
    measureAndAnimate(true);
    const onResize = () => measureAndAnimate(false);
    window.addEventListener('resize', onResize);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
    };
  }, [beat, chaserIsCat, pronounIsFem, targetsFirstAnimal]);

  // Intercept Space / ArrowLeft / ArrowRight so presenter clicker steps through beats naturally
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

  const firstAnimal = chaserIsCat
    ? { word: 'החתולה', num: '208', gender: 'נקבה', isFem: true }
    : { word: 'הכלב', num: '204', gender: 'זכר', isFem: false };

  const chaseVerb = chaserIsCat
    ? { word: 'רדפה', num: '520' }
    : { word: 'רדף', num: '519' };

  const secondAnimal = chaserIsCat
    ? { word: 'הכלב', num: '204', gender: 'זכר', isFem: false }
    : { word: 'החתולה', num: '208', gender: 'נקבה', isFem: true };

  const pronounToken = pronounIsFem
    ? { word: 'והיא', num: '15' }
    : { word: 'והוא', num: '14' };

  const returnVerb = pronounIsFem
    ? { word: 'חזרה', num: '613' }
    : { word: 'חזר', num: '612' };

  const sentenceTokens = [
    { word: firstAnimal.word, num: firstAnimal.num },
    { word: chaseVerb.word, num: chaseVerb.num },
    { word: 'אחרי', num: '88' },
    { word: secondAnimal.word, num: secondAnimal.num },
    { word: pronounToken.word, num: pronounToken.num },
    { word: returnVerb.word, num: returnVerb.num },
    { word: 'אל', num: '31' },
  ];

  const toggleGender = () => {
    soundEngine.playPop();
    setPronounIsFem((f) => !f);
  };

  const toggleAnimalsOrder = () => {
    soundEngine.playPop();
    setChaserIsCat((c) => !c);
  };

  const fullSentencePrefix = `${firstAnimal.word} ${chaseVerb.word} אחרי ${secondAnimal.word} ${pronounToken.word} ${returnVerb.word} אל`;

  // Arc geometry for Beat 3
  const spanPx = Math.abs(arcCoords.endX - arcCoords.startX);
  const isLongJump = targetsFirstAnimal;
  const baseY = 62;
  const peakControlY = isLongJump ? -10 : 16;
  const midX = (arcCoords.startX + arcCoords.endX) / 2;
  const labelY = isLongJump ? 15 : 24;

  return (
    <div className="w-full h-full min-h-[530px] flex flex-col justify-between rounded-[2rem] bg-gradient-to-b from-slate-900/85 via-slate-950/92 to-slate-950/96 border border-indigo-500/30 shadow-2xl px-6 md:px-10 py-4 relative overflow-hidden">
      {/* Top Beat Pills */}
      <div className="flex flex-wrap items-center justify-between gap-2 z-10">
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
                className={`px-3 py-1 rounded-full text-xs font-extrabold transition-all cursor-pointer ${
                  active
                    ? 'bg-gradient-to-l from-violet-500 to-cyan-500 text-white shadow-lg scale-105'
                    : done
                    ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/25'
                    : 'bg-slate-800/60 text-slate-400 hover:text-slate-200'
                }`}
              >
                {b.pill}
              </button>
            );
          })}
        </div>

        {beat > 0 && (
          <button
            onClick={() => {
              soundEngine.playPop();
              setBeat(0);
              setChaserIsCat(true);
              setPronounIsFem(false);
            }}
            className="inline-flex items-center gap-1 text-xs font-bold text-slate-400 hover:text-white transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>מהתחלה</span>
          </button>
        )}
      </div>

      {/* FULL-SCREEN STAGE — ONE FOCUSED IDEA AT A TIME */}
      <div className="flex-1 flex flex-col items-center justify-center py-2 z-10">
        {/* BEAT 0: THE GOAL */}
        {beat === 0 && (
          <div key="b0" className="w-full max-w-5xl text-center space-y-5 animate-slide-up">
            <div className="inline-block px-4 py-1.5 rounded-full bg-amber-500/15 border border-amber-400/35 text-amber-300 text-sm font-extrabold">
              התמונה הגדולה • מה המטרה של בינה מלאכותית?
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3.5 text-3xl md:text-5xl font-black text-white leading-snug">
              <span>{firstAnimal.word}</span>
              <span>{chaseVerb.word}</span>
              <span>אחרי</span>
              <span>{secondAnimal.word}</span>
              <span className="text-amber-300 underline decoration-amber-400/60 underline-offset-8">
                {pronounToken.word}
              </span>
              <span>{returnVerb.word}</span>
              <span>אל</span>
              <span className="inline-flex items-center justify-center w-20 h-16 rounded-2xl border-4 border-dashed border-amber-400 bg-amber-500/15 text-amber-300 animate-pulse">
                ?
              </span>
            </div>

            <p className="text-base md:text-xl text-slate-300 font-medium max-w-3xl mx-auto leading-relaxed">
              כל המטרה היא <strong className="text-white">למצוא את המילה הבאה</strong> — אבל יש בעיה אחת: <span className="text-violet-300 font-black">המחשב לא מבין מילים, הוא מבין רק מספרים!</span>
            </p>

            {/* Two-Part Big Framing: Part A (Words -> Numbers) | Part B (Find Next Number -> Word) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-4xl mx-auto text-right">
              <div className="p-4 rounded-3xl bg-violet-950/35 border-2 border-violet-400/45 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-violet-500/25 border border-violet-400/50 text-violet-200 text-xs font-extrabold">
                    חלק א׳ • שלבים 1–2
                  </span>
                  <span className="text-xs font-bold text-slate-400">המחשב מבין רק מספרים</span>
                </div>
                <div className="text-base md:text-lg font-black text-white">
                  איך מייצגים מילים במספרים שהמחשב יבין?
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                  <span className="px-2.5 py-1 rounded-xl bg-violet-500/20 text-violet-200">1. תרגום למספרים</span>
                  <span className="text-slate-500">←</span>
                  <span className="px-2.5 py-1 rounded-xl bg-emerald-500/20 text-emerald-200">2. משמעות במספרים (אזורים)</span>
                </div>
              </div>

              <div className="p-4 rounded-3xl bg-amber-950/30 border-2 border-amber-400/45 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-500/25 border border-amber-400/50 text-amber-200 text-xs font-extrabold">
                    חלק ב׳ • שלבים 3–4
                  </span>
                  <span className="text-xs font-bold text-slate-400">ממספרים חזרה למילה</span>
                </div>
                <div className="text-base md:text-lg font-black text-white">
                  איך מגלים את המספר הבא (שהופך למילה הבאה)?
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                  <span className="px-2.5 py-1 rounded-xl bg-amber-500/20 text-amber-200">3. מחברים לסיפור</span>
                  <span className="text-slate-500">←</span>
                  <span className="px-2.5 py-1 rounded-xl bg-cyan-500/20 text-cyan-200">4. המספר הבא ← המילה הבאה!</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* BEAT 1: STEP 1 — TRANSLATE TO NUMBERS */}
        {beat === 1 && (
          <div key="b1" className="w-full max-w-5xl text-center space-y-6 animate-slide-up">
            <div className="inline-block px-4 py-1.5 rounded-full bg-violet-500/20 border border-violet-400/40 text-violet-200 text-sm font-extrabold">
              חלק א׳: המחשב מבין רק מספרים • שלב 1 — תרגום למספרים
            </div>

            <div className="grid grid-cols-7 gap-2.5 md:gap-4 max-w-4xl mx-auto">
              {sentenceTokens.map((t, i) => (
                <div
                  key={`${t.word}-${i}`}
                  className="space-y-2.5 animate-slide-up"
                  style={{ animationDelay: `${i * 55}ms` }}
                >
                  <div className="py-3 px-2 rounded-2xl bg-slate-800/90 border border-slate-700 text-lg md:text-2xl font-black text-white">
                    {t.word}
                  </div>
                  <div className="text-xl text-violet-400 font-black">↓</div>
                  <div className="py-4 px-2 rounded-2xl bg-gradient-to-b from-violet-600/35 to-violet-950/75 border-2 border-violet-400 text-xl md:text-3xl font-mono font-black text-violet-200 shadow-lg">
                    {t.num}
                  </div>
                </div>
              ))}
            </div>

            <p className="text-lg md:text-2xl text-slate-200 font-semibold max-w-3xl mx-auto">
              מחשב לא מבין אותיות ומילים — דבר ראשון הוא מתרגם כל חתיכת מילה <span className="text-violet-300 font-black">למספר</span>.
            </p>
          </div>
        )}

        {/* BEAT 2: STEP 2 — WHAT EACH NUMBER MEANS (MAP OF IDEA ZONES!) */}
        {beat === 2 && (
          <div key="b2" className="w-full max-w-5xl text-center space-y-4 animate-slide-up">
            <div className="inline-block px-4 py-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-sm font-extrabold">
              חלק א׳: המחשב מבין רק מספרים • שלב 2 — משמעות במספרים (אזורים של רעיונות)
            </div>

            {/* Visual Map Canvas with 3 Organic Idea Clouds / Regions */}
            <div
              className="relative w-full max-w-5xl mx-auto rounded-[2rem] bg-slate-950/85 border border-slate-800 px-5 py-5 overflow-hidden shadow-inner"
              style={{
                backgroundImage:
                  'radial-gradient(circle at 1px 1px, rgba(148,163,184,0.14) 1px, transparent 0)',
                backgroundSize: '26px 26px',
              }}
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
                {/* Zone 1: Animals Cloud */}
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playPop();
                    setActiveZone('animals');
                  }}
                  className={`text-right p-5 rounded-[2.5rem] transition-all cursor-pointer flex flex-col justify-between ${
                    activeZone === 'animals'
                      ? 'bg-emerald-500/18 border-2 border-emerald-400 shadow-[0_0_35px_rgba(16,185,129,0.22)] scale-[1.02]'
                      : 'bg-emerald-950/30 border-2 border-dashed border-emerald-500/45 hover:border-emerald-400/75'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-extrabold">
                      <PawPrint className="w-3.5 h-3.5" />
                      <span>אזור החיות והחצר</span>
                    </div>
                    <div className="flex flex-col gap-2">
                      <span className="inline-flex items-center justify-between px-3.5 py-2 rounded-2xl bg-emerald-500/30 border-2 border-emerald-300 text-white font-black text-base shadow">
                        <span>208 = החתולה</span>
                        <span className="px-2 py-0.5 rounded-full bg-pink-500/30 border border-pink-300/50 text-pink-100 text-[11px]">
                          נקבה
                        </span>
                      </span>
                      <span className="inline-flex items-center justify-between px-3.5 py-2 rounded-2xl bg-emerald-500/30 border-2 border-emerald-300 text-white font-black text-base shadow">
                        <span>204 = הכלב</span>
                        <span className="px-2 py-0.5 rounded-full bg-sky-500/30 border border-sky-300/50 text-sky-100 text-[11px]">
                          זכר
                        </span>
                      </span>
                    </div>
                  </div>
                  <div className="pt-3 space-y-1.5">
                    <div className="text-[11px] font-bold text-emerald-200/80">שכנים קרובים באותו אזור:</div>
                    <div className="flex flex-wrap gap-1.5 text-xs font-bold text-emerald-100/90">
                      <span className="px-2.5 py-1 rounded-full bg-emerald-950/90 border border-emerald-500/30">עץ</span>
                      <span className="px-2.5 py-1 rounded-full bg-emerald-950/90 border border-emerald-500/30">מלונה</span>
                      <span className="px-2.5 py-1 rounded-full bg-emerald-950/90 border border-emerald-500/30">פרווה</span>
                      <span className="px-2.5 py-1 rounded-full bg-emerald-950/90 border border-emerald-500/30">זנב</span>
                    </div>
                  </div>
                </button>

                {/* Zone 2: Chase & Return Motion Cloud */}
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playPop();
                    setActiveZone('chase');
                  }}
                  className={`text-right p-5 rounded-[2.5rem] transition-all cursor-pointer flex flex-col justify-between ${
                    activeZone === 'chase'
                      ? 'bg-amber-500/18 border-2 border-amber-400 shadow-[0_0_35px_rgba(245,158,11,0.22)] scale-[1.02]'
                      : 'bg-amber-950/30 border-2 border-dashed border-amber-500/45 hover:border-amber-400/75'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 text-xs font-extrabold">
                      <Flame className="w-3.5 h-3.5" />
                      <span>אזור המרדף והתנועה</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <span className="px-3.5 py-2 rounded-2xl bg-amber-500/30 border-2 border-amber-300 text-white font-black text-base shadow">
                        {chaseVerb.num} = {chaseVerb.word}
                      </span>
                      <span className="px-3.5 py-2 rounded-2xl bg-amber-500/30 border-2 border-amber-300 text-white font-black text-base shadow">
                        {returnVerb.num} = {returnVerb.word}
                      </span>
                    </div>
                  </div>
                  <div className="pt-3 space-y-1.5">
                    <div className="text-[11px] font-bold text-amber-200/80">שכנים קרובים באותו אזור:</div>
                    <div className="flex flex-wrap gap-1.5 text-xs font-bold text-amber-100/90">
                      <span className="px-2.5 py-1 rounded-full bg-amber-950/90 border border-amber-500/30">ריצה</span>
                      <span className="px-2.5 py-1 rounded-full bg-amber-950/90 border border-amber-500/30">הביתה</span>
                      <span className="px-2.5 py-1 rounded-full bg-amber-950/90 border border-amber-500/30">מחבוא</span>
                    </div>
                  </div>
                </button>

                {/* Zone 3: Pointer Words ("והוא" / "והיא") Cloud */}
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playPop();
                    setActiveZone('pointer');
                  }}
                  className={`text-right p-5 rounded-[2.5rem] transition-all cursor-pointer flex flex-col justify-between ${
                    activeZone === 'pointer'
                      ? 'bg-cyan-500/18 border-2 border-cyan-400 shadow-[0_0_35px_rgba(34,211,238,0.22)] scale-[1.02]'
                      : 'bg-cyan-950/30 border-2 border-dashed border-cyan-500/45 hover:border-cyan-400/75'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-300 text-xs font-extrabold">
                      <Compass className="w-3.5 h-3.5" />
                      <span>אזור מילות ההצבעה</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-cyan-500/30 border-2 border-cyan-300 text-white font-black text-base shadow">
                        <span>14 = והוא (זכר)</span>
                        <HelpCircle className="w-4 h-4 text-cyan-200" />
                      </span>
                      <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-pink-500/25 border border-pink-300/60 text-pink-100 font-black text-base">
                        <span>15 = והיא (נקבה)</span>
                      </span>
                    </div>
                  </div>
                  <div className="pt-3 text-xs font-semibold text-cyan-200/90 leading-relaxed">
                    <strong>"והוא"</strong> או <strong>"והיא"</strong> מצביעים על דמות במשפט — אבל צריך לחבר את המשפט כדי לגלות על מי!
                  </div>
                </button>
              </div>
            </div>

            <p className="text-base md:text-xl text-slate-200 font-semibold max-w-4xl mx-auto">
              כל מספר שייך ל<span className="text-emerald-300 font-black">אזור של דברים קרובים</span> (כולל תכונות כמו זכר ונקבה).
              <span className="text-amber-300 font-bold"> עכשיו נחבר הכול לסיפור אחד!</span>
            </p>
          </div>
        )}

        {/* BEAT 3: STEP 3 — CONNECTING INTO ONE STORY (Gender flip "והוא" <-> "והיא" + Animal order swap!) */}
        {beat === 3 && (
          <div key="b3" className="w-full max-w-5xl text-center space-y-3 animate-slide-up">
            {/* Interactive Controls Row */}
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <span className="px-3.5 py-1.5 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-200 text-xs md:text-sm font-extrabold">
                חלק ב׳: מגלים את המספר הבא • שלב 3 — מחברים לסיפור אחד!
              </span>

              <button
                onClick={toggleGender}
                className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-l from-amber-400 to-pink-400 hover:from-amber-300 hover:to-pink-300 text-slate-950 font-black text-xs md:text-sm shadow-lg transition hover:scale-105 cursor-pointer"
              >
                <ArrowLeftRight className="w-4 h-4" />
                <span>
                  החליפו זכר/נקבה: {pronounIsFem ? '"והיא חזרה" ← "והוא חזר"' : '"והוא חזר" ← "והיא חזרה"'}
                </span>
              </button>

              <button
                onClick={toggleAnimalsOrder}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-slate-800 hover:bg-slate-700 border border-cyan-400/50 text-cyan-200 font-extrabold text-xs transition hover:scale-105 cursor-pointer"
              >
                <ArrowLeftRight className="w-3.5 h-3.5" />
                <span>החליפו סדר חיות</span>
              </button>
            </div>

            {/* Single-Line Sentence with Dynamic Pixel-Measured SVG Arc! */}
            <div
              ref={sentenceBoxRef}
              className="relative px-4 md:px-6 pt-16 pb-4 rounded-3xl bg-slate-900/90 border border-slate-700 max-w-4xl mx-auto overflow-hidden"
            >
              {/* Measured Animated SVG Connection Arc */}
              <svg
                width={arcCoords.width}
                height={68}
                viewBox={`0 0 ${arcCoords.width} 68`}
                className="absolute top-1 left-0 w-full h-[68px] pointer-events-none overflow-visible"
              >
                <defs>
                  <linearGradient id="dynamicPronounArc" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#fbbf24" />
                    <stop offset="100%" stopColor="#34d399" />
                  </linearGradient>
                  <marker
                    id="s2ArrowHead"
                    viewBox="0 0 10 10"
                    refX="7.5"
                    refY="5"
                    markerWidth="6"
                    markerHeight="6"
                    orient="auto"
                    markerUnits="strokeWidth"
                  >
                    <path d="M 1 1.5 L 8.5 5 L 1 8.5 L 2.8 5 Z" fill="#34d399" />
                  </marker>
                </defs>

                {spanPx > 10 && (
                  <>
                    <path
                      d={`M ${arcCoords.startX} ${baseY} Q ${midX} ${peakControlY} ${arcCoords.endX} ${baseY - 4}`}
                      fill="none"
                      stroke="url(#dynamicPronounArc)"
                      strokeWidth="4"
                      strokeDasharray="8 5"
                      strokeLinecap="round"
                      markerEnd="url(#s2ArrowHead)"
                    />
                    {/* Origin dot on "והוא" / "והיא" */}
                    <circle cx={arcCoords.startX} cy={baseY} r="4.5" fill="#fbbf24" />
                    <text
                      x={midX}
                      y={labelY}
                      textAnchor="middle"
                      fill={isLongJump ? '#fde68a' : '#6ee7b7'}
                      fontSize="13"
                      fontWeight="800"
                    >
                      {isLongJump
                        ? `החץ דילג מעל "${secondAnimal.word}" ומצא את "${firstAnimal.word}" (${firstAnimal.gender})!`
                        : `החץ חיבר את "${pronounToken.word}" אל "${secondAnimal.word}" (${secondAnimal.gender})!`}
                    </text>
                  </>
                )}
              </svg>

              {/* Sentence Tokens Row */}
              <div className="flex flex-wrap items-start justify-center gap-2 md:gap-3 text-2xl md:text-3xl font-black text-white">
                {/* 1st Animal (Chaser) */}
                <div ref={firstAnimalRef} className="flex flex-col items-center gap-1">
                  <span
                    className={`px-3.5 py-1.5 rounded-xl transition-all duration-300 ${
                      targetsFirstAnimal
                        ? 'bg-emerald-500/28 border-2 border-emerald-400 text-emerald-200 shadow-[0_0_22px_rgba(16,185,129,0.35)] scale-105'
                        : 'bg-slate-800/90 border border-slate-600 text-slate-300'
                    }`}
                  >
                    {firstAnimal.word}
                  </span>
                  <span
                    className={`text-[11px] font-extrabold px-2 py-0.5 rounded-full ${
                      targetsFirstAnimal
                        ? 'bg-emerald-500/25 text-emerald-300'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {firstAnimal.gender} {targetsFirstAnimal ? '• מתאים!' : ''}
                  </span>
                </div>

                <span className="py-1.5 text-slate-200">{chaseVerb.word} אחרי</span>

                {/* 2nd Animal (Chased) */}
                <div ref={secondAnimalRef} className="flex flex-col items-center gap-1">
                  <span
                    className={`px-3.5 py-1.5 rounded-xl transition-all duration-300 ${
                      !targetsFirstAnimal
                        ? 'bg-emerald-500/28 border-2 border-emerald-400 text-emerald-200 shadow-[0_0_22px_rgba(16,185,129,0.35)] scale-105'
                        : 'bg-slate-800/90 border border-rose-500/40 text-slate-400'
                    }`}
                  >
                    {secondAnimal.word}
                  </span>
                  <span
                    className={`text-[11px] font-extrabold px-2 py-0.5 rounded-full ${
                      !targetsFirstAnimal
                        ? 'bg-emerald-500/25 text-emerald-300'
                        : 'bg-rose-950/80 text-rose-300'
                    }`}
                  >
                    {secondAnimal.gender} {!targetsFirstAnimal ? '• מתאים!' : '• לא מתאים'}
                  </span>
                </div>

                {/* Pronoun ("והוא" / "והיא") */}
                <div ref={pronounRef} className="flex flex-col items-center gap-1">
                  <button
                    type="button"
                    onClick={toggleGender}
                    title="לחצו להחלפה בין והוא ל-והיא!"
                    className="px-3.5 py-1.5 rounded-xl bg-amber-500/25 hover:bg-amber-500/35 border-2 border-amber-400 text-amber-200 shadow-[0_0_18px_rgba(245,158,11,0.28)] transition cursor-pointer"
                  >
                    {pronounToken.word}
                  </button>
                  <span className="text-[11px] font-extrabold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300">
                    {pronounIsFem ? 'מחפשת נקבה' : 'מחפש זכר'}
                  </span>
                </div>

                <span className="py-1.5 text-slate-200">{returnVerb.word} אל...</span>
              </div>
            </div>

            {/* 3 Competing Stories — showing WHY gender arrow & word order select THE true story */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 max-w-5xl mx-auto text-right">
              <div className="p-3.5 rounded-2xl bg-slate-900/65 border border-rose-500/30 space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-rose-400">
                  <XCircle className="w-4 h-4 shrink-0" />
                  <span>טעות בחץ — נפסל!</span>
                </div>
                <div className="text-sm font-bold text-slate-200">
                  {targetsFirstAnimal
                    ? `"אולי החץ מצביע על ${secondAnimal.word}?"`
                    : `"אולי החץ מצביע על ${firstAnimal.word}?"`}
                </div>
                <div className="text-xs text-slate-400 leading-relaxed">
                  {targetsFirstAnimal ? (
                    <>
                      למרות ש<strong>"{secondAnimal.word}"</strong> ממש ליד "{pronounToken.word}" — המין ({secondAnimal.gender}) לא מתאים, ולכן <strong>החץ מדלג מעליו לתחילת המשפט!</strong>
                    </>
                  ) : (
                    <>
                      המילה <strong>"{pronounToken.word}"</strong> מחפשת {secondAnimal.gender}, ולכן החץ מצביע על <strong>"{secondAnimal.word}"</strong> ולא על "{firstAnimal.word}".
                    </>
                  )}
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-900/65 border border-rose-500/30 space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-rose-400">
                  <XCircle className="w-4 h-4 shrink-0" />
                  <span>טעות בסדר המילים — נפסל!</span>
                </div>
                <div className="text-sm font-bold text-slate-200">
                  {chaserIsCat ? '"הכלב רדף אחרי החתולה"' : '"החתולה רדפה אחרי הכלב"'}
                </div>
                <div className="text-xs text-slate-400 leading-relaxed">
                  אותן מילים מאזור החיות — אבל <strong className="text-slate-200">סדר המילים</strong> במשפט אומר בדיוק הפוך!
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-emerald-950/60 border-2 border-emerald-400 shadow-xl space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-emerald-300">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>הסיפור הנכון שהמכונה הבינה!</span>
                </div>
                <div className="text-sm md:text-base font-black text-white leading-snug">
                  {pronounIsFem
                    ? `${firstAnimal.word} ${chaseVerb.word} ← ובסוף החתולה ("והיא") חזרה למקום שלה!`
                    : `${firstAnimal.word} ${chaseVerb.word} ← ובסוף הכלב ("והוא") חזר למקום שלו!`}
                </div>
                <div className="text-xs text-emerald-200/90">
                  שינוי המילה מ-"והוא" ל-"והיא" הזיז את החץ ושינה את כל הסיפור!
                </div>
              </div>
            </div>
          </div>
        )}

        {/* BEAT 4: STEP 4 — GIVEN THE PREVIOUS 3 STEPS, CHOOSE THE NEXT WORD! */}
        {beat === 4 && (
          <div key="b4" className="w-full max-w-4xl text-center space-y-4 animate-slide-up">
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <span className="px-4 py-1.5 rounded-full bg-cyan-500/20 border border-cyan-400/40 text-cyan-200 text-sm font-extrabold">
                חלק ב׳: מגלים את המספר הבא • שלב 4 — בוחרים מספר ← ומתרגמים חזרה למילה!
              </span>
              <button
                onClick={toggleGender}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gradient-to-l from-amber-400 to-pink-400 hover:from-amber-300 hover:to-pink-300 text-slate-950 font-black text-xs transition cursor-pointer"
              >
                <ArrowLeftRight className="w-3.5 h-3.5" />
                <span>
                  נסו להחליף: {pronounIsFem ? '"והיא חזרה" ← "והוא חזר"' : '"והוא חזר" ← "והיא חזרה"'}
                </span>
              </button>
            </div>

            {/* 3-Step Summary Feeding Into the Final Decision */}
            <div className="flex flex-wrap items-center justify-center gap-2 text-xs md:text-sm font-bold">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-violet-500/20 border border-violet-400/40 text-violet-200">
                <Check className="w-3.5 h-3.5 text-violet-300" />
                <span>1. המספרים נקראו</span>
              </span>
              <span className="text-slate-500">+</span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-200">
                <Check className="w-3.5 h-3.5 text-emerald-300" />
                <span>2. אזורי חיות + זכר/נקבה</span>
              </span>
              <span className="text-slate-500">+</span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/25 border border-amber-400/60 text-amber-200">
                <Check className="w-3.5 h-3.5 text-amber-300" />
                <span>
                  3. החץ מצביע על: {pronounIsFem ? 'החתולה ("והיא" חזרה!)' : 'הכלב ("והוא" חזר!)'}
                </span>
              </span>
            </div>

            {/* Probability Bars */}
            <div className="p-5 rounded-3xl bg-slate-900/90 border border-slate-700 space-y-3 text-right shadow-2xl">
              {(pronounIsFem
                ? [
                    { word: 'העץ', kind: 'tree', pct: 68, win: true, why: 'החתולה חוזרת לעץ שלה!' },
                    { word: 'הגג', kind: 'none', pct: 24, win: false, why: '' },
                    { word: 'המלונה', kind: 'home', pct: 7, win: false, why: 'זה הבית של הכלב, לא שלה...' },
                    { word: 'גלידה', kind: 'none', pct: 1, win: false, why: 'לא קשור לאזורים' },
                  ]
                : [
                    { word: 'המלונה', kind: 'home', pct: 69, win: true, why: 'הכלב חוזר למלונה שלו!' },
                    { word: 'החצר', kind: 'none', pct: 23, win: false, why: '' },
                    { word: 'העץ', kind: 'tree', pct: 7, win: false, why: 'כלב לא גר על עץ...' },
                    { word: 'גלידה', kind: 'none', pct: 1, win: false, why: 'לא קשור לאזורים' },
                  ]
              ).map((item) => (
                <div key={item.word} className="flex items-center gap-3">
                  <div
                    className={`w-32 inline-flex items-center gap-2 text-lg md:text-2xl font-black ${
                      item.win ? 'text-emerald-300' : 'text-slate-300'
                    }`}
                  >
                    {item.kind === 'tree' && <TreePine className="w-5 h-5 text-emerald-400 shrink-0" />}
                    {item.kind === 'home' && <Home className="w-5 h-5 text-amber-400 shrink-0" />}
                    <span>{item.word}</span>
                  </div>
                  <div className="relative flex-1 h-9 rounded-2xl bg-slate-950 border border-slate-800 p-1 overflow-hidden flex items-center">
                    <div
                      className={`h-full rounded-xl transition-all duration-500 ${
                        item.win ? 'bg-gradient-to-l from-emerald-400 to-cyan-400 shadow-lg' : 'bg-slate-700'
                      }`}
                      style={{ width: `${Math.max(3, item.pct)}%` }}
                    />
                    {item.why && (
                      <span
                        className={`absolute left-3 text-xs font-extrabold ${
                          item.win ? 'text-emerald-200' : 'text-slate-500'
                        }`}
                      >
                        {item.why}
                      </span>
                    )}
                  </div>
                  <div
                    className={`w-14 text-left font-mono text-lg font-black ${
                      item.win ? 'text-emerald-300' : 'text-slate-400'
                    }`}
                  >
                    {item.pct}%
                  </div>
                </div>
              ))}
            </div>

            <p className="text-base md:text-xl text-slate-200 font-semibold">
              המכונה בוחרת את <strong>המספר המנצח</strong> (<span dir="ltr" className="inline-block font-mono text-cyan-300">{pronounIsFem ? '#412' : '#418'}</span>) ומתרגמת אותו חזרה למילה:{' '}
              <span className="text-emerald-300 font-black">
                "{fullSentencePrefix} {pronounIsFem ? 'העץ!' : 'המלונה!'}"
              </span>
            </p>
          </div>
        )}

        {/* BEAT 5: HOW DOES IT LEARN ALL THIS? -> Connects to Training & Mystery Guests */}
        {beat === 5 && (
          <div key="b5" className="w-full max-w-4xl text-center space-y-6 animate-slide-up">
            <div className="inline-flex flex-wrap items-center justify-center gap-2 px-4 py-2 rounded-full bg-slate-900 border border-slate-700 text-xs md:text-sm font-bold text-slate-200">
              <span className="px-2 py-0.5 rounded-full bg-violet-500/20 text-violet-200 text-[11px]">חלק א׳ (מילים ← מספרים):</span>
              <span className="text-violet-300">1. מספרים</span>
              <span className="text-slate-600">←</span>
              <span className="text-emerald-300">2. אזורי רעיונות</span>
              <span className="text-slate-700 mx-1">|</span>
              <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-200 text-[11px]">חלק ב׳ (המספר הבא ← מילה):</span>
              <span className="text-amber-300">3. חיבור לסיפור</span>
              <span className="text-slate-600">←</span>
              <span className="text-cyan-300">4. בחירת המילה</span>
            </div>

            <h3 className="text-3xl md:text-5xl font-black text-amber-300 leading-tight">
              אבל מאיפה המכונה בכלל יודעת
              <br />
              שחתולה חוזרת לעץ וכלב חוזר למלונה?!
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 max-w-3xl mx-auto text-right">
              <div className="p-5 rounded-3xl bg-rose-950/40 border-2 border-rose-400/50 space-y-2">
                <div className="inline-flex items-center gap-2 text-lg font-black text-rose-200">
                  <Sparkles className="w-5 h-5 text-rose-300" />
                  <span>מכונה חדשה (לפני אימון):</span>
                </div>
                <div className="text-lg font-bold text-white">
                  "החתולה רדפה אחרי הכלב והוא חזר אל קזפ..."
                </div>
                <div className="text-xs text-rose-200/80 leading-relaxed">
                  לא מכירה אזורים ולא יודעת לחבר חצים — <strong>ולכן היא פשוט מנחשת אותיות אקראיות!</strong>
                </div>
              </div>

              <div className="p-5 rounded-3xl bg-emerald-950/40 border-2 border-emerald-400/50 space-y-2">
                <div className="inline-flex items-center gap-2 text-lg font-black text-emerald-200">
                  <BookOpen className="w-5 h-5 text-emerald-300" />
                  <span>אחרי קריאה של אלפי משפטים:</span>
                </div>
                <div className="text-lg font-bold text-white">
                  היא בונה את האזורים ולומדת לבד לאן לחבר כל חץ!
                </div>
                <div className="text-xs text-emerald-200/80 leading-relaxed">
                  בשקפים הבאים ניכנס לכל אחד מ-4 השלבים — ונראה איך המכונה בונה את ההבנה הזו מאפס!
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Story Navigation */}
      <div className="flex items-center justify-between gap-4 pt-2 border-t border-slate-800/70 z-10">
        <button
          onClick={() => {
            if (beat > 0) {
              soundEngine.playPop();
              setBeat((b) => b - 1);
            }
          }}
          disabled={beat === 0}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-slate-800/80 hover:bg-slate-700 disabled:opacity-25 text-slate-200 text-sm font-bold border border-slate-700 transition cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
          <span>שלב קודם</span>
        </button>

        <span className="text-xs font-mono text-slate-400">
          תמונה גדולה: {beat + 1} / {BEATS.length} (רווח או חץ שמאלה להמשך)
        </span>

        {beat < BEATS.length - 1 ? (
          <button
            onClick={() => {
              soundEngine.playPop();
              setBeat((b) => b + 1);
            }}
            className="inline-flex items-center gap-2 px-7 py-2.5 rounded-2xl bg-gradient-to-l from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black text-base shadow-xl shadow-amber-950/50 transition hover:scale-105 cursor-pointer"
          >
            <span>השלב הבא</span>
            <ChevronLeft className="w-5 h-5" />
          </button>
        ) : (
          <button
            onClick={() => window.dispatchEvent(new CustomEvent('llm-next-slide'))}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-l from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 font-black text-sm shadow-lg transition hover:scale-105 cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>עכשיו נצלול לשלב 1! (לשקף הבא)</span>
            <ArrowLeft className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};
