"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

export type ViewMode = "deep-dive" | "confusion" | "quizzes";

type StudyContextType = {
  activeTopic: string;
  setActiveTopic: (topic: string) => void;
  minutesStudied: number;
  fatigueScore: number; // 0 to 100
  activeView: ViewMode;
  setActiveView: (view: ViewMode) => void;
};

const StudyContext = createContext<StudyContextType | undefined>(undefined);

export function StudyProvider({ children }: { children: React.ReactNode }) {
  const [activeTopic, setActiveTopic] = useState("");
  const [minutesStudied, setMinutesStudied] = useState(0);
  const [activeView, setActiveView] = useState<ViewMode>("deep-dive");

  // Fatigue score calculation (simplified for demo: +2 per minute)
  const fatigueScore = Math.min(minutesStudied * 2, 100);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (activeTopic) {
      interval = setInterval(() => {
        setMinutesStudied((prev) => prev + 1);
      }, 60000); // 1 minute in ms
    }
    return () => clearInterval(interval);
  }, [activeTopic]);

  return (
    <StudyContext.Provider
      value={{
        activeTopic,
        setActiveTopic,
        minutesStudied,
        fatigueScore,
        activeView,
        setActiveView,
      }}
    >
      {children}
    </StudyContext.Provider>
  );
}

export function useStudyContext() {
  const context = useContext(StudyContext);
  if (context === undefined) {
    throw new Error("useStudyContext must be used within a StudyProvider");
  }
  return context;
}
