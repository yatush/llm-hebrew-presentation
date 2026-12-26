import React from 'react';
import { BookOpen, Cpu, EyeOff, RefreshCw, Sparkles, Zap } from 'lucide-react';
import { HP_TRAIN_META } from '../data/harryPotterCorpusData';

export const Slide09LabPrep: React.FC = () => {
  return (
    <div className="w-full h-full min-h-[520px] flex flex-col justify-between rounded-[2rem] bg-gradient-to-b from-slate-900/85 via-slate-950/92 to-slate-950/96 border border-emerald-500/35 shadow-2xl px-6 md:px-10 py-4 relative overflow-hidden">
      {/* Top Badge */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-xs font-extrabold">
          חלק 3 • הכנה למעבדה החיה (הארי פוטר!)
        </span>
        <span className="px-3 py-1 rounded-full bg-slate-900 border border-slate-700 text-cyan-300 text-xs font-extrabold">
          100% אימון אמיתי חי בדפדפן — בלי תוצאות מוקלטות מראש!
        </span>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col justify-center space-y-3.5 max-w-5xl mx-auto w-full py-1 animate-slide-up">
        <div className="text-center space-y-1">
          <h2 className="text-2xl md:text-3xl font-black text-white leading-tight">
            איך נאמן עכשיו <span className="text-emerald-300">מודל אמיתי</span> על עולם הארי פוטר?
          </h2>
          <p className="text-xs md:text-sm text-slate-300 font-bold">
            אותה שיטה בדיוק כמו ChatGPT ו-Gemini — רק בקנה מידה שרץ תוך שניות על המחשב בכיתה!
          </p>
        </div>

        {/* 3-Step Pipeline: Wikipedia -> Hide a Word -> Repeat! */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-right">
          <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-cyan-500/35 space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-cyan-300 px-2.5 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-400/35">
              <BookOpen className="w-3.5 h-3.5" />
              <span>1. אוספים טקסט (מוויקיפדיה)</span>
            </div>
            <p className="text-xs md:text-sm text-slate-200 leading-snug">
              לקחנו טקסטים בעברית על עולם הארי פוטר —{' '}
              <strong className="text-white">{HP_TRAIN_META.sentences.toLocaleString()} משפטים</strong> עם{' '}
              <strong className="text-cyan-300">{HP_TRAIN_META.vocabSize} מילים ודמויות</strong> (הארי, וולדמורט, גריפינדור, שרביט, אבא/אמא...).
            </p>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-amber-500/35 space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-amber-300 px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/35">
              <EyeOff className="w-3.5 h-3.5" />
              <span>2. מסתירים כל פעם מילה!</span>
            </div>
            <p className="text-xs md:text-sm text-slate-200 leading-snug">
              מסתירים מילה במשפט (למשל:{' '}
              <strong className="text-amber-200">"הארי חבש מצנפת ונשלח לבית [???]"</strong>) ומכריחים את המחשב לנחש אותה!
            </p>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-emerald-500/35 space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-300 px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/35">
              <RefreshCw className="w-3.5 h-3.5" />
              <span>3. טועים, מתקנים וחוזרים!</span>
            </div>
            <p className="text-xs md:text-sm text-slate-200 leading-snug">
              מתחילים מ<strong className="text-rose-300">מספרים אקראיים לגמרי</strong> (אפס ידע!), מודדים את הטעות ומזיזים את המשקולות — מאות אלפי פעמים!
            </p>
          </div>
        </div>

        {/* Real Numbers: Our Classroom Lab vs Giant LLMs */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-right">
          {/* Our Live Browser Models */}
          <div className="p-4 rounded-3xl bg-gradient-to-b from-emerald-950/55 to-slate-900/95 border-2 border-emerald-400/50 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-300">
                <Zap className="w-4 h-4" />
                <span>המספרים האמיתיים שנריץ עכשיו בדפדפן!</span>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-200 text-[11px] font-black">
                ~2 שניות על המחשב הזה
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-2.5 rounded-xl bg-slate-950/85 border border-emerald-500/30 space-y-0.5">
                <div className="text-[11px] font-extrabold text-cyan-300">ניסוי 1: מרחב מילים (24 ממדים)</div>
                <div className="font-mono font-black text-white text-sm">13,824 משקולות</div>
                <div className="text-[11px] text-slate-300">
                  חלון הקשר: <strong className="text-cyan-200">±6 מילים</strong> • ≈ <strong className="text-emerald-300">20 מיליון פעולות</strong>
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-950/85 border border-emerald-500/30 space-y-0.5">
                <div className="text-[11px] font-extrabold text-amber-300">ניסוי 2: Transformer (3 קומות)</div>
                <div className="font-mono font-black text-white text-sm">9,570 משקולות</div>
                <div className="text-[11px] text-slate-300">
                  חלון הקשר: <strong className="text-amber-200">עד 10 מילים</strong> • ≈ <strong className="text-emerald-300">15 מיליון פעולות</strong>
                </div>
              </div>
            </div>

            <div className="text-xs font-black text-emerald-200 bg-emerald-500/10 border border-emerald-400/30 rounded-xl px-3 py-1.5 text-center">
              סה"כ כאן בכיתה: ~23,400 משקולות • ~35,000,000 פעולות כפל וחיבור!
            </div>
          </div>

          {/* ChatGPT / Gemini Scale */}
          <div className="p-4 rounded-3xl bg-gradient-to-b from-violet-950/45 to-slate-900/95 border border-violet-400/45 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-violet-300">
                <Cpu className="w-4 h-4" />
                <span>לעומת ChatGPT / Gemini האמיתיים</span>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-violet-500/20 text-violet-200 text-[11px] font-black">
                חודשים • אלפי NVIDIA
              </span>
            </div>

            <div className="space-y-1.5 text-xs text-slate-200">
              <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-slate-950/80 border border-slate-800">
                <span className="font-bold text-slate-400 shrink-0">חלון הקשר (Context Window):</span>
                <span className="font-black text-cyan-300">עד 1,000,000+ טוקנים (כל 7 ספרי הארי פוטר!)</span>
              </div>
              <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-slate-950/80 border border-slate-800">
                <span className="font-bold text-slate-400 shrink-0">משקולות (מספרים):</span>
                <span className="font-black text-amber-300">מאות מיליארדים (פי 10,000,000 יותר!)</span>
              </div>
              <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-slate-950/80 border border-slate-800">
                <span className="font-bold text-slate-400 shrink-0">פעולות חישוב:</span>
                <span className="font-black text-violet-300">מיליארדים של מיליארדים — אותו אלגוריתם!</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom CTA */}
      <div className="flex items-center justify-between gap-4 pt-1">
        <div className="text-xs md:text-sm font-bold text-slate-300">
          מוכנים לראות את המחשב מתחיל מאפס ומגלה לבד את עולם הארי פוטר?
        </div>
        <button
          onClick={() => window.dispatchEvent(new CustomEvent('llm-next-slide'))}
          className="inline-flex items-center gap-2 px-5 py-2 rounded-2xl bg-gradient-to-l from-emerald-400 to-cyan-400 hover:from-emerald-300 hover:to-cyan-300 text-slate-950 text-xs md:text-sm font-black shadow-lg transition hover:scale-105 cursor-pointer shrink-0"
        >
          <Sparkles className="w-4 h-4" />
          <span>קדימה לניסוי 1: אימון וקטורים חי! ←</span>
        </button>
      </div>
    </div>
  );
};
