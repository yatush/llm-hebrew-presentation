import React, { useState } from 'react';
import { Map, ArrowLeft, Sparkles, Compass } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';

const PIPELINE_STEPS = [
  {
    num: 1,
    icon: '🎲',
    title: 'משחק הניחוש',
    role: 'המטרה של כל ה-AI',
    summary: 'בינה מלאכותית לא "יודעת" תשובות — היא פשוט מנחשת מילה אחת קדימה, שוב ושוב.',
    color: 'from-cyan-500/30 to-cyan-950/60 border-cyan-400/50',
  },
  {
    num: 2,
    icon: '🧩',
    title: 'טוקנים',
    role: 'שלב 1: קריאה',
    summary: 'מחשב מבין רק מספרים — לכן קודם חותכים את המשפט לחתיכות (טוקנים) עם מספר סידורי.',
    color: 'from-violet-500/30 to-violet-950/60 border-violet-400/50',
  },
  {
    num: 3,
    icon: '🌌',
    title: 'מפת טוקנים',
    role: 'שלב 2: משמעות',
    summary: 'כל מספר הופך לנקודה על מפת משמעות — טוקנים דומים גרים באותה שכונה!',
    color: 'from-emerald-500/30 to-emerald-950/60 border-emerald-400/50',
  },
  {
    num: 4,
    icon: '👀',
    title: 'קשב (Attention)',
    role: 'שלב 3: הקשר',
    summary: 'המילים במשפט "מדברות" ביניהן כדי להבין למי הכוונה (למשל למי שייך "הוא").',
    color: 'from-amber-500/30 to-amber-950/60 border-amber-400/50',
  },
  {
    num: 5,
    icon: '🧠',
    title: 'רשת נוירונים',
    role: 'שלב 4: חשיבה',
    summary: 'שכבות של "חוגות" (משקולות) שנדלקות ושולפות ידע כדי להחליט מה יבוא בהמשך.',
    color: 'from-sky-500/30 to-sky-950/60 border-sky-400/50',
  },
  {
    num: 6,
    icon: '🚀',
    title: 'הטרנספורמר',
    role: 'שלב 5: המכונה השלמה',
    summary: 'מחברים את כל התחנות 1–5 למנוע אחד שחוזר על עצמו עשרות פעמים — זו ה-T ב-ChatGPT!',
    color: 'from-pink-500/30 to-pink-950/60 border-pink-400/50',
  },
  {
    num: 7,
    icon: '🔁',
    title: 'אימון (Training)',
    role: 'שלב 6: איך הוא לומד?',
    summary: 'בהתחלה המכונה מדברת ג׳יבריש! רק אחרי אלפי טעויות ותיקוני משקולות היא לומדת שפה ועולם.',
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
            <span>מבט על לפני שצוללים פנימה</span>
          </span>
          <h2 className="text-3xl md:text-5xl font-black text-white mt-1">
            התמונה הגדולה: איך AI עובד מ-א׳ עד ת׳! 🗺️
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
          <span>⚙️ חלק א׳ (שקופיות 3–8): איך בנוי המוח של הבינה המלאכותית?</span>
          <span className="text-violet-300/80 hidden sm:inline">משפט נכנס ← מילה הבאה יוצאת</span>
        </div>
        <div className="md:col-span-3 px-4 py-2 rounded-2xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-200 text-center">
          <span>🎓 חלק ב׳ (שקופית 9–11): איך הוא לומד + החשיפה!</span>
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
                    תחנה {st.num}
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
                תחנה {current.num} מתוך 7 • {current.role}
              </span>
            </div>
            <h3 className="text-xl font-black text-white">{current.title}</h3>
            <p className="text-slate-300 text-base">{current.summary}</p>
          </div>
        </div>

        <div className="flex items-center justify-center gap-2 text-xs font-semibold text-amber-200/90">
          <Sparkles className="w-4 h-4 text-amber-300" />
          <span>עכשיו נעשה זום-אין לכל תחנה אחת-אחת — ובינתיים שני האורחים המסתוריים שלנו מתאמנים ברקע!</span>
        </div>
      </div>
    </div>
  );
};
