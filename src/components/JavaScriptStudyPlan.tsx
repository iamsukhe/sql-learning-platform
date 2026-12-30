'use client';

import React, { useState, useMemo, useEffect } from 'react';
import {
  CalendarDays,
  Clock,
  CheckCircle2,
  Circle,
  ChevronDown,
  ChevronRight,
  Play,
  BookOpen,
  Target,
  Calendar,
  ArrowRight,
  RotateCcw,
  Wrench,
} from 'lucide-react';
import {
  JS_STUDY_PLANS,
  JsStudyPlanId,
  generateJsStudyPlan,
  formatDuration,
  formatHoursPerDay,
  getTodayIso,
} from '../utils/javascriptPlan';
import { JS_COURSE_STATS, JsDifficulty } from '../data/javascript';

interface JavaScriptStudyPlanProps {
  solvedSet: Set<string>;
  onToggleSolve: (lessonId: string) => void;
  onSelectLesson: (lessonId: string) => void;
}

const JS_PLAN_STORAGE_KEY = 'dbmsquest-js-study-plan';

const DIFF_BADGE: Record<JsDifficulty, string> = {
  Beginner: 'text-emerald-400 bg-emerald-950/40 border-emerald-500/25',
  Intermediate: 'text-amber-400 bg-amber-950/40 border-amber-500/25',
  Advanced: 'text-rose-400 bg-rose-950/40 border-rose-500/25',
};

