'use client';

import React from 'react';
import {
  Clock,
  ListChecks,
  HelpCircle,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';
import { parseInlineCode } from './MarkdownRenderer';
import LessonNotesBox from './LessonNotesBox';

interface LessonCompletionPanelProps {
  headerTitle: string;
  timeLabel: string;
  topSlot?: React.ReactNode;
  takeawaysTitle?: string;
  takeaways?: string[];
  selfCheckTitle?: string;
  selfCheckSubtitle?: string;
  selfCheck?: string[];
  noteKey?: string;
  noteValue?: string;
  onChangeNote?: (lessonKey: string, text: string) => void;
  bottomSlot?: React.ReactNode;
  isSolved: boolean;
  completedTitle?: string;
  completedSubtitle?: string;
  markCompleteLabel?: string;
  nextLabel?: string;
  hasNext: boolean;
  onMarkSolved: () => void;
  onUnmarkSolved: () => void;
  onNext: () => void;
}

export default function LessonCompletionPanel({
  headerTitle,
  timeLabel,
  topSlot,
  takeawaysTitle = 'Key Takeaways',
  takeaways,
  selfCheckTitle = 'Interview Self-Check',
  selfCheckSubtitle,
  selfCheck,
  noteKey,
  noteValue = '',
  onChangeNote,
  bottomSlot,
  isSolved,
  completedTitle = 'Lesson Completed!',
  completedSubtitle = 'Progress synced with your study plan & cloud account.',
  markCompleteLabel = 'Mark Lesson as Completed',
  nextLabel = 'Next Lesson',
  hasNext,
  onMarkSolved,
  onUnmarkSolved,
  onNext,
}: LessonCompletionPanelProps) {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-lg shadow-lg overflow-hidden flex flex-col shrink-0 lg:shrink lg:h-full">
      <div className="flex items-center justify-between px-4 py-3 bg-slate-950/50 border-b border-slate-800 min-h-[48px]">
        <span className="font-semibold text-slate-200 text-sm">{headerTitle}</span>
        <span className="text-[10px] text-slate-400 font-medium bg-slate-950/80 px-2 py-0.5 rounded border border-slate-800 flex items-center gap-1">
          <Clock size={11} className="text-cyan-400" />
          {timeLabel}
        </span>
      </div>

      <div className="p-5 sm:p-6 flex-1 overflow-y-auto flex flex-col justify-between select-text">
        <div className="flex flex-col gap-5">
          {topSlot}

          {takeaways && takeaways.length > 0 && (
            <div className="p-4 bg-slate-950/40 border border-slate-800/80 rounded-lg">
              <h4 className="text-[10px] font-bold uppercase tracking-wider text-cyan-400 mb-2.5 flex items-center gap-1.5">
                <ListChecks size={12} className="text-cyan-400" />
                {takeawaysTitle}
              </h4>
              <ul className="flex flex-col gap-2">
                {takeaways.map((item, idx) => (
                  <li
                    key={idx}
                    className="text-xs text-slate-300 leading-relaxed flex items-start gap-2"
                  >
                    <span className="text-cyan-500 font-bold mt-0.5">•</span>
                    <span>{parseInlineCode(item)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {selfCheck && selfCheck.length > 0 && (
            <div className="p-4 bg-slate-950/20 border border-slate-800/60 rounded-lg">
              <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
                <HelpCircle size={12} className="text-slate-400" />
                {selfCheckTitle}
              </h4>
              {selfCheckSubtitle && (
                <p className="text-[11px] text-slate-500 leading-relaxed mb-3">
                  {selfCheckSubtitle}
                </p>
              )}
              <ul className="flex flex-col gap-2">
                {selfCheck.map((q, idx) => (
                  <li
                    key={idx}
                    className="text-xs text-slate-300 leading-relaxed flex items-start gap-2 font-medium"
                  >
                    <span className="text-cyan-500 font-bold mt-0.5">?</span>
                    <span>{parseInlineCode(q)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {noteKey && onChangeNote && (
            <LessonNotesBox
              key={noteKey}
              lessonKey={noteKey}
              value={noteValue}
              onChange={onChangeNote}
            />
          )}

          {bottomSlot}
        </div>

        <div className="mt-6 border-t border-slate-800 pt-4 flex flex-col gap-3 select-none">
          {isSolved ? (
            <div className="flex flex-col gap-3">
              <div className="flex items-start gap-2.5 p-3.5 rounded-lg border bg-emerald-950/20 border-emerald-500/20 text-emerald-400 text-xs leading-relaxed">
                <CheckCircle2 size={16} className="text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-slate-200">{completedTitle}</span>
                  <div className="text-slate-400 mt-0.5">{completedSubtitle}</div>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={onUnmarkSolved}
                  className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 hover:text-red-400 text-slate-300 rounded font-semibold text-xs transition-colors cursor-pointer"
                >
                  Mark Incomplete
                </button>
                {hasNext && (
                  <button
                    type="button"
                    onClick={onNext}
                    className="flex-1 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 rounded font-semibold text-xs hover:from-cyan-400 hover:to-blue-500 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    {nextLabel}
                    <ArrowRight size={14} />
                  </button>
                )}
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={onMarkSolved}
              className="w-full py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 rounded font-semibold text-xs hover:from-cyan-400 hover:to-blue-500 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <CheckCircle2 size={14} />
              {markCompleteLabel}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
