import React, { useState } from 'react';
import { ArrowDown, ArrowLeft, Sparkles, Target, Wrench, GraduationCap } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';

type FocusId = 'goal' | 'read' | 'map' | 'context' | 'decide' | 'machine' | 'train';

const DETAILS: Record<FocusId, { icon: string; badge: string; title: string; text: string }> = {
  goal: {
    icon: '🎯',
    badge: 'המטרה של כל ה-AI (מבחוץ)',
    title: 'למצוא את המילה הבאה הכי הגיונית!',
    text: 'בינה מלאכותית לא שומרת תשובות מוכנות מראש. המטרה היחידה שלה היא לקחת משפט ולמצוא מה המילה הבאה — ואז את זו שאחריה, עד שנוצרת תשובה שלמה!',
  },
  read: {
    icon: '🔢',
    badge: 'בתוך המכונה — חלק א׳',
    title: 'איך מחשב בכלל קורא מילים?',
    text: 'מחשב מבין רק מספרים, אז הדבר הראשון שקורה בפנים הוא פירוק המשפט לחתיכות (טוקנים) ומתן מספר לכל חתיכה.',
  },
  map: {
    icon: '🗺️',
    badge: 'בתוך המכונה — חלק ב׳',
    title: 'קשרים בין רעיונות (מפה דו-ממדית)',
    text: 'המחשב ממקם כל חתיכה על מפת משמעות כך שדברים דומים גרים קרוב — ואפילו יודע לעשות חיבור והפרדה בין רעיונות!',
  },
  context: {
    icon: '🔦',
    badge: 'בתוך המכונה — חלק ג׳',
    title: 'להבין את ההקשר במשפט',
    text: 'המילים במשפט "מדברות" ביניהן כדי להבין למי הכוונה — למשל האם "הוא" מתכוון לילד או לתפוח.',
  },
  decide: {
    icon: '⚡',
    badge: 'בתוך המכונה — חלק ד׳',
    title: 'איך מוח דיגיטלי מקבל החלטות?',
    text: 'המחשב משלב המון רמזים קטנים ביחד (שכבות של "חוגות" שנדלקות) כדי להחליט מה הכי הגיוני להגיד עכשיו.',
  },
  machine: {
    icon: '🏭',
    badge: 'סוגרים את מכסה המנוע',
    title: 'המכונה השלמה בפעולה (טרנספורמר)',
    text: 'מחברים את ארבעת החלקים א׳–ד׳ לפס ייצור אחד שרץ עשרות פעמים ברצף כדי לדייק את המילה הבאה!',
  },
  train: {
    icon: '🎓',
    badge: 'הסוד: איך המכונה נהיית חכמה?',
    title: 'ללמוד מטעויות (אימון)',
    text: 'בהתחלה המכונה לא יודעת כלום ומדברת שטויות! רק כשהיא קוראת טקסטים, מנסה לנחש, טועה ומתקנת את החוגות שלה — היא לומדת שפה שלמה!',
  },
};