export default function JavaScriptStudyPlan({
  solvedSet,
  onToggleSolve,
  onSelectLesson,
}: JavaScriptStudyPlanProps) {
  const [selectedPlanId, setSelectedPlanId] = useState<JsStudyPlanId>('14-days');
  const [startDate, setStartDate] = useState<string>(() => getTodayIso());
  const [dayFilter, setDayFilter] = useState<'all' | 'remaining' | 'completed'>('all');
  const [expandedDays, setExpandedDays] = useState<Record<number, boolean>>({ 1: true });

  useEffect(() => {
    try {
      const saved = localStorage.getItem(JS_PLAN_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as { planId?: JsStudyPlanId; startDate?: string };
        queueMicrotask(() => {
          if (parsed.planId && JS_STUDY_PLANS.some((p) => p.id === parsed.planId)) {
            setSelectedPlanId(parsed.planId);
          }
          if (parsed.startDate && /^\d{4}-\d{2}-\d{2}$/.test(parsed.startDate)) {
            setStartDate(parsed.startDate);
          }
        });
      }
    } catch {}
  }, []);

  const persistPlan = (planId: JsStudyPlanId, nextStartDate: string) => {
    try {
      localStorage.setItem(
        JS_PLAN_STORAGE_KEY,
        JSON.stringify({ planId, startDate: nextStartDate })
      );
    } catch {}
  };

  const handleSelectPlan = (planId: JsStudyPlanId) => {
    setSelectedPlanId(planId);
    setExpandedDays({ 1: true });
    persistPlan(planId, startDate);
  };

  const handleStartDateChange = (nextDate: string) => {
    if (!nextDate) return;
    setStartDate(nextDate);
    persistPlan(selectedPlanId, nextDate);
  };

  const plan = useMemo(
    () => generateJsStudyPlan(selectedPlanId, startDate),
    [selectedPlanId, startDate]
  );

  const todayIso = useMemo(() => getTodayIso(), []);

  const dayStats = useMemo(() => {
    let completedDays = 0;
    let remainingMinutes = 0;
    let nextDay = plan.days[0] || null;
    let nextLessonId: string | null = null;
    const enriched = [];

    for (const day of plan.days) {
      let solvedInDay = 0;
      let firstUnsolved: string | null = null;
      for (const l of day.lessons) {
        if (solvedSet.has(l.id)) solvedInDay++;
        else if (!firstUnsolved) firstUnsolved = l.id;
      }
      const isComplete = day.lessons.length > 0 && solvedInDay === day.lessons.length;
      if (isComplete) completedDays++;
      else remainingMinutes += day.estimatedMinutes;

      if (!isComplete && !nextLessonId && firstUnsolved) {
        nextDay = day;
        nextLessonId = firstUnsolved;
      }

      enriched.push({
        ...day,
        solvedCount: solvedInDay,
        isComplete,
        isToday: day.dateIso === todayIso,
        firstUnsolvedId: firstUnsolved,
        percent: day.lessons.length > 0 ? Math.round((solvedInDay / day.lessons.length) * 100) : 0,
      });
    }

    return { days: enriched, completedDays, remainingMinutes, nextDay, nextLessonId };
  }, [plan.days, solvedSet, todayIso]);

  const visibleDays = useMemo(
    () =>
      dayStats.days.filter((d) => {
        if (dayFilter === 'completed') return d.isComplete;
        if (dayFilter === 'remaining') return !d.isComplete;
        return true;
      }),
    [dayStats.days, dayFilter]
  );

  const solvedTotal = solvedSet.size;
  const overallPercent =
    JS_COURSE_STATS.totalLessons > 0
      ? Math.round((solvedTotal / JS_COURSE_STATS.totalLessons) * 100)
      : 0;

  return (
    <div className="h-full w-full overflow-y-auto bg-slate-950/30 text-slate-100 select-none">
      <div className="max-w-6xl mx-auto p-4 sm:p-6 flex flex-col gap-6 pb-16">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-slate-800 pb-4">
          <div>
            <div className="flex items-center gap-2 text-cyan-400 text-xs font-bold uppercase tracking-wider mb-1">
              <CalendarDays size={14} />
              <span>Namaste JavaScript Study Plan</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-100 tracking-tight">
              Master JavaScript Internals (Season 1 + Season 2)
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Covers all{' '}
              <strong className="text-slate-200">{JS_COURSE_STATS.totalLessons} Episodes</strong>{' '}
              ({JS_COURSE_STATS.season1Count} Season 1 + {JS_COURSE_STATS.season2Count} Season 2) with{' '}
              <strong className="text-slate-200">{JS_COURSE_STATS.totalImages} visual diagrams &amp; GIFs</strong> — zero episodes skipped.
            </p>
          </div>

          <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 shrink-0">
            <Calendar size={14} className="text-cyan-400 shrink-0" />
            <label htmlFor="js-plan-start-date" className="text-[11px] font-semibold text-slate-400">
              Start Date:
            </label>
            <input
              id="js-plan-start-date"
              type="date"
              value={startDate}
              onChange={(e) => handleStartDateChange(e.target.value)}
              className="bg-slate-950 border border-slate-800 rounded px-2 py-1 text-xs text-slate-200 outline-none focus:border-cyan-500 cursor-pointer"
            />
            {startDate !== todayIso && (
              <button
                type="button"
                onClick={() => handleStartDateChange(todayIso)}
                className="p-1 text-slate-500 hover:text-cyan-400 cursor-pointer"
                title="Reset start date to today"
              >
                <RotateCcw size={12} />
              </button>
            )}
          </div>
        </div>

        {/* 4 Plan Track Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {JS_STUDY_PLANS.map((cfg) => {
            const isActive = cfg.id === selectedPlanId;
            return (
              <button
                key={cfg.id}
                type="button"
                onClick={() => handleSelectPlan(cfg.id)}
                className={`text-left p-4 rounded-xl border transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                  isActive
                    ? 'bg-slate-900 border-cyan-500 ring-1 ring-cyan-500/30'
                    : 'bg-slate-900/60 border-slate-800 hover:border-slate-700 hover:bg-slate-900'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="text-sm font-bold text-slate-100">{cfg.name}</span>
                    <span
                      className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${
                        isActive
                          ? 'bg-cyan-500/20 text-cyan-400 border-cyan-500/40'
                          : 'bg-slate-950 text-slate-400 border-slate-800'
                      }`}
                    >
                      {cfg.badge}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">{cfg.tagline}</p>
                </div>

                <div className="pt-2.5 border-t border-slate-800/80 flex flex-col gap-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500 flex items-center gap-1">
                      <Clock size={12} className="text-cyan-400" /> Daily Study
                    </span>
                    <span className="font-bold text-cyan-400 font-mono">{cfg.dailyHoursLabel}</span>
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-500">Duration</span>
                    <span className="font-semibold text-slate-300">{cfg.totalDays} Days</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Metrics + Next Up */}
        <div className="grid grid-cols-1 lg:grid-cols-[1.6fr_1fr] gap-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 sm:p-5 flex flex-col justify-between gap-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 rounded-lg bg-slate-950/60 border border-slate-800">
                <div className="text-[10px] uppercase tracking-wider font-bold text-slate-500">
                  Daily Target
                </div>
                <div className="text-base font-extrabold text-cyan-400 mt-0.5 font-mono">
                  {formatHoursPerDay(plan.avgMinutesPerDay)}
                </div>
              </div>
              <div className="p-3 rounded-lg bg-slate-950/60 border border-slate-800">
                <div className="text-[10px] uppercase tracking-wider font-bold text-slate-500">
                  Days Done
                </div>
                <div className="text-base font-extrabold text-slate-100 mt-0.5 font-mono">
                  {dayStats.completedDays}/{plan.config.totalDays}
                </div>
              </div>
              <div className="p-3 rounded-lg bg-slate-950/60 border border-slate-800">
                <div className="text-[10px] uppercase tracking-wider font-bold text-slate-500">
                  Time Left
                </div>
                <div className="text-base font-extrabold text-slate-100 mt-0.5 font-mono">
                  {dayStats.remainingMinutes === 0 ? 'Done!' : formatDuration(dayStats.remainingMinutes)}
                </div>
              </div>
              <div className="p-3 rounded-lg bg-slate-950/60 border border-slate-800">
                <div className="text-[10px] uppercase tracking-wider font-bold text-slate-500">
                  Target Finish
                </div>
                <div className="text-sm font-extrabold text-emerald-400 mt-1 font-mono">
                  {plan.days[plan.days.length - 1]?.dateLabel}
                </div>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-semibold text-slate-300">JavaScript Plan Progress</span>
                <span className="font-mono text-slate-400">
                  {solvedTotal}/{JS_COURSE_STATS.totalLessons} episodes ({overallPercent}%)
                </span>
              </div>
              <div className="h-2 w-full bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                <div
                  className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 transition-all duration-300"
                  style={{ width: `${overallPercent}%` }}
                />
              </div>
            </div>
          </div>

          <div className="bg-slate-900 border border-cyan-500/30 rounded-xl p-4 sm:p-5 flex flex-col justify-between gap-3">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
                <Target size={13} />
                {dayStats.nextDay ? `Next Up — Day ${dayStats.nextDay.dayNumber}` : 'Course Complete'}
              </span>
              {dayStats.nextDay && dayStats.nextLessonId ? (
                <>
                  <h3 className="text-sm font-bold text-slate-100 mt-2">{dayStats.nextDay.focusTitle}</h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Estimated ~{formatDuration(dayStats.nextDay.estimatedMinutes)} study session.
                  </p>
                </>
              ) : (
                <p className="text-xs text-emerald-400 mt-2 font-semibold">
                  You completed every single episode of Namaste JavaScript!
                </p>
              )}
            </div>

            {dayStats.nextLessonId && (
              <button
                type="button"
                onClick={() => onSelectLesson(dayStats.nextLessonId!)}
                className="w-full py-2.5 px-4 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Play size={13} className="fill-current" />
                <span>Start Next Episode</span>
                <ArrowRight size={13} />
              </button>
            )}
          </div>
        </div>

        {/* Day-by-Day Schedule */}
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-slate-100">
              Day-by-Day Schedule ({visibleDays.length} of {plan.config.totalDays} days)
            </h3>
            <div className="flex bg-slate-900 p-0.5 rounded-md border border-slate-800 text-[11px]">
              {(['all', 'remaining', 'completed'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setDayFilter(tab)}
                  className={`px-2.5 py-1 rounded font-semibold capitalize cursor-pointer ${
                    dayFilter === tab
                      ? 'bg-cyan-500/20 text-cyan-400'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2.5">
            {visibleDays.map((day) => {
              const isExpanded = Boolean(expandedDays[day.dayNumber]);
              return (
                <div
                  key={day.dayNumber}
                  className={`border rounded-xl overflow-hidden ${
                    day.isToday
                      ? 'bg-slate-900 border-cyan-500/60'
                      : day.isComplete
                      ? 'bg-slate-900/50 border-emerald-500/30'
                      : 'bg-slate-900/70 border-slate-800'
                  }`}
                >
                  <div
                    onClick={() =>
                      setExpandedDays((p) => ({ ...p, [day.dayNumber]: !p[day.dayNumber] }))
                    }
                    className="px-4 py-3 flex flex-wrap items-center justify-between gap-3 cursor-pointer hover:bg-slate-900"
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      {isExpanded ? (
                        <ChevronDown size={15} className="text-slate-500 shrink-0" />
                      ) : (
                        <ChevronRight size={15} className="text-slate-500 shrink-0" />
                      )}
                      <span
                        className={`px-2 py-0.5 rounded text-xs font-extrabold font-mono shrink-0 ${
                          day.isComplete
                            ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/30'
                            : 'bg-slate-950 text-slate-300 border border-slate-800'
                        }`}
                      >
                        Day {day.dayNumber}
                      </span>
                      <span className="text-[11px] font-mono text-slate-500 shrink-0">
                        {day.dateLabel}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs sm:text-sm font-semibold text-slate-200 truncate">
                          {day.focusTitle}
                        </div>
                        <div className="text-[10px] text-slate-500 flex items-center gap-2 mt-0.5">
                          <span>~{formatDuration(day.estimatedMinutes)}</span>
                          <span>•</span>
                          <span>
                            {day.solvedCount}/{day.lessons.length} done
                          </span>
                        </div>
                      </div>
                    </div>

                    {day.firstUnsolvedId ? (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectLesson(day.firstUnsolvedId!);
                        }}
                        className="px-2.5 py-1 rounded bg-slate-950 border border-slate-800 hover:border-cyan-500/50 text-cyan-400 text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
                      >
                        <Play size={10} className="fill-current" />
                        <span>Start</span>
                      </button>
                    ) : (
                      <span className="text-emerald-400 text-xs font-bold flex items-center gap-1">
                        <CheckCircle2 size={14} /> Done
                      </span>
                    )}
                  </div>

                  {isExpanded && (
                    <div className="border-t border-slate-800/80 bg-slate-950/35 divide-y divide-slate-800/50">
                      {day.lessons.map((lesson, idx) => {
                        const solved = solvedSet.has(lesson.id);
                        return (
                          <div
                            key={`${day.dayNumber}-${lesson.id}-${idx}`}
                            className="px-4 py-2.5 flex items-center justify-between gap-3 hover:bg-slate-900/40"
                          >
                            <div className="flex items-center gap-2.5 min-w-0 flex-1">
                              <button
                                type="button"
                                onClick={() => onToggleSolve(lesson.id)}
                                className="p-0.5 rounded hover:bg-slate-800 cursor-pointer shrink-0"
                              >
                                {solved ? (
                                  <CheckCircle2 size={15} className="text-emerald-400" />
                                ) : (
                                  <Circle size={15} className="text-slate-600 hover:text-cyan-400" />
                                )}
                              </button>
                              {lesson.isReviewOrLab ? (
                                <Wrench size={13} className="text-amber-400 shrink-0" />
                              ) : (
                                <BookOpen size={13} className="text-cyan-400 shrink-0" />
                              )}
                              <div className="min-w-0 flex-1">
                                <button
                                  type="button"
                                  onClick={() => onSelectLesson(lesson.id)}
                                  className={`text-left text-xs font-semibold hover:text-cyan-400 cursor-pointer truncate block max-w-full ${
                                    solved ? 'text-slate-400 line-through' : 'text-slate-200'
                                  }`}
                                >
                                  {lesson.isReviewOrLab ? `Practice: ${lesson.title}` : lesson.title}
                                </button>
                                <div className="text-[10px] text-slate-500 truncate">
                                  {lesson.activityNote || lesson.chapterTitle}
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <span
                                className={`hidden sm:inline text-[10px] font-bold px-1.5 py-0.5 rounded border ${DIFF_BADGE[lesson.difficulty]}`}
                              >
                                {lesson.difficulty}
                              </span>
                              <button
                                type="button"
                                onClick={() => onSelectLesson(lesson.id)}
                                className="px-2 py-1 rounded bg-slate-900 border border-slate-800 hover:border-cyan-500/40 text-slate-300 hover:text-cyan-400 text-[10px] font-semibold cursor-pointer"
                              >
                                Open
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
