'use client';

import React from 'react';
import { Bookmark, ChevronLeft, ChevronRight, LucideIcon } from 'lucide-react';

interface LessonHeaderBarProps {
  icon: LucideIcon;
  title: string;
  difficulty?: string;
  difficultyBadgeClass?: string;
  positionLabel?: string;
  tagLabel?: string;
  isBookmarked: boolean;
  hasPrev: boolean;
  hasNext: boolean;
  onToggleBookmark: () => void;
  onPrev: () => void;
  onNext: () => void;
  prevTitle?: string;
  nextTitle?: string;
}

export default function LessonHeaderBar({
  icon: Icon,
  title,
  difficulty,
  difficultyBadgeClass,
  positionLabel,
  tagLabel,
  isBookmarked,
  hasPrev,
  hasNext,
  onToggleBookmark,
  onPrev,
  onNext,
  prevTitle = 'Previous Lesson',
  nextTitle = 'Next Lesson',
}: LessonHeaderBarProps) {
  return (
    <div className="flex items-center justify-between px-4 py-3 bg-slate-950/50 border-b border-slate-800 min-h-[48px] gap-2">
      <div className="flex items-center gap-2 font-semibold text-slate-200 text-sm min-w-0">
        <Icon size={15} className="text-cyan-400 shrink-0" />
        <span className="truncate">{title}</span>
        {difficulty && difficultyBadgeClass && (
          <span
            className={`hidden sm:inline text-[10px] font-bold px-2 py-0.5 rounded border shrink-0 ${difficultyBadgeClass}`}
          >
            {difficulty}
          </span>
        )}
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        {positionLabel && (
          <span className="hidden xl:inline text-[10px] text-slate-500 mr-1">
            {positionLabel}
          </span>
        )}
        <button
          type="button"
          onClick={onToggleBookmark}
          className={`p-1.5 rounded border transition-colors cursor-pointer ${
            isBookmarked
              ? 'bg-amber-950/30 border-amber-500/40 text-amber-400'
              : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-amber-400'
          }`}
          title={isBookmarked ? 'Remove Bookmark' : 'Bookmark Lesson'}
        >
          <Bookmark size={12} className={isBookmarked ? 'fill-current' : ''} />
        </button>
        <button
          type="button"
          disabled={!hasPrev}
          onClick={onPrev}
          className="p-1.5 rounded bg-slate-950 border border-slate-800 text-slate-400 hover:text-slate-100 disabled:opacity-35 cursor-pointer"
          title={prevTitle}
        >
          <ChevronLeft size={12} />
        </button>
        <button
          type="button"
          disabled={!hasNext}
          onClick={onNext}
          className="p-1.5 rounded bg-slate-950 border border-slate-800 text-slate-400 hover:text-slate-100 disabled:opacity-35 cursor-pointer"
          title={nextTitle}
        >
          <ChevronRight size={12} />
        </button>
        {tagLabel && (
          <span className="text-[9px] font-bold uppercase tracking-wider text-cyan-400 bg-cyan-950/40 border border-cyan-500/20 px-2 py-0.5 rounded">
            {tagLabel}
          </span>
        )}
      </div>
    </div>
  );
}
