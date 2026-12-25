import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { Microscope, X, Sparkles } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';

export interface DeepDiveTab {
  id: string;
  label: string;
  content: React.ReactNode;
}

interface DeepDiveDrawerProps {
  title: string;
  subtitle?: string;
  tabs?: DeepDiveTab[];
  children?: React.ReactNode;
  buttonLabel?: string;
}

export const DeepDiveDrawer: React.FC<DeepDiveDrawerProps> = ({
  title,
  subtitle,
  tabs,
  children,
  buttonLabel = 'רוצים להעמיק?',
}) => {
  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState(tabs?.[0]?.id ?? '');

  const handleOpen = () => {
    soundEngine.playPop();
    setOpen(true);
  };

  return (
    <>
      <button
        onClick={handleOpen}
        className="group inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-l from-violet-600/90 to-cyan-600/90 hover:from-violet-500 hover:to-cyan-500 text-white font-semibold text-sm shadow-lg shadow-violet-900/40 border border-white/20 transition-all hover:scale-105 cursor-pointer"
      >
        <Microscope className="w-4 h-4 group-hover:rotate-12 transition-transform" />
        <span>{buttonLabel}</span>
      </button>

      {open &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4 md:p-8"
            onClick={() => setOpen(false)}
          >
            <div
              className="relative w-full max-w-5xl max-h-[88vh] flex flex-col rounded-3xl bg-slate-900 border border-violet-500/35 shadow-2xl shadow-violet-950/60 overflow-hidden animate-slide-up"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-l from-violet-950/90 via-slate-900 to-cyan-950/70 border-b border-slate-700/60">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-2xl bg-violet-500/20 border border-violet-400/30 text-violet-300">
                    <Microscope className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-400/30">
                        העמקה טכנית
                      </span>
                      <Sparkles className="w-3.5 h-3.5 text-violet-300" />
                    </div>
                    <h3 className="text-xl md:text-2xl font-extrabold text-white mt-0.5">{title}</h3>
                    {subtitle && <p className="text-sm text-slate-300">{subtitle}</p>}
                  </div>
                </div>
                <button
                  onClick={() => {
                    soundEngine.playPop();
                    setOpen(false);
                  }}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium border border-slate-600/60 transition cursor-pointer"
                >
                  <X className="w-4 h-4" />
                  <span>חזור לשקופית</span>
                </button>
              </div>

              {/* Optional Tabs */}
              {tabs && tabs.length > 1 && (
                <div className="flex flex-wrap gap-2 px-6 py-3 bg-slate-950/50 border-b border-slate-800">
                  {tabs.map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => {
                        soundEngine.playPop();
                        setActiveTab(tab.id);
                      }}
                      className={`px-4 py-1.5 rounded-xl text-sm font-semibold transition cursor-pointer ${
                        activeTab === tab.id
                          ? 'bg-violet-600 text-white shadow-md shadow-violet-900/50'
                          : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700/80'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              )}

              {/* Content */}
              <div className="flex-1 overflow-y-auto p-6 space-y-5 text-slate-200 leading-relaxed">
                {tabs ? tabs.find((t) => t.id === activeTab)?.content : children}
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
};
