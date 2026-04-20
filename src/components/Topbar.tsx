"use client";

import React, { useState } from "react";
import { useStudyContext } from "@/context/StudyContext";
import { Search } from "lucide-react";

export function Topbar() {
  const { activeTopic, setActiveTopic } = useStudyContext();
  const [inputValue, setInputValue] = useState(activeTopic);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim()) {
      setActiveTopic(inputValue.trim());
    }
  };

  return (
    <header className="h-20 w-full glass-header flex items-center px-8 z-10 shrink-0">
      <form onSubmit={handleSubmit} className="w-full max-w-2xl flex items-center relative">
        <Search className="w-5 h-5 absolute left-3 text-neutral-400" />
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="ENTER TOPIC TO INITIALIZE SESSION..."
          className="w-full bg-white/5 border border-white/10 text-white placeholder-neutral-500 rounded-none px-10 py-3 text-sm tracking-widest uppercase focus:outline-none focus:border-white/30 focus:bg-white/10 transition-all font-mono shadow-[4px_4px_0px_0px_rgba(0,0,0,0.5)]"
        />
        <button 
          type="submit" 
          className="absolute right-3 bg-white text-black px-4 py-1 text-xs font-bold uppercase tracking-wider hover:bg-neutral-200 transition-colors"
        >
          [ ENGAGE ]
        </button>
      </form>
    </header>
  );
}
