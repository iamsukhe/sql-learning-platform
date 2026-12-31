'use client';

import React, { useState, useMemo, useEffect } from 'react';
import {
  CalendarDays,
  Clock,
  CheckCircle2,
  Circle,
  ChevronDown,
  ChevronRight,
  ArrowRight,
  Play,
  Target,
  ShieldCheck,
  BookOpen,
} from 'lucide-react';
import {
  OS_STUDY_TRACKS,
  OsTrackId,
  generateOsStudyPlan,
  todayISO,
  formatMinutes,
} from '../utils/osPlan';
import { OsDifficulty } from '../data/operatingSystems';

interface OsStudyPlanProps {
  solvedSet: Set<string>;
  onToggleSolve: (lessonId: string) => void;
  onSelectLesson: (lessonId: string) => void;
}

const PLAN_STORAGE_KEY = 'dbmsquest-os-study-plan';

const DIFF_CLS: Record<OsDifficulty, string> = {
  Beginner: 'text-emerald-400 bg-emerald-950/40 border-emerald-500/30',
  Intermediate: 'text-amber-400 bg-amber-950/40 border-amber-500/30',
  Advanced: 'text-rose-400 bg-rose-950/40 border-rose-500/30',
};

export default function OsStudyPlan({
  solvedSet,
  onToggleSolve,
  onSelectLesson,
}: OsStudyPlanProps) {
  const [selectedTrack, setSelectedTrack] = useState<OsTrackId>('2-weeks');
  const [startDate, setStartDate] = useState<string>(todayISO());
  const [expandedDays, setExpandedDays] = useState<Record<number, boolean>>({ 1: true, 2: true });

  useEffect(() => {
    try {
      const saved = localStorage.getItem(PLAN_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as { trackId?: OsTrackId; startDate?: string };
        queueMicrotask(() => {
          if (parsed.trackId && OS_STUDY_TRACKS.some((t) => t.id === parsed.trackId)) {
            setSelectedTrack(parsed.trackId);
          }
          if (parsed.startDate) setStartDate(parsed.startDate);
        });
      }
    } catch {}
  }, []);

  const persist = (trackId: OsTrackId, start: string) => {
    try {
      localStorage.setItem(PLAN_STORAGE_KEY, JSON.stringify({ trackId, startDate: start }));
    } catch {}
  };

  const plan = useMemo(
    () => generateOsStudyPlan(selectedTrack, startDate),
    [selectedTrack, startDate]
  );

  const summary = useMemo(() => {
    let completedLessons = 0;
    let completedDays = 0;
    let remainingMinutes = 0;
    let nextLessonId: string | null = null;

    const enrichedDays = [];
    for (const day of plan.days) {
      let doneInDay = 0;
      for (const item of day.items) {
        if (solvedSet.has(item.lesson.id)) {
          doneInDay++;
          completedLessons++;
        } else {
          remainingMinutes += item.minutes;
          if (!nextLessonId) nextLessonId = item.lesson.id;
        }
      }
      const isComplete = day.items.length > 0 && doneInDay === day.items.length;
      if (isComplete) completedDays++;
      enrichedDays.push({
        ...day,
        doneInDay,
        isComplete,
      });
    }

    const percent =
      plan.totalLessons > 0 ? Math.round((completedLessons / plan.totalLessons) * 100) : 0;

    return {
      enrichedDays,
      completedLessons,
      completedDays,
      remainingMinutes,
      nextLessonId,
      percent,
    };
  }, [plan, solvedSet]);

  const toggleDay = (dayNum: number) =>
    setExpandedDays((prev) => ({ ...prev, [dayNum]: !prev[dayNum] }));

  return (
    <div className="h-full w-full overflow-y-auto bg-slate-950/30 text-slate-100 select-none">
      <div className="max-w-5xl mx-auto p-4 sm:p-6 flex flex-col gap-6 pb-16">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-400 mb-1">
              <CalendarDays size={14} />
              <span>Operating Systems Study Planner</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-100 tracking-tight">
              Complete CodeHelp OS Curriculum — Zero Topics Skipped
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Pick a pace from 7-Day Rapid Sprint to 2-Month Mastery. Every track covers all{' '}
              <strong className="text-slate-200">{plan.totalLessons} lessons</strong> across all 7 chapters.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <label className="text-[11px] font-semibold text-slate-400 flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-lg px-3 py-2">
              <span>Start Date:</span>
              <input
                type="date"
                value={startDate}
                onChange={(e) => {
                  setStartDate(e.target.value);
                  persist(selectedTrack, e.target.value);
                }}
                className="bg-transparent text-slate-100 font-mono text-xs outline-none cursor-pointer"
              />
            </label>
            {summary.nextLessonId && (
              <button
                type="button"
                onClick={() => onSelectLesson(summary.nextLessonId!)}
                className="px-3.5 py-2 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-extrabold text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Play size={12} className="fill-current" />
                <span>Resume Next</span>
              </button>
            )}
          </div>
        </div>

        {/* Track Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {OS_STUDY_TRACKS.map((track) => {
            const active = track.id === selectedTrack;
            return (
              <button
                key={track.id}
                type="button"
                onClick={() => {
                  setSelectedTrack(track.id);
                  persist(track.id, startDate);
                }}
                className={`p-4 rounded-xl border text-left flex flex-col justify-between gap-2.5 cursor-pointer transition-all ${
                  active
                    ? 'bg-cyan-950/35 border-cyan-500 shadow-lg'
                    : 'bg-slate-900 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="text-xs font-extrabold text-slate-100">{track.name}</span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                        active
                          ? 'bg-cyan-500 text-slate-950 border-cyan-400'
                          : 'bg-slate-950 text-slate-400 border-slate-800'
                      }`}
                    >
                      {track.badge}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">{track.tagline}</p>
                </div>
                <div className="text-[10px] font-semibold text-cyan-400 flex items-center gap-1 pt-2 border-t border-slate-800/70">
                  <Clock size={11} />
                  <span>{track.recommendedDailyHours}</span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Progress Summary */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center justify-between">
              <span>Completion</span>
              <Target size={13} className="text-cyan-400" />
            </div>
            <div className="text-xl font-extrabold text-slate-100 mt-1">
              {summary.percent}%{' '}
              <span className="text-xs font-mono font-normal text-slate-400">
                ({summary.completedLessons}/{plan.totalLessons})
              </span>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center justify-between">
              <span>Avg Daily Study</span>
              <Clock size={13} className="text-amber-400" />
            </div>
            <div className="text-xl font-extrabold text-slate-100 mt-1">
              {formatMinutes(plan.avgDailyMinutes)}
              <span className="text-xs font-normal text-slate-400"> / day</span>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center justify-between">
              <span>Remaining Effort</span>
              <BookOpen size={13} className="text-emerald-400" />
            </div>
            <div className="text-xl font-extrabold text-slate-100 mt-1">
              {formatMinutes(summary.remainingMinutes)}
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center justify-between">
              <span>Target Finish</span>
              <ShieldCheck size={13} className="text-emerald-400" />
            </div>
            <div className="text-sm font-extrabold text-slate-100 mt-2">{plan.endDateLabel}</div>
          </div>
        </div>

        {/* Day-by-Day Schedule */}
        <div className="flex flex-col gap-2.5">
          {summary.enrichedDays.map((day) => {
            const isOpen = Boolean(expandedDays[day.dayNumber]);
            return (
              <div
                key={day.dayNumber}
                className="rounded-xl border border-slate-800 bg-slate-900 overflow-hidden"
              >
                <div
                  onClick={() => toggleDay(day.dayNumber)}
                  className="px-4 py-3 flex items-center justify-between gap-3 cursor-pointer hover:bg-slate-900/80 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {isOpen ? (
                      <ChevronDown size={15} className="text-slate-500 shrink-0" />
                    ) : (
                      <ChevronRight size={15} className="text-slate-500 shrink-0" />
                    )}
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-extrabold text-cyan-400">
                          Day {day.dayNumber}
                        </span>
                        <span className="text-xs text-slate-400 font-mono">{day.dateLabel}</span>
                        {day.isComplete && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-950/50 text-emerald-400 border border-emerald-500/30">
                            Completed
                          </span>
                        )}
                        {day.isRevisionDay && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-950/40 text-amber-400 border border-amber-500/30">
                            Revision &amp; PDF Recap
                          </span>
                        )}
                      </div>
                      {day.focusChapters.length > 0 && (
                        <div className="text-[11px] text-slate-500 truncate mt-0.5">
                          {day.focusChapters.join(' • ')}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0 text-[11px] font-mono text-slate-400">
                    {!day.isRevisionDay && (
                      <span>
                        {day.doneInDay}/{day.items.length} lessons
                      </span>
                    )}
                    <span className="text-slate-500">{formatMinutes(day.totalMinutes)}</span>
                  </div>
                </div>

                {isOpen && (
                  <div className="border-t border-slate-800/80 bg-slate-950/35 divide-y divide-slate-800/60">
                    {day.isRevisionDay ? (
                      <div className="px-4 py-3 text-xs text-slate-400">
                        Review previous diagrams, practice 1 scheduling/paging numerical, and skim your bookmarked lessons or the CodeHelp OS PDF.
                      </div>
                    ) : (
                      day.items.map(({ lesson, minutes }) => {
                        const solved = solvedSet.has(lesson.id);
                        return (
                          <div
                            key={lesson.id}
                            className="px-4 py-2.5 flex items-center justify-between gap-3 hover:bg-slate-900/50 transition-colors"
                          >
                            <div className="flex items-center gap-3 min-w-0 flex-1">
                              <button
                                type="button"
                                onClick={() => onToggleSolve(lesson.id)}
                                className="cursor-pointer shrink-0"
                              >
                                {solved ? (
                                  <CheckCircle2 size={15} className="text-emerald-400" />
                                ) : (
                                  <Circle size={15} className="text-slate-600 hover:text-cyan-400" />
                                )}
                              </button>
                              <div className="min-w-0 flex-1">
                                <button
                                  type="button"
                                  onClick={() => onSelectLesson(lesson.id)}
                                  className={`text-xs font-semibold text-left hover:text-cyan-400 cursor-pointer truncate block w-full ${
                                    solved ? 'text-slate-400 line-through' : 'text-slate-200'
                                  }`}
                                >
                                  {lesson.title}
                                </button>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              <span
                                className={`hidden sm:inline text-[10px] font-bold px-2 py-0.5 rounded border ${DIFF_CLS[lesson.difficulty]}`}
                              >
                                {lesson.difficulty}
                              </span>
                              <span className="text-[10px] font-mono text-slate-500">
                                {minutes}m
                              </span>
                              <button
                                type="button"
                                onClick={() => onSelectLesson(lesson.id)}
                                className="p-1.5 rounded bg-slate-900 border border-slate-800 hover:border-cyan-500/50 text-slate-400 hover:text-cyan-400 cursor-pointer"
                                title="Open lesson"
                              >
                                <ArrowRight size={12} />
                              </button>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
