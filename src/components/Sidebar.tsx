"use client";

import React from "react";
import { useStudyContext, ViewMode } from "@/context/StudyContext";
import { BrainCircuit, Library, HelpCircle, Activity, Coffee } from "lucide-react";

export function Sidebar() {
  const { fatigueScore, minutesStudied, activeView, setActiveView } = useStudyContext();

  // Determine color based on fatigue
  const fatigueColor =
    fatigueScore > 80 ? "bg-red-500" : fatigueScore > 50 ? "bg-orange-500" : "bg-neutral-400";

  return (
    <aside className="w-64 h-full glass-panel flex flex-col pt-6 pb-6 px-4 z-10 shrink-0">
      <div className="flex items-center gap-3 mb-10 px-2">
        <BrainCircuit className="w-8 h-8 text-white" />
        <span className="font-bold text-xl uppercase tracking-widest text-white">StudyFlow</span>
      </div>

      <nav className="flex-1 space-y-2">
        <NavItem 
          icon={<Library className="w-5 h-5" />} 
          label="Deep Dive" 
          active={activeView === "deep-dive"} 
          onClick={() => setActiveView("deep-dive")}
        />
        <NavItem 
          icon={<HelpCircle className="w-5 h-5" />} 
          label="Confusion Solver" 
          active={activeView === "confusion"} 
          onClick={() => setActiveView("confusion")}
        />
        <NavItem 
          icon={<Activity className="w-5 h-5" />} 
          label="Retention Quizzes" 
          active={activeView === "quizzes"} 
          onClick={() => setActiveView("quizzes")}
        />
      </nav>

      {/* Fatigue Sparkline / Tracker */}
      <div className="mt-auto px-2 border-t border-white/10 pt-6">
        <div className="flex justify-between items-end mb-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
            Cognitive Load
          </span>
          <span className="text-xs tabular-nums text-white">{minutesStudied}m</span>
        </div>
        
        <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
          <div 
            className={`h-full ${fatigueColor} transition-all duration-1000 ease-linear rounded-full`} 
            style={{ width: `${fatigueScore}%` }}
          />
        </div>

        {fatigueScore > 75 && (
          <div className="mt-4 flex items-start gap-2 bg-white/5 p-3 rounded-md border border-red-500/30">
            <Coffee className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
            <p className="text-[10px] leading-tight text-neutral-300">
              Intervention required. Saturated working memory detected.
            </p>
          </div>
        )}
      </div>
    </aside>
  );
}

function NavItem({ icon, label, active = false, onClick }: { icon: React.ReactNode; label: string; active?: boolean; onClick?: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-none border border-transparent transition-all ${
        active 
          ? "bg-white/10 text-white border-white/20 shadow-[2px_2px_0px_0px_rgba(255,255,255,0.1)]" 
          : "text-neutral-400 hover:text-white hover:bg-white/5"
      }`}
    >
      {icon}
      <span className="text-sm font-medium tracking-wide uppercase">{label}</span>
    </button>
  );
}
