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
  Code2,
  BookOpen,
  Target,
  Layers,
  Calendar,
  ArrowRight,
  RotateCcw,
} from 'lucide-react';
import {
  STUDY_PLANS,
  StudyPlanId,
  TOTAL_COURSE_MINUTES,
  COURSE_PHASE_GUIDE,
  generateStudyPlan,
  formatDuration,
  formatHoursPerDay,
  getTodayIso,
} from '../utils/studyPlan';
import { COURSE_STATS } from '../data/problems';

interface StudyPlanViewProps {
  solvedSet: Set<string>;
  onToggleSolve: (lessonId: string) => void;
  onSelectProblem: (lessonId: string) => void;
}

const PLAN_STORAGE_KEY = 'dbmsquest-study-plan';

const DIFFICULTY_BADGE: Record<'Easy' | 'Medium' | 'Hard', string> = {
  Easy: 'text-emerald-400 bg-emerald-950/40 border-emerald-500/25',
  Medium: 'text-amber-400 bg-amber-950/40 border-amber-500/25',
  Hard: 'text-rose-400 bg-rose-950/40 border-rose-500/25',
};

export default function StudyPlanView({
  solvedSet,
  onToggleSolve,
  onSelectProblem,
}: StudyPlanViewProps) {
  const [selectedPlanId, setSelectedPlanId] = useState<StudyPlanId>('1-month');
  const [startDate, setStartDate] = useState<string>(() => getTodayIso());
  const [dayFilter, setDayFilter] = useState<'all' | 'remaining' | 'completed'>('all');
  const [selectedWeek, setSelectedWeek] = useState<number>(0); // 0 = All weeks
  const [expandedDays, setExpandedDays] = useState<Record<number, boolean>>({ 1: true });

  // Hydrate saved study plan preferences
  useEffect(() => {
    try {
      const saved = localStorage.getItem(PLAN_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as { planId?: StudyPlanId; startDate?: string };
        queueMicrotask(() => {
          if (parsed.planId && STUDY_PLANS.some((p) => p.id === parsed.planId)) {
            setSelectedPlanId(parsed.planId);
          }
          if (parsed.startDate && /^\d{4}-\d{2}-\d{2}$/.test(parsed.startDate)) {
            setStartDate(parsed.startDate);
          }
        });
      }
    } catch {}
  }, []);

  const persistPlan = (planId: StudyPlanId, nextStartDate: string) => {
    try {
      localStorage.setItem(
        PLAN_STORAGE_KEY,
        JSON.stringify({ planId, startDate: nextStartDate })
      );
    } catch {}
  };

  const handleSelectPlan = (planId: StudyPlanId) => {
    setSelectedPlanId(planId);
    setSelectedWeek(0);
    setExpandedDays({ 1: true });
    persistPlan(planId, startDate);
  };

  const handleStartDateChange = (nextDate: string) => {
    if (!nextDate) return;
    setStartDate(nextDate);
    persistPlan(selectedPlanId, nextDate);
  };

  const plan = useMemo(
    () => generateStudyPlan(selectedPlanId, startDate),
    [selectedPlanId, startDate]
  );

  const todayIso = useMemo(() => getTodayIso(), []);

  // Compute live completion stats per day & overall remaining time
  const dayStats = useMemo(() => {
    let completedDays = 0;
    let remainingMinutes = 0;
    let nextDayToStudy = plan.days[0] || null;
    let nextLessonId: string | null = null;
    const enriched = [];

    for (const day of plan.days) {
      let solvedInDay = 0;
      let firstUnsolvedInDay: string | null = null;
      for (const l of day.lessons) {
        if (solvedSet.has(l.id)) {
          solvedInDay++;
        } else {
          remainingMinutes += l.estimatedMinutes;
          if (!firstUnsolvedInDay) firstUnsolvedInDay = l.id;
        }
      }
      const isComplete = day.lessons.length > 0 && solvedInDay === day.lessons.length;
      if (isComplete) completedDays++;
      if (!isComplete && !nextLessonId && firstUnsolvedInDay) {
        nextDayToStudy = day;
        nextLessonId = firstUnsolvedInDay;
      }
      enriched.push({
        ...day,
        solvedCount: solvedInDay,
        isComplete,
        isToday: day.dateIso === todayIso,
        firstUnsolvedId: firstUnsolvedInDay,
        percent:
          day.lessons.length > 0
            ? Math.round((solvedInDay / day.lessons.length) * 100)
            : 0,
      });
    }

    const todayEntry = enriched.find((d) => d.isToday) || null;

    return {
      days: enriched,
      completedDays,
      remainingMinutes,
      nextDayToStudy,
      nextLessonId,
      todayEntry,
    };
  }, [plan.days, solvedSet, todayIso]);

  const visibleDays = useMemo(() => {
    return dayStats.days.filter((day) => {
      if (selectedWeek > 0 && day.weekNumber !== selectedWeek) return false;
      if (dayFilter === 'completed' && !day.isComplete) return false;
      if (dayFilter === 'remaining' && day.isComplete) return false;
      return true;
    });
  }, [dayStats.days, selectedWeek, dayFilter]);

  const toggleDay = (dayNumber: number) => {
    setExpandedDays((prev) => ({ ...prev, [dayNumber]: !prev[dayNumber] }));
  };

  const expandVisibleDays = () => {
    const next: Record<number, boolean> = {};
    for (const d of visibleDays) next[d.dayNumber] = true;
    setExpandedDays(next);
  };

  const collapseAllDays = () => setExpandedDays({});

  const solvedTotal = solvedSet.size;
  const overallPercent =
    COURSE_STATS.totalLessons > 0
      ? Math.round((solvedTotal / COURSE_STATS.totalLessons) * 100)
      : 0;

  return (
    <div className="h-full w-full overflow-y-auto bg-slate-950/30 text-slate-100 select-none">
      <div className="max-w-6xl mx-auto p-4 sm:p-6 flex flex-col gap-6 pb-16">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-slate-800 pb-4">
          <div>
            <div className="flex items-center gap-2 text-cyan-400 text-xs font-bold uppercase tracking-wider mb-1">
              <CalendarDays size={14} />
              <span>Personalized DBMS &amp; SQL Study Roadmap</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-100 tracking-tight">
              Complete the Full Course at Your Pace
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Covers all <strong className="text-slate-200">{COURSE_STATS.totalChapters} Chapters</strong> &amp;{' '}
              <strong className="text-slate-200">{COURSE_STATS.totalLessons} Lessons</strong> ({COURSE_STATS.codingCount} SQL coding + {COURSE_STATS.theoryCount} theory, ~{formatDuration(TOTAL_COURSE_MINUTES)} total study time).
            </p>
          </div>

          <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 shrink-0">
            <Calendar size={14} className="text-cyan-400 shrink-0" />
            <label htmlFor="plan-start-date" className="text-[11px] font-semibold text-slate-400">
              Start Date:
            </label>
            <input
              id="plan-start-date"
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

        {/* 4 Plan Selector Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {STUDY_PLANS.map((cfg) => {
            const isActive = cfg.id === selectedPlanId;
            const avgMins = TOTAL_COURSE_MINUTES / cfg.totalDays;
            const avgLessons = Math.round((COURSE_STATS.totalLessons / cfg.totalDays) * 10) / 10;

            return (
              <button
                key={cfg.id}
                type="button"
                onClick={() => handleSelectPlan(cfg.id)}
                className={`text-left p-4 rounded-xl border transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                  isActive
                    ? 'bg-slate-900 border-cyan-500 shadow-[0_0_20px_rgba(230,145,56,0.12)] ring-1 ring-cyan-500/30'
                    : 'bg-slate-900/60 border-slate-800 hover:border-slate-700 hover:bg-slate-900'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="text-sm font-bold text-slate-100">
                      {cfg.name}
                    </span>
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
                    <span className="font-bold text-cyan-400 font-mono">
                      ~{formatHoursPerDay(avgMins)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-500">Duration</span>
                    <span className="font-semibold text-slate-300">
                      {cfg.totalDays} Days (~{avgLessons}/day)
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-500 mt-0.5">
                    Best for: <span className="text-slate-300">{cfg.recommendedFor}</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Plan Dashboard Strip + Next Up Action */}
        <div className="grid grid-cols-1 lg:grid-cols-[1.6fr_1fr] gap-4">
          {/* Metrics Panel */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 sm:p-5 flex flex-col justify-between gap-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 rounded-lg bg-slate-950/60 border border-slate-800">
                <div className="text-[10px] uppercase tracking-wider font-bold text-slate-500">
                  Daily Target
                </div>
                <div className="text-base font-extrabold text-cyan-400 mt-0.5 font-mono">
                  {formatDuration(plan.avgMinutesPerDay)}
                </div>
                <div className="text-[10px] text-slate-500">~{plan.avgLessonsPerDay} lessons/day</div>
              </div>

              <div className="p-3 rounded-lg bg-slate-950/60 border border-slate-800">
                <div className="text-[10px] uppercase tracking-wider font-bold text-slate-500">
                  Days Completed
                </div>
                <div className="text-base font-extrabold text-slate-100 mt-0.5 font-mono">
                  {dayStats.completedDays}
                  <span className="text-xs font-normal text-slate-500"> / {plan.config.totalDays}</span>
                </div>
                <div className="text-[10px] text-slate-500">{plan.totalWeeks} weeks total</div>
              </div>

              <div className="p-3 rounded-lg bg-slate-950/60 border border-slate-800">
                <div className="text-[10px] uppercase tracking-wider font-bold text-slate-500">
                  Time Remaining
                </div>
                <div className="text-base font-extrabold text-slate-100 mt-0.5 font-mono">
                  {dayStats.remainingMinutes === 0
                    ? 'Done!'
                    : formatDuration(dayStats.remainingMinutes)}
                </div>
                <div className="text-[10px] text-slate-500">
                  of {formatDuration(plan.totalMinutes)} total
                </div>
              </div>

              <div className="p-3 rounded-lg bg-slate-950/60 border border-slate-800">
                <div className="text-[10px] uppercase tracking-wider font-bold text-slate-500">
                  Target Finish
                </div>
                <div className="text-sm font-extrabold text-emerald-400 mt-1 font-mono">
                  {plan.days[plan.days.length - 1]?.dateLabel}
                </div>
                <div className="text-[10px] text-slate-500">{plan.endDateIso}</div>
              </div>
            </div>

            {/* Overall Plan Progress Bar */}
            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-semibold text-slate-300">
                  {plan.config.name} Progress
                </span>
                <span className="font-mono text-slate-400">
                  {solvedTotal} / {COURSE_STATS.totalLessons} lessons ({overallPercent}%)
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

          {/* Next Study Session Card */}
          <div className="bg-slate-900 border border-cyan-500/30 rounded-xl p-4 sm:p-5 flex flex-col justify-between gap-3">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
                  <Target size={13} />
                  {dayStats.todayEntry && !dayStats.todayEntry.isComplete
                    ? `Today's Session — Day ${dayStats.todayEntry.dayNumber}`
                    : dayStats.nextDayToStudy
                    ? `Next Up — Day ${dayStats.nextDayToStudy.dayNumber}`
                    : 'Course Complete'}
                </span>
                {dayStats.nextDayToStudy && (
                  <span className="text-[10px] font-mono text-slate-400 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                    ~{formatDuration(dayStats.nextDayToStudy.estimatedMinutes)}
                  </span>
                )}
              </div>

              {dayStats.nextLessonId && dayStats.nextDayToStudy ? (
                <>
                  <h3 className="text-sm font-bold text-slate-100 mt-2 leading-snug">
                    {dayStats.nextDayToStudy.focusTitle}
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    {dayStats.nextDayToStudy.lessons.length} lessons scheduled ({dayStats.nextDayToStudy.codingCount} coding, {dayStats.nextDayToStudy.theoryCount} theory).
                  </p>
                </>
              ) : (
                <p className="text-xs text-emerald-400 mt-2 font-semibold">
                  You have completed every single lesson in the DBMSQuest curriculum!
                </p>
              )}
            </div>

            {dayStats.nextLessonId && (
              <button
                type="button"
                onClick={() => onSelectProblem(dayStats.nextLessonId!)}
                className="w-full py-2.5 px-4 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all"
              >
                <Play size={13} className="fill-current" />
                <span>Start Next Scheduled Lesson</span>
                <ArrowRight size={13} />
              </button>
            )}
          </div>
        </div>

        {/* 4-Phase Curriculum Overview */}
        <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
            <Layers size={14} className="text-cyan-400" />
            <span>4-Phase Curriculum Structure</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {COURSE_PHASE_GUIDE.map((p) => (
              <div
                key={p.phase}
                className="p-3 rounded-lg bg-slate-950/60 border border-slate-800/80 flex flex-col gap-1"
              >
                <div className="flex items-center justify-between text-[10px] font-bold">
                  <span className="text-cyan-400 uppercase tracking-wider">{p.phase}</span>
                  <span className="text-slate-500 font-mono">
                    {p.chapters} ({p.count})
                  </span>
                </div>
                <div className="text-xs font-bold text-slate-200">{p.title}</div>
                <div className="text-[11px] text-slate-500 leading-relaxed">{p.topics}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Day-by-Day Schedule Controls */}
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-bold text-slate-100">
                Day-by-Day Study Schedule ({visibleDays.length} of {plan.config.totalDays} days)
              </h3>

              {/* Week selector */}
              <select
                value={selectedWeek}
                onChange={(e) => setSelectedWeek(Number(e.target.value))}
                className="bg-slate-900 border border-slate-800 text-slate-300 text-xs font-semibold px-2.5 py-1.5 rounded-md outline-none focus:border-cyan-500 cursor-pointer"
              >
                <option value={0}>All Weeks ({plan.totalWeeks})</option>
                {Array.from({ length: plan.totalWeeks }, (_, i) => i + 1).map((w) => (
                  <option key={w} value={w}>
                    Week {w} (Days {(w - 1) * 7 + 1}–{Math.min(w * 7, plan.config.totalDays)})
                  </option>
                ))}
              </select>

              {/* Status filter */}
              <div className="flex bg-slate-900 p-0.5 rounded-md border border-slate-800 text-[11px]">
                {(
                  [
                    { id: 'all', label: 'All' },
                    { id: 'remaining', label: 'Remaining' },
                    { id: 'completed', label: 'Completed' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setDayFilter(tab.id)}
                    className={`px-2.5 py-1 rounded font-semibold cursor-pointer transition-colors ${
                      dayFilter === tab.id
                        ? 'bg-cyan-500/20 text-cyan-400'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={expandVisibleDays}
                className="px-2.5 py-1 rounded bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 text-[11px] font-semibold cursor-pointer"
              >
                Expand All
              </button>
              <button
                type="button"
                onClick={collapseAllDays}
                className="px-2.5 py-1 rounded bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 text-[11px] font-semibold cursor-pointer"
              >
                Collapse All
              </button>
            </div>
          </div>

          {/* Day Cards List */}
          {visibleDays.length === 0 ? (
            <div className="p-8 text-center bg-slate-900/50 border border-slate-800 rounded-xl text-xs text-slate-500">
              No study days match the selected filter.
            </div>
          ) : (
            <div className="flex flex-col gap-2.5">
              {visibleDays.map((day) => {
                const isExpanded = Boolean(expandedDays[day.dayNumber]);

                return (
                  <div
                    key={day.dayNumber}
                    className={`border rounded-xl overflow-hidden transition-colors ${
                      day.isToday
                        ? 'bg-slate-900 border-cyan-500/60'
                        : day.isComplete
                        ? 'bg-slate-900/50 border-emerald-500/30'
                        : 'bg-slate-900/70 border-slate-800'
                    }`}
                  >
                    {/* Day Header */}
                    <div
                      onClick={() => toggleDay(day.dayNumber)}
                      className="px-4 py-3 flex flex-wrap items-center justify-between gap-3 cursor-pointer hover:bg-slate-900 transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        {isExpanded ? (
                          <ChevronDown size={15} className="text-slate-500 shrink-0" />
                        ) : (
                          <ChevronRight size={15} className="text-slate-500 shrink-0" />
                        )}

                        <div className="flex items-center gap-2 shrink-0">
                          <span
                            className={`px-2 py-0.5 rounded text-xs font-extrabold font-mono ${
                              day.isComplete
                                ? 'bg-emerald-950/50 text-emerald-400 border border-emerald-500/30'
                                : day.isToday
                                ? 'bg-cyan-500 text-slate-950'
                                : 'bg-slate-950 text-slate-300 border border-slate-800'
                            }`}
                          >
                            Day {day.dayNumber}
                          </span>
                          <span className="text-[11px] font-mono text-slate-500">
                            {day.dateLabel}
                          </span>
                          {day.isToday && (
                            <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400 bg-cyan-950/40 border border-cyan-500/30 px-1.5 py-0.5 rounded">
                              Today
                            </span>
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <div
                            className={`text-xs sm:text-sm font-semibold truncate ${
                              day.isComplete ? 'text-emerald-400' : 'text-slate-200'
                            }`}
                          >
                            {day.focusTitle}
                          </div>
                          <div className="text-[10px] text-slate-500 flex flex-wrap items-center gap-2 mt-0.5">
                            <span>Week {day.weekNumber}</span>
                            <span>•</span>
                            <span className="flex items-center gap-1">
                              <Clock size={10} className="text-cyan-400" />
                              ~{formatDuration(day.estimatedMinutes)}
                            </span>
                            <span>•</span>
                            <span>
                              {day.codingCount} coding, {day.theoryCount} theory
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Right progress & quick start */}
                      <div className="flex items-center gap-3 shrink-0">
                        <div className="hidden sm:flex items-center gap-2">
                          <div className="w-20 h-1.5 bg-slate-950 rounded-full overflow-hidden">
                            <div
                              className={`h-full transition-all ${
                                day.isComplete ? 'bg-emerald-500' : 'bg-cyan-500'
                              }`}
                              style={{ width: `${day.percent}%` }}
                            />
                          </div>
                          <span className="text-[11px] font-mono text-slate-400 w-10 text-right">
                            {day.solvedCount}/{day.lessons.length}
                          </span>
                        </div>

                        {day.firstUnsolvedId ? (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onSelectProblem(day.firstUnsolvedId!);
                            }}
                            className="px-2.5 py-1 rounded bg-slate-950 border border-slate-800 hover:border-cyan-500/50 text-cyan-400 text-[11px] font-semibold flex items-center gap-1 cursor-pointer transition-colors"
                          >
                            <Play size={10} className="fill-current" />
                            <span>{day.solvedCount > 0 ? 'Resume' : 'Start'}</span>
                          </button>
                        ) : (
                          <span className="text-emerald-400 text-xs font-bold flex items-center gap-1">
                            <CheckCircle2 size={14} /> Done
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Expanded Day Lessons Checklist */}
                    {isExpanded && (
                      <div className="border-t border-slate-800/80 bg-slate-950/35 divide-y divide-slate-800/50">
                        {day.lessons.map((lesson) => {
                          const isSolved = solvedSet.has(lesson.id);

                          return (
                            <div
                              key={lesson.id}
                              className="px-4 py-2.5 flex items-center justify-between gap-3 hover:bg-slate-900/40 transition-colors"
                            >
                              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                                <button
                                  type="button"
                                  onClick={() => onToggleSolve(lesson.id)}
                                  className="p-0.5 rounded hover:bg-slate-800 cursor-pointer shrink-0"
                                  title={isSolved ? 'Mark Incomplete' : 'Mark Completed'}
                                >
                                  {isSolved ? (
                                    <CheckCircle2 size={15} className="text-emerald-400" />
                                  ) : (
                                    <Circle size={15} className="text-slate-600 hover:text-cyan-400" />
                                  )}
                                </button>

                                <span className="shrink-0">
                                  {lesson.type === 'coding' ? (
                                    <Code2 size={13} className="text-cyan-400" />
                                  ) : (
                                    <BookOpen size={13} className="text-amber-400" />
                                  )}
                                </span>

                                <div className="min-w-0 flex-1">
                                  <button
                                    type="button"
                                    onClick={() => onSelectProblem(lesson.id)}
                                    className={`text-left text-xs font-semibold hover:text-cyan-400 transition-colors cursor-pointer truncate block max-w-full ${
                                      isSolved
                                        ? 'text-slate-400 line-through'
                                        : 'text-slate-200'
                                    }`}
                                  >
                                    {lesson.title}
                                  </button>
                                  <div className="text-[10px] text-slate-500 truncate">
                                    {lesson.chapterTitle}
                                  </div>
                                </div>
                              </div>

                              <div className="flex items-center gap-2 shrink-0">
                                <span
                                  className={`hidden sm:inline text-[10px] font-bold px-1.5 py-0.5 rounded border ${DIFFICULTY_BADGE[lesson.difficulty]}`}
                                >
                                  {lesson.difficulty}
                                </span>
                                <span className="text-[10px] font-mono text-slate-500 w-8 text-right">
                                  {lesson.estimatedMinutes}m
                                </span>
                                <button
                                  type="button"
                                  onClick={() => onSelectProblem(lesson.id)}
                                  className="px-2 py-1 rounded bg-slate-900 border border-slate-800 hover:border-cyan-500/40 text-slate-300 hover:text-cyan-400 text-[10px] font-semibold cursor-pointer transition-colors"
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
          )}
        </div>
      </div>
    </div>
  );
}