export const Slide02BigPicture: React.FC = () => {
  const [focus, setFocus] = useState<FocusId>('goal');
  const detail = DETAILS[focus];

  const pick = (id: FocusId) => {
    soundEngine.playPop();
    setFocus(id);
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-cyan-300">
            מבט-על לפני שפותחים את מכסה המנוע
          </span>
          <h2 className="text-3xl md:text-4xl font-black text-white mt-0.5">
            התמונה הגדולה: 3 דברים שמרכיבים בינה מלאכותית 🗺️
          </h2>
        </div>
        <span className="text-xs font-bold text-slate-300 px-3 py-1.5 rounded-xl bg-slate-800/80 border border-slate-700">
          לחצו על כל קופסה להצצה מהירה 👇
        </span>
      </div>

      {/* 3-Tier Visual Hierarchy: GOAL -> INSIDE THE MACHINE -> HOW IT LEARNS */}
      <div className="glass-card-bright rounded-3xl p-4 md:p-5 space-y-3 border-indigo-500/35 shadow-2xl">
        {/* TIER 1: THE GOAL */}
        <button
          onClick={() => pick('goal')}
          className={`w-full p-3.5 rounded-2xl border transition-all flex flex-wrap items-center justify-between gap-3 cursor-pointer ${
            focus === 'goal'
              ? 'bg-gradient-to-l from-amber-500/25 via-orange-500/15 to-cyan-500/20 border-amber-400 ring-2 ring-amber-300/60 shadow-lg'
              : 'bg-slate-900/85 border-amber-500/35 hover:border-amber-400/70'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/25 border border-amber-400/50 flex items-center justify-center text-amber-300 shrink-0">
              <Target className="w-5 h-5" />
            </div>
            <div className="text-right">
              <div className="text-[11px] font-extrabold text-amber-300">1. מה בכלל המטרה? (מבחוץ)</div>
              <div className="text-base md:text-lg font-black text-white">
                למצוא את המילה הבאה הכי הגיונית!
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs md:text-sm font-bold bg-slate-950/80 px-3.5 py-2 rounded-xl border border-slate-700">
            <span className="text-slate-300">"הלכתי לים ואכלתי..."</span>
            <ArrowLeft className="w-4 h-4 text-amber-400" />
            <span className="px-2 py-0.5 rounded-lg bg-violet-500/30 border border-violet-400/50 text-violet-200 font-mono">
              ⚙️ המכונה
            </span>
            <ArrowLeft className="w-4 h-4 text-emerald-400" />
            <span className="text-emerald-300 font-black">"גלידה!"</span>
          </div>
        </button>

        {/* Connector 1 -> 2 */}
        <div className="flex items-center justify-center gap-2 text-[11px] font-bold text-cyan-300">
          <ArrowDown className="w-4 h-4 animate-bounce" />
          <span>פותחים את מכסה המנוע! איך המכונה עושה את זה מבפנים?</span>
        </div>

        {/* TIER 2: INSIDE THE MACHINE (4 parts -> Whole Machine) */}
        <div className="p-3.5 rounded-2xl bg-slate-950/75 border border-violet-500/35 space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-extrabold text-violet-300">
              <Wrench className="w-4 h-4" />
              <span>2. בתוך המכונה — 4 שלבים שהמשפט עובר בכל ניחוש:</span>
            </div>
            <button
              onClick={() => pick('machine')}
              className={`px-3 py-1 rounded-xl text-[11px] font-extrabold border transition cursor-pointer ${
                focus === 'machine'
                  ? 'bg-pink-500 text-white border-pink-300'
                  : 'bg-pink-500/15 text-pink-200 border-pink-400/40 hover:bg-pink-500/25'
              }`}
            >
              🏭 רואים את הכול עובד יחד!
            </button>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
            {[
              { id: 'read' as FocusId, step: 'חלק א׳', icon: '🔢', title: 'תרגום למספרים', sub: 'איך מחשב קורא?' },
              { id: 'map' as FocusId, step: 'חלק ב׳', icon: '🗺️', title: 'קשרים בין רעיונות', sub: 'מפה דו-ממדית' },
              { id: 'context' as FocusId, step: 'חלק ג׳', icon: '🔦', title: 'להבין את ההקשר', sub: 'המילים מדברות ביניהן' },
              { id: 'decide' as FocusId, step: 'חלק ד׳', icon: '⚡', title: 'קבלת החלטה', sub: 'שילוב כל הרמזים' },
            ].map((part, idx) => (
              <div key={part.id} className="flex items-center gap-1.5">
                <button
                  onClick={() => pick(part.id)}
                  className={`flex-1 p-3 rounded-xl border text-right transition-all cursor-pointer ${
                    focus === part.id
                      ? 'bg-violet-600/35 border-cyan-300 ring-2 ring-cyan-300/50 scale-[1.02]'
                      : 'bg-slate-900/90 border-slate-700/80 hover:border-violet-400/60'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-bold text-cyan-300">{part.step}</span>
                    <span className="text-xl">{part.icon}</span>
                  </div>
                  <div className="font-extrabold text-sm text-white leading-tight">{part.title}</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">{part.sub}</div>
                </button>
                {idx < 3 && <ArrowLeft className="hidden lg:block w-3.5 h-3.5 text-slate-600 shrink-0" />}
              </div>
            ))}
          </div>
        </div>

        {/* Connector 2 -> 3 */}
        <div className="flex items-center justify-center gap-2 text-[11px] font-bold text-emerald-300">
          <ArrowDown className="w-4 h-4" />
          <span>אבל בהתחלה המכונה לא יודעת כלום! איך היא נהיית חכמה?</span>
        </div>

        {/* TIER 3: HOW IT LEARNS */}
        <button
          onClick={() => pick('train')}
          className={`w-full p-3.5 rounded-2xl border transition-all flex flex-wrap items-center justify-between gap-3 cursor-pointer ${
            focus === 'train'
              ? 'bg-gradient-to-l from-emerald-500/25 to-teal-500/20 border-emerald-400 ring-2 ring-emerald-300/60 shadow-lg'
              : 'bg-slate-900/85 border-emerald-500/35 hover:border-emerald-400/70'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/25 border border-emerald-400/50 flex items-center justify-center text-emerald-300 shrink-0">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div className="text-right">
              <div className="text-[11px] font-extrabold text-emerald-300">3. איך המכונה לומדת?</div>
              <div className="text-base md:text-lg font-black text-white">
                קוראת טקסטים, טועה, מתקנת את עצמה — ואז פותרים את התעלומה! 🎭
              </div>
            </div>
          </div>
          <span className="text-xs font-bold text-emerald-200 bg-emerald-950/70 px-3 py-1.5 rounded-xl border border-emerald-500/30">
            רעש מוחלט ← עברית שוטפת!
          </span>
        </button>

        {/* Live Spotlight Box */}
        <div className="p-4 rounded-2xl bg-slate-950/95 border border-slate-800 flex items-center gap-3.5">
          <span className="text-3xl shrink-0">{detail.icon}</span>
          <div className="flex-1">
            <div className="text-[11px] font-bold text-cyan-300">{detail.badge}</div>
            <div className="text-base font-black text-white">{detail.title}</div>
            <p className="text-xs md:text-sm text-slate-300 mt-0.5">{detail.text}</p>
          </div>
          <Sparkles className="w-5 h-5 text-amber-300 shrink-0 hidden sm:block" />
        </div>
      </div>
    </div>
  );
};
