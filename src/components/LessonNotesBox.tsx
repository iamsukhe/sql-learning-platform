'use client';

import React, { useState } from 'react';
import { StickyNote, ChevronDown, ChevronRight, Check } from 'lucide-react';

interface LessonNotesBoxProps {
  lessonKey: string;
  value: string;
  onChange: (lessonKey: string, text: string) => void;
}

export default function LessonNotesBox({
  lessonKey,
  value,
  onChange,
}: LessonNotesBoxProps) {
  const [isOpen, setIsOpen] = useState(value.trim().length > 0);

  return (
    <div className="rounded-lg bg-slate-950/40 border border-slate-800/80 overflow-hidden">
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left hover:bg-slate-950/60 transition-colors cursor-pointer"
      >
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
          <StickyNote size={12} className="text-amber-400" />
          <span>My Personal Notes</span>
          {value.trim().length > 0 && (
            <span className="text-[10px] font-semibold normal-case text-emerald-400 flex items-center gap-0.5 ml-1">
              <Check size={10} />
              Saved
            </span>
          )}
        </span>
        {isOpen ? (
          <ChevronDown size={13} className="text-slate-500" />
        ) : (
          <ChevronRight size={13} className="text-slate-500" />
        )}
      </button>

      {isOpen && (
        <div className="px-3.5 pb-3.5 pt-1 border-t border-slate-800/60">
          <textarea
            value={value}
            onChange={(e) => onChange(lessonKey, e.target.value)}
            rows={3}
            placeholder="Jot down interview reminders, edge cases, or formulas for this lesson... (auto-saved & cloud-synced)"
            className="w-full p-2.5 rounded-md bg-slate-950 border border-slate-800 text-xs text-slate-200 placeholder-slate-600 leading-relaxed outline-none focus:border-cyan-500/70 resize-y"
          />
        </div>
      )}
    </div>
  );
}
