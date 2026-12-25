import React, { useState } from 'react';
import { Map, ArrowLeft, Sparkles, Compass } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';

const PIPELINE_STEPS = [
  {
    num: 1,
    icon: '💬',
    title: 'מציאת המילה הבאה',
    role: 'הרעיון המרכזי',
    summary: 'בינה מלאכותית לא "יודעת" תשובות בעל פה — היא פשוט מנסה למצוא מה המילה הבאה הכי הגיונית, מילה אחת בכל פעם.',
    color: 'from-cyan-500/30 to-cyan-950/60 border-cyan-400/50',
  },
  {
    num: 2,
    icon: '🔢',
    title: 'איך מחשב קורא מילים?',
    role: 'שלב 1: תרגום למספרים',
    summary: 'מחשב לא יודע לקרוא עברית כמונו — הוא מבין רק מספרים! אז קודם כל מפרקים את המשפט לחתיכות ונותנים לכל חתיכה מספר.',
    color: 'from-violet-500/30 to-violet-950/60 border-violet-400/50',
  },
  {
    num: 3,
    icon: '🗺️',
    title: 'קשרים בין רעיונות',
    role: 'שלב 2: משמעות',
    summary: 'איך מחשב יודע ש"כלב" דומה ל"חתול" ו"פיצה" דומה ל"גלידה"? הוא שם רעיונות דומים קרוב אחד לשני על מפה!',
    color: 'from-emerald-500/30 to-emerald-950/60 border-emerald-400/50',
  },
  {
    num: 4,
    icon: '🔦',
    title: 'להבין את ההקשר',
    role: 'שלב 3: לחבר חוטים',
    summary: 'המילים במשפט "מדברות" ביניהן כדי להבין את הכוונה — למשל, למי שייכת המילה "הוא" בתוך משפט ארוך.',
    color: 'from-amber-500/30 to-amber-950/60 border-amber-400/50',
  },
  {
    num: 5,
    icon: '⚡',
    title: 'איך מקבלים החלטות?',
    role: 'שלב 4: חשיבה',
    summary: 'המחשב משלב המון רמזים קטנים ביחד (כמו שמש, גשם וחברים) כדי להחליט מה הכי הגיוני להגיד עכשיו.',
    color: 'from-sky-500/30 to-sky-950/60 border-sky-400/50',
  },
  {
    num: 6,
    icon: '🏭',
    title: 'איך הכול מתחבר?',
    role: 'שלב 5: המכונה השלמה',
    summary: 'מחברים את כל השלבים שראינו לפס ייצור אחד חכם שרץ עשרות פעמים ברצף כדי לדייק את התשובה!',
    color: 'from-pink-500/30 to-pink-950/60 border-pink-400/50',
  },
  {
    num: 7,
    icon: '🎯',
    title: 'ללמוד מטעויות',
    role: 'שלב 6: איך הופכים לחכמים?',
    summary: 'בהתחלה המחשב מדבר שטויות גמורות! רק כשהוא קורא המון טקסטים, טועה ומתקן את עצמו שוב ושוב — הוא לומד לדבר.',
    color: 'from-emerald-500/30 to-teal-950/60 border-teal-400/50',
  },
];

export const Slide02BigPicture: React.FC = () => {
  const [selected, setSelected] = useState(0);
  const current = PIPELINE_STEPS[selected];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-cyan-300 flex items-center gap-1.5">
            <Map className="w-4 h-4" />
            <span>מבט על לפני שמתחילים</span>
          </span>
          <h2 className="text-3xl md:text-5xl font-black text-white mt-1">
            התמונה הגדולה: איך בינה מלאכותית חושבת? 🗺️
          </h2>
        </div>
        <div className="px-4 py-2 rounded-2xl bg-indigo-500/15 border border-indigo-400/30 text-xs font-bold text-indigo-200 flex items-center gap-2">
          <Compass className="w-4 h-4 text-amber-300" />
          <span>המפה הזו תלווה אותנו למעלה בכל שקופית!</span>
        </div>
      </div>

      {/* Two Big Chapters Banner */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 text-xs font-extrabold">
        <div className="md:col-span-9 px-4 py-2 rounded-2xl bg-violet-500/15 border border-violet-400/30 text-violet-200 flex items-center justify-between">
          <span>⚙️ חלק א׳: איך מחשב מצליח להבין משפט ולמצוא את המילה הבאה?</span>
          <span className="text-violet-300/80 hidden sm:inline">משפט נכנס ← תשובה יוצאת</span>
        </div>
        <div className="md:col-span-3 px-4 py-2 rounded-2xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-200 text-center">
          <span>🎓 חלק ב׳: איך הוא לומד + החשיפה!</span>
        </div>
      </div>

      {/* Interactive Visual 7-Station Map */}
      <div className="glass-card-bright rounded-3xl p-5 md:p-6 space-y-5 border-indigo-500/35 shadow-2xl">
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
          {PIPELINE_STEPS.map((st, idx) => {
            const isSel = idx === selected;
            return (
              <div key={st.num} className="flex items-center gap-1.5">
                <button
                  onClick={() => {
                    soundEngine.playPop();
                    setSelected(idx);
                  }}
                  className={`flex-1 h-full p-3.5 rounded-2xl bg-gradient-to-b border text-center flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    st.color
                  } ${isSel ? 'scale-105 ring-2 ring-white shadow-xl opacity-100' : 'opacity-75 hover:opacity-100'}`}
                >
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-950/60 text-slate-300">
                    שלב {st.num}
                  </span>
                  <span className="text-3xl">{st.icon}</span>
                  <div className="font-extrabold text-sm text-white leading-tight">{st.title}</div>
                  <div className="text-[10px] text-slate-300">{st.role}</div>
                </button>
                {idx < PIPELINE_STEPS.length - 1 && (
                  <ArrowLeft className="hidden lg:block w-3.5 h-3.5 text-slate-600 shrink-0" />
                )}
              </div>
            );
          })}
        </div>

        {/* Selected Station Spotlight */}
        <div className="p-5 rounded-2xl bg-slate-950/90 border border-slate-800 flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-slate-900 border border-slate-700 flex items-center justify-center text-3xl shrink-0">
            {current.icon}
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300">
                שלב {current.num} מתוך 7 • {current.role}
              </span>
            </div>
            <h3 className="text-xl font-black text-white">{current.title}</h3>
            <p className="text-slate-300 text-base">{current.summary}</p>
          </div>
        </div>

        <div className="flex items-center justify-center gap-2 text-xs font-semibold text-amber-200/90">
          <Sparkles className="w-4 h-4 text-amber-300" />
          <span>עכשיו נצלול לכל שלב אחד-אחד בשפה פשוטה — ובינתיים נבדוק את שני האורחים המסתוריים שלנו!</span>
        </div>
      </div>
    </div>
  );
};
