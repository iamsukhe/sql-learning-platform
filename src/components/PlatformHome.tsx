'use client';

import React from 'react';
import {
  Database,
  Network,
  ArrowRight,
  CalendarDays,
  BookOpen,
  FileText,
  FileCode,
  FileCode2,
  CheckCircle2,
  Layers,
  Flame,
  Bookmark,
  BarChart3,
  Code2,
  Cpu,
  Globe,
  Terminal,
  Play,
  Cloud,
  LogIn,
  Timer,
  Sliders,
  Search,
} from 'lucide-react';
import { ProgressStats } from '../hooks/useProgress';
import { SyncStatus } from '../hooks/useAuthSync';
import { SystemDesignProgressApi } from './SystemDesignService';
import { JavaScriptProgressApi } from './JavaScriptService';
import { OsProgressApi } from './OperatingSystemsService';
import { problemMetaMap } from '../data/problems';
import { sdLessonMetaMap } from '../data/systemDesign';
import { jsLessonMetaMap } from '../data/javascript';
import { osLessonMetaMap } from '../data/operatingSystems';

interface PlatformHomeProps {
  dbmsStats: ProgressStats;
  dbmsCurrentProblemId: string;
  sdProgress: SystemDesignProgressApi;
  jsProgress: JavaScriptProgressApi;
  osProgress: OsProgressApi;
  isAuthenticated: boolean;
  username: string;
  syncStatus: SyncStatus;
  onOpenAuth: () => void;
  onOpenDbms: (subView?: 'sql' | 'plan' | 'notes' | 'cheatsheet' | 'queries50') => void;
  onOpenDbmsProblem: (problemId: string) => void;
  onOpenSystemDesign: (subView?: 'lessons' | 'plan' | 'pdf') => void;
  onOpenSdLesson: (lessonId: string) => void;
  onOpenJavaScript: (subView?: 'lessons' | 'plan' | 'pdf') => void;
  onOpenJsLesson: (lessonId: string) => void;
  onOpenOs: (subView?: 'lessons' | 'lab' | 'plan' | 'pdf') => void;
  onOpenOsLesson: (lessonId: string) => void;
  onOpenDbmsAnalytics: () => void;
  onOpenMockQuiz: () => void;
  onOpenSearch: () => void;
}

const UPCOMING_TRACKS = [
  {
    name: 'Data Structures & Algorithms',
    icon: Terminal,
    summary: 'Arrays, Trees, Graphs, Dynamic Programming & interactive coding patterns.',
    tag: 'Planned',
  },
  {
    name: 'Computer Networks',
    icon: Globe,
    summary: 'TCP/IP deep dive, TLS, Routing, BGP, HTTP/3 & hands-on packet labs.',
    tag: 'Planned',
  },
];

export default function PlatformHome({
  dbmsStats,
  dbmsCurrentProblemId,
  sdProgress,
  jsProgress,
  osProgress,
  isAuthenticated,
  username,
  syncStatus,
  onOpenAuth,
  onOpenDbms,
  onOpenDbmsProblem,
  onOpenSystemDesign,
  onOpenSdLesson,
  onOpenJavaScript,
  onOpenJsLesson,
  onOpenOs,
  onOpenOsLesson,
  onOpenDbmsAnalytics,
  onOpenMockQuiz,
  onOpenSearch,
}: PlatformHomeProps) {
  const sdStats = sdProgress.stats;
  const jsStats = jsProgress.stats;
  const osStats = osProgress.stats;

  const totalLessonsAll =
    dbmsStats.totalLessons +
    sdStats.totalLessons +
    jsStats.totalLessons +
    osStats.totalLessons;
  const totalSolvedAll =
    dbmsStats.solvedTotal +
    sdStats.solvedTotal +
    jsStats.solvedTotal +
    osStats.solvedTotal;
  const combinedPercent =
    totalLessonsAll > 0 ? Math.round((totalSolvedAll / totalLessonsAll) * 100) : 0;

  const totalChaptersAll =
    dbmsStats.totalChapters +
    sdStats.totalChapters +
    jsStats.totalChapters +
    osStats.totalChapters;
  const completedChaptersAll =
    dbmsStats.completedChapters +
    sdStats.completedChapters +
    jsStats.completedChapters +
    osStats.completedChapters;
  const bestStreak = Math.max(
    dbmsStats.currentStreak,
    sdStats.currentStreak,
    jsStats.currentStreak,
    osStats.currentStreak
  );
  const totalBookmarks =
    dbmsStats.bookmarkedCount +
    sdStats.bookmarkedCount +
    jsStats.bookmarkedCount +
    osStats.bookmarkedCount;

  const currentDbmsMeta = problemMetaMap.get(dbmsCurrentProblemId);
  const currentSdMeta = sdLessonMetaMap.get(sdProgress.currentLessonId);
  const currentJsMeta = jsLessonMetaMap.get(jsProgress.currentLessonId);
  const currentOsMeta = osLessonMetaMap.get(osProgress.currentLessonId);

  return (
    <div className="h-full w-full overflow-y-auto bg-slate-950/30 text-slate-100 select-none">
      <div className="max-w-6xl mx-auto p-4 sm:p-6 lg:p-8 flex flex-col gap-7 pb-16">
        {/* Hero Header */}
        <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-slate-800 pb-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-cyan-400 bg-cyan-950/30 border border-cyan-500/25 px-2.5 py-1 rounded-full mb-3">
              <Layers size={12} />
              <span>Unified Engineering Learning Platform</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-100">
              Your Learning Hub &amp; Progress
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1.5 leading-relaxed">
              Master core software engineering subjects in one place. Track unified progress across{' '}
              <strong className="text-slate-200">DBMSQuest</strong>,{' '}
              <strong className="text-slate-200">System Design</strong>,{' '}
              <strong className="text-slate-200">JavaScript</strong>, and{' '}
              <strong className="text-slate-200">Operating Systems</strong> with structured study plans, diagrams, and hands-on practice.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onOpenDbms('sql')}
              className="px-3.5 py-2 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-extrabold text-xs flex items-center gap-1.5 cursor-pointer transition-all"
            >
              <Database size={14} />
              <span>DBMSQuest</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenSystemDesign('lessons')}
              className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 hover:border-cyan-500/60 text-slate-100 hover:text-cyan-400 font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-all"
            >
              <Network size={14} className="text-cyan-400" />
              <span>System Design</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenJavaScript('lessons')}
              className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 hover:border-cyan-500/60 text-slate-100 hover:text-cyan-400 font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-all"
            >
              <FileCode2 size={14} className="text-cyan-400" />
              <span>JavaScript</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenOs('lessons')}
              className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 hover:border-cyan-500/60 text-slate-100 hover:text-cyan-400 font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-all"
            >
              <Cpu size={14} className="text-cyan-400" />
              <span>Operating Systems</span>
            </button>
          </div>
        </section>

        {/* Cloud Sync Account Banner */}
        <section
          className={`rounded-xl p-4 border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
            isAuthenticated
              ? 'bg-emerald-950/60 border-emerald-500/30'
              : 'bg-slate-900 border-slate-800'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 border ${
                isAuthenticated
                  ? 'bg-emerald-950 border-emerald-500/40 text-emerald-400'
                  : 'bg-cyan-950 border-cyan-500/30 text-cyan-400'
              }`}
            >
              <Cloud size={17} />
            </div>
            <div className="min-w-0">
              {isAuthenticated ? (
                <>
                  <div className="text-xs font-bold text-slate-100">
                    Signed in as <span className="text-emerald-400">@{username}</span>
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {syncStatus === 'syncing'
                      ? 'Syncing all 4 DevQuest courses to Firebase...'
                      : syncStatus === 'error'
                      ? 'Cloud sync paused — progress is safely stored locally.'
                      : 'Cloud Sync active — your progress is automatically backed up across devices.'}
                  </div>
                </>
              ) : (
                <>
                  <div className="text-xs font-bold text-slate-100">
                    Save Your Progress to the Cloud
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Create a quick username &amp; password account to sync DBMSQuest, System Design, JavaScript &amp; OS across any device.
                  </div>
                </>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenAuth}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer shrink-0 transition-colors ${
              isAuthenticated
                ? 'bg-slate-950 border border-slate-800 hover:border-cyan-500/50 text-slate-200 hover:text-cyan-400'
                : 'bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-extrabold'
            }`}
          >
            {isAuthenticated ? (
              <>
                <Cloud size={13} />
                <span>Manage Account</span>
              </>
            ) : (
              <>
                <LogIn size={13} />
                <span>Log In / Sign Up</span>
              </>
            )}
          </button>
        </section>

        {/* Combined Learning Progress Overview */}
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Overall Platform Progress
            </h3>
            <button
              type="button"
              onClick={onOpenDbmsAnalytics}
              className="text-[11px] font-semibold text-cyan-400 hover:underline flex items-center gap-1 cursor-pointer"
            >
              <BarChart3 size={12} />
              <span>Unified Analytics &amp; 12-Week Heatmap</span>
            </button>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-col gap-2">
              <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-500">
                <span>Total Completed</span>
                <CheckCircle2 size={14} className="text-emerald-400" />
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-extrabold text-slate-100">{combinedPercent}%</span>
                <span className="text-xs text-slate-400 font-mono">
                  {totalSolvedAll}/{totalLessonsAll}
                </span>
              </div>
              <div className="h-1.5 w-full bg-slate-950 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 transition-all duration-300"
                  style={{ width: `${combinedPercent}%` }}
                />
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-500">
                <span>Chapters Mastered</span>
                <Layers size={14} className="text-cyan-400" />
              </div>
              <div className="text-2xl font-extrabold text-slate-100 font-mono">
                {completedChaptersAll}
                <span className="text-xs font-normal text-slate-500"> / {totalChaptersAll}</span>
              </div>
              <div className="text-[11px] text-slate-400">
                Across 4 active learning tracks
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-500">
                <span>Study Streak</span>
                <Flame size={14} className="text-amber-400" />
              </div>
              <div className="text-2xl font-extrabold text-slate-100 font-mono">
                {bestStreak}
                <span className="text-xs font-normal text-slate-500">
                  {' '}
                  day{bestStreak === 1 ? '' : 's'}
                </span>
              </div>
              <div className="text-[11px] text-slate-400">
                {dbmsStats.activeDays} active study day{dbmsStats.activeDays === 1 ? '' : 's'}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-500">
                <span>Saved Bookmarks</span>
                <Bookmark size={14} className="text-amber-400" />
              </div>
              <div className="text-2xl font-extrabold text-slate-100 font-mono">
                {totalBookmarks}
              </div>
              <div className="text-[11px] text-slate-400">
                {dbmsStats.bookmarkedCount} DBMS • {sdStats.bookmarkedCount} SD • {jsStats.bookmarkedCount} JS • {osStats.bookmarkedCount} OS
              </div>
            </div>
          </div>

          {/* Quick Interactive Tools Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
            <button
              type="button"
              onClick={onOpenMockQuiz}
              className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-cyan-500/50 flex items-center justify-between gap-3 text-left cursor-pointer transition-colors group"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-amber-950/60 border border-amber-500/35 flex items-center justify-center shrink-0">
                  <Timer size={16} className="text-amber-400" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-100 group-hover:text-cyan-400 transition-colors truncate">
                    Placement Mock Quiz
                  </div>
                  <div className="text-[11px] text-slate-500 truncate">
                    Timed 4-subject SDE test
                  </div>
                </div>
              </div>
              <ArrowRight size={13} className="text-slate-600 group-hover:text-cyan-400 shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => onOpenOs('lab')}
              className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-cyan-500/50 flex items-center justify-between gap-3 text-left cursor-pointer transition-colors group"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-cyan-950/60 border border-cyan-500/35 flex items-center justify-center shrink-0">
                  <Sliders size={16} className="text-cyan-400" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-100 group-hover:text-cyan-400 transition-colors truncate">
                    OS Algorithm Lab
                  </div>
                  <div className="text-[11px] text-slate-500 truncate">
                    Live Gantt &amp; Paging sims
                  </div>
                </div>
              </div>
              <ArrowRight size={13} className="text-slate-600 group-hover:text-cyan-400 shrink-0" />
            </button>

            <button
              type="button"
              onClick={onOpenSearch}
              className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-cyan-500/50 flex items-center justify-between gap-3 text-left cursor-pointer transition-colors group"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-emerald-950/60 border border-emerald-500/35 flex items-center justify-center shrink-0">
                  <Search size={16} className="text-emerald-400" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-100 group-hover:text-cyan-400 transition-colors truncate">
                    Quick Search ({totalLessonsAll} Topics)
                  </div>
                  <div className="text-[11px] text-slate-500 truncate">
                    Press ⌘K / Ctrl+K anywhere
                  </div>
                </div>
              </div>
              <ArrowRight size={13} className="text-slate-600 group-hover:text-cyan-400 shrink-0" />
            </button>
          </div>
        </section>

        {/* Available Learning Platforms / Tracks */}
        <section className="flex flex-col gap-3.5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Available Learning Platforms (4 Active Courses)
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
            {/* Course 1: DBMSQuest */}
            <div className="bg-slate-900 border border-slate-800 hover:border-cyan-500/40 rounded-2xl p-5 flex flex-col gap-4 shadow-lg transition-colors">
              <div className="flex items-start justify-between gap-2 min-h-[56px]">
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-cyan-950/50 border border-cyan-500/30 flex items-center justify-center shrink-0 mt-0.5">
                    <Database size={20} className="text-cyan-400" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="text-base font-extrabold text-slate-100 tracking-tight whitespace-nowrap">
                        DBMS<span className="text-cyan-400">Quest</span>
                      </h4>
                      <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-emerald-950/40 text-emerald-400 border border-emerald-500/30 shrink-0">
                        Active
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-snug mt-0.5">
                      Interactive SQL Sandbox &amp; Complete DBMS Course
                    </p>
                  </div>
                </div>
                <span className="text-sm font-extrabold font-mono text-cyan-400 shrink-0">
                  {dbmsStats.overallPercent}%
                </span>
              </div>

              <p className="text-xs text-slate-400 leading-relaxed flex-1">
                Practice live SQLite queries in the browser with automated test evaluation, schema explorer, progressive hints, ER diagrams, real-world projects, and complete DBMS lecture theory.
              </p>

              {/* Progress Bar & Breakdown */}
              <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 flex flex-col gap-2.5">
                <div className="flex items-center justify-between gap-2 text-[11px] whitespace-nowrap">
                  <span className="font-semibold text-slate-300">Course Progress</span>
                  <span className="font-mono text-slate-400">
                    {dbmsStats.solvedTotal}/{dbmsStats.totalLessons} Lessons
                  </span>
                </div>
                <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 transition-all duration-300"
                    style={{ width: `${dbmsStats.overallPercent}%` }}
                  />
                </div>
                <div className="flex items-center justify-between gap-2 pt-0.5 text-[11px] whitespace-nowrap">
                  <span className="flex items-center gap-1 text-slate-400">
                    <Code2 size={11} className="text-cyan-400 shrink-0" />
                    <strong className="text-slate-200">{dbmsStats.codingSolved}</strong>/{dbmsStats.codingTotal} SQL
                  </span>
                  <span className="flex items-center gap-1 text-slate-400">
                    <BookOpen size={11} className="text-amber-400 shrink-0" />
                    <strong className="text-slate-200">{dbmsStats.theorySolved}</strong>/{dbmsStats.theoryTotal} Theory
                  </span>
                  <span className="text-slate-500 font-mono text-[10px]">
                    {dbmsStats.completedChapters}/{dbmsStats.totalChapters} Ch
                  </span>
                </div>
              </div>

              {/* Current Lesson Resume Strip */}
              <div className="flex items-center justify-between gap-3 px-3 py-2 rounded-lg bg-slate-950/40 border border-slate-800/80">
                <div className="min-w-0 flex-1">
                  <div className="text-[10px] text-slate-500 leading-tight">Last visited</div>
                  <div className="text-[11px] text-slate-200 font-semibold truncate mt-0.5">
                    {currentDbmsMeta ? currentDbmsMeta.problem.title : 'Start Course'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenDbmsProblem(dbmsCurrentProblemId)}
                  className="text-[11px] text-cyan-400 hover:underline font-bold shrink-0 whitespace-nowrap cursor-pointer"
                >
                  Resume →
                </button>
              </div>

              {/* Card Actions */}
              <div className="flex flex-col gap-2 pt-3 border-t border-slate-800/80">
                <button
                  type="button"
                  onClick={() => onOpenDbms('sql')}
                  className="w-full py-2.5 px-4 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-extrabold text-xs flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer transition-all"
                >
                  <Play size={12} className="fill-current shrink-0" />
                  <span>Open DBMSQuest</span>
                  <ArrowRight size={13} className="shrink-0" />
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenDbms('plan')}
                    className="py-2 px-3 rounded-lg bg-slate-950 border border-slate-800 hover:border-cyan-500/40 text-slate-300 hover:text-cyan-400 font-semibold text-xs flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors"
                  >
                    <CalendarDays size={13} className="shrink-0" />
                    <span>Study Plan</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenDbms('notes')}
                    className="py-2 px-3 rounded-lg bg-slate-950 border border-slate-800 hover:border-cyan-500/40 text-slate-300 hover:text-cyan-400 font-semibold text-xs flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors"
                  >
                    <BookOpen size={13} className="shrink-0" />
                    <span>Notes</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Course 2: System Design */}
            <div className="bg-slate-900 border border-slate-800 hover:border-cyan-500/40 rounded-2xl p-5 flex flex-col gap-4 shadow-lg transition-colors">
              <div className="flex items-start justify-between gap-2 min-h-[56px]">
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-cyan-950/50 border border-cyan-500/30 flex items-center justify-center shrink-0 mt-0.5">
                    <Network size={20} className="text-cyan-400" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="text-base font-extrabold text-slate-100 tracking-tight whitespace-nowrap">
                        System <span className="text-cyan-400">Design</span>
                      </h4>
                      <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-emerald-950/40 text-emerald-400 border border-emerald-500/30 shrink-0">
                        Active
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-snug mt-0.5">
                      Scalable Backend Architecture &amp; Case Studies
                    </p>
                  </div>
                </div>
                <span className="text-sm font-extrabold font-mono text-cyan-400 shrink-0">
                  {sdStats.overallPercent}%
                </span>
              </div>

              <p className="text-xs text-slate-400 leading-relaxed flex-1">
                Master scalable backend architecture &amp; Gaurav Sen&apos;s complete playlist — LSM-Trees, Bloom Filters, Cassandra Quorum, Rate Limiters, Split-Brain, 15 SVG diagrams, and {sdStats.caseStudyTotal} real-world projects (Tinder, Netflix, BookMyShow, Uber, WhatsApp).
              </p>

              {/* Progress Bar & Breakdown */}
              <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 flex flex-col gap-2.5">
                <div className="flex items-center justify-between gap-2 text-[11px] whitespace-nowrap">
                  <span className="font-semibold text-slate-300">Course Progress</span>
                  <span className="font-mono text-slate-400">
                    {sdStats.solvedTotal}/{sdStats.totalLessons} Topics
                  </span>
                </div>
                <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 transition-all duration-300"
                    style={{ width: `${sdStats.overallPercent}%` }}
                  />
                </div>
                <div className="flex items-center justify-between gap-2 pt-0.5 text-[11px] whitespace-nowrap">
                  <span className="flex items-center gap-1 text-slate-400">
                    <Layers size={11} className="text-cyan-400 shrink-0" />
                    <strong className="text-slate-200">{sdStats.caseStudySolved}</strong>/{sdStats.caseStudyTotal} Projects
                  </span>
                  <span className="flex items-center gap-1 text-slate-400">
                    <BookOpen size={11} className="text-amber-400 shrink-0" />
                    <strong className="text-slate-200">15</strong> Diagrams
                  </span>
                  <span className="text-slate-500 font-mono text-[10px]">
                    {sdStats.completedChapters}/{sdStats.totalChapters} Ch
                  </span>
                </div>
              </div>

              {/* Current Topic Resume Strip */}
              <div className="flex items-center justify-between gap-3 px-3 py-2 rounded-lg bg-slate-950/40 border border-slate-800/80">
                <div className="min-w-0 flex-1">
                  <div className="text-[10px] text-slate-500 leading-tight">Last visited</div>
                  <div className="text-[11px] text-slate-200 font-semibold truncate mt-0.5">
                    {currentSdMeta ? currentSdMeta.lesson.title : 'Start Course'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenSdLesson(sdProgress.currentLessonId)}
                  className="text-[11px] text-cyan-400 hover:underline font-bold shrink-0 whitespace-nowrap cursor-pointer"
                >
                  Resume →
                </button>
              </div>

              {/* Card Actions */}
              <div className="flex flex-col gap-2 pt-3 border-t border-slate-800/80">
                <button
                  type="button"
                  onClick={() => onOpenSystemDesign('lessons')}
                  className="w-full py-2.5 px-4 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-extrabold text-xs flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer transition-all"
                >
                  <Play size={12} className="fill-current shrink-0" />
                  <span>Open System Design</span>
                  <ArrowRight size={13} className="shrink-0" />
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenSystemDesign('plan')}
                    className="py-2 px-3 rounded-lg bg-slate-950 border border-slate-800 hover:border-cyan-500/40 text-slate-300 hover:text-cyan-400 font-semibold text-xs flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors"
                  >
                    <CalendarDays size={13} className="shrink-0" />
                    <span>Study Plan</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenSystemDesign('pdf')}
                    className="py-2 px-3 rounded-lg bg-slate-950 border border-slate-800 hover:border-cyan-500/40 text-slate-300 hover:text-cyan-400 font-semibold text-xs flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors"
                  >
                    <FileText size={13} className="shrink-0" />
                    <span>Notes PDF</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Course 3: JavaScript (Namaste JavaScript) */}
            <div className="bg-slate-900 border border-slate-800 hover:border-cyan-500/40 rounded-2xl p-5 flex flex-col gap-4 shadow-lg transition-colors">
              <div className="flex items-start justify-between gap-2 min-h-[56px]">
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-cyan-950/50 border border-cyan-500/30 flex items-center justify-center shrink-0 mt-0.5">
                    <FileCode2 size={20} className="text-cyan-400" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="text-base font-extrabold text-slate-100 tracking-tight whitespace-nowrap">
                        Java<span className="text-cyan-400">Script</span>
                      </h4>
                      <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-emerald-950/40 text-emerald-400 border border-emerald-500/30 shrink-0">
                        Active
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-snug mt-0.5">
                      Namaste JavaScript — Season 1 &amp; Season 2
                    </p>
                  </div>
                </div>
                <span className="text-sm font-extrabold font-mono text-cyan-400 shrink-0">
                  {jsStats.overallPercent}%
                </span>
              </div>

              <p className="text-xs text-slate-400 leading-relaxed flex-1">
                Master Execution Context, Hoisting, Scope Chain, Closures, Event Loop, V8 Engine, Promises, async/await, and the{' '}
                <code className="text-cyan-400 font-mono">this</code> keyword with{' '}
                {jsStats.totalImages} visual diagrams and a live JS Playground.
              </p>

              {/* Progress Bar & Breakdown */}
              <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 flex flex-col gap-2.5">
                <div className="flex items-center justify-between gap-2 text-[11px] whitespace-nowrap">
                  <span className="font-semibold text-slate-300">Course Progress</span>
                  <span className="font-mono text-slate-400">
                    {jsStats.solvedTotal}/{jsStats.totalLessons} Episodes
                  </span>
                </div>
                <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 transition-all duration-300"
                    style={{ width: `${jsStats.overallPercent}%` }}
                  />
                </div>
                <div className="flex items-center justify-between gap-2 pt-0.5 text-[11px] whitespace-nowrap">
                  <span className="flex items-center gap-1 text-slate-400">
                    <Layers size={11} className="text-cyan-400 shrink-0" />
                    <strong className="text-slate-200">{jsStats.season1Solved}</strong>/{jsStats.season1Total} S1
                  </span>
                  <span className="flex items-center gap-1 text-slate-400">
                    <BookOpen size={11} className="text-amber-400 shrink-0" />
                    <strong className="text-slate-200">{jsStats.season2Solved}</strong>/{jsStats.season2Total} S2
                  </span>
                  <span className="text-slate-500 font-mono text-[10px]">
                    {jsStats.completedChapters}/{jsStats.totalChapters} Ch
                  </span>
                </div>
              </div>

              {/* Current Episode Resume Strip */}
              <div className="flex items-center justify-between gap-3 px-3 py-2 rounded-lg bg-slate-950/40 border border-slate-800/80">
                <div className="min-w-0 flex-1">
                  <div className="text-[10px] text-slate-500 leading-tight">Last visited</div>
                  <div className="text-[11px] text-slate-200 font-semibold truncate mt-0.5">
                    {currentJsMeta ? currentJsMeta.lesson.title : 'Start Course'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenJsLesson(jsProgress.currentLessonId)}
                  className="text-[11px] text-cyan-400 hover:underline font-bold shrink-0 whitespace-nowrap cursor-pointer"
                >
                  Resume →
                </button>
              </div>

              {/* Card Actions */}
              <div className="flex flex-col gap-2 pt-3 border-t border-slate-800/80">
                <button
                  type="button"
                  onClick={() => onOpenJavaScript('lessons')}
                  className="w-full py-2.5 px-4 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-extrabold text-xs flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer transition-all"
                >
                  <Play size={12} className="fill-current shrink-0" />
                  <span>Open JavaScript</span>
                  <ArrowRight size={13} className="shrink-0" />
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenJavaScript('plan')}
                    className="py-2 px-3 rounded-lg bg-slate-950 border border-slate-800 hover:border-cyan-500/40 text-slate-300 hover:text-cyan-400 font-semibold text-xs flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors"
                  >
                    <CalendarDays size={13} className="shrink-0" />
                    <span>Study Plan</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenJavaScript('pdf')}
                    className="py-2 px-3 rounded-lg bg-slate-950 border border-slate-800 hover:border-cyan-500/40 text-slate-300 hover:text-cyan-400 font-semibold text-xs flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors"
                  >
                    <FileText size={13} className="shrink-0" />
                    <span>Notes PDF</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Course 4: Operating Systems (CodeHelp Curriculum) */}
            <div className="bg-slate-900 border border-slate-800 hover:border-cyan-500/40 rounded-2xl p-5 flex flex-col gap-4 shadow-lg transition-colors">
              <div className="flex items-start justify-between gap-2 min-h-[56px]">
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-cyan-950/50 border border-cyan-500/30 flex items-center justify-center shrink-0 mt-0.5">
                    <Cpu size={20} className="text-cyan-400" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="text-base font-extrabold text-slate-100 tracking-tight whitespace-nowrap">
                        Operating <span className="text-cyan-400">Systems</span>
                      </h4>
                      <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-emerald-950/40 text-emerald-400 border border-emerald-500/30 shrink-0">
                        Active
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-snug mt-0.5">
                      CodeHelp Full Curriculum — Beginner-Friendly &amp; Visual
                    </p>
                  </div>
                </div>
                <span className="text-sm font-extrabold font-mono text-cyan-400 shrink-0">
                  {osStats.overallPercent}%
                </span>
              </div>

              <p className="text-xs text-slate-400 leading-relaxed flex-1">
                Learn Kernel, System Calls, Processes, CPU Scheduling, Semaphores, Deadlocks (Banker&apos;s), Paging, TLB, Virtual Memory, and Thrashing in simple everyday language with {osStats.diagramCount} custom visual diagrams &amp; full CodeHelp PDF notes.
              </p>

              {/* Progress Bar & Breakdown */}
              <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 flex flex-col gap-2.5">
                <div className="flex items-center justify-between gap-2 text-[11px] whitespace-nowrap">
                  <span className="font-semibold text-slate-300">Course Progress</span>
                  <span className="font-mono text-slate-400">
                    {osStats.solvedTotal}/{osStats.totalLessons} Lessons
                  </span>
                </div>
                <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 transition-all duration-300"
                    style={{ width: `${osStats.overallPercent}%` }}
                  />
                </div>
                <div className="flex items-center justify-between gap-2 pt-0.5 text-[11px] whitespace-nowrap">
                  <span className="flex items-center gap-1 text-slate-400">
                    <Layers size={11} className="text-cyan-400 shrink-0" />
                    <strong className="text-slate-200">CodeHelp</strong> Lec 1–30+
                  </span>
                  <span className="flex items-center gap-1 text-slate-400">
                    <BookOpen size={11} className="text-amber-400 shrink-0" />
                    <strong className="text-slate-200">{osStats.diagramCount}</strong> Diagrams
                  </span>
                  <span className="text-slate-500 font-mono text-[10px]">
                    {osStats.completedChapters}/{osStats.totalChapters} Ch
                  </span>
                </div>
              </div>

              {/* Current Lesson Resume Strip */}
              <div className="flex items-center justify-between gap-3 px-3 py-2 rounded-lg bg-slate-950/40 border border-slate-800/80">
                <div className="min-w-0 flex-1">
                  <div className="text-[10px] text-slate-500 leading-tight">Last visited</div>
                  <div className="text-[11px] text-slate-200 font-semibold truncate mt-0.5">
                    {currentOsMeta ? currentOsMeta.lesson.title : 'Start Course'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenOsLesson(osProgress.currentLessonId)}
                  className="text-[11px] text-cyan-400 hover:underline font-bold shrink-0 whitespace-nowrap cursor-pointer"
                >
                  Resume →
                </button>
              </div>

              {/* Card Actions */}
              <div className="flex flex-col gap-2 pt-3 border-t border-slate-800/80">
                <button
                  type="button"
                  onClick={() => onOpenOs('lessons')}
                  className="w-full py-2.5 px-4 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-extrabold text-xs flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer transition-all"
                >
                  <Play size={12} className="fill-current shrink-0" />
                  <span>Open Operating Systems</span>
                  <ArrowRight size={13} className="shrink-0" />
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenOs('plan')}
                    className="py-2 px-3 rounded-lg bg-slate-950 border border-slate-800 hover:border-cyan-500/40 text-slate-300 hover:text-cyan-400 font-semibold text-xs flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors"
                  >
                    <CalendarDays size={13} className="shrink-0" />
                    <span>Study Plan</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenOs('pdf')}
                    className="py-2 px-3 rounded-lg bg-slate-950 border border-slate-800 hover:border-cyan-500/40 text-slate-300 hover:text-cyan-400 font-semibold text-xs flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors"
                  >
                    <FileText size={13} className="shrink-0" />
                    <span>Notes PDF</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Study Reference Library + Upcoming Tracks */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Quick Reference PDFs */}
          <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-5 flex flex-col gap-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Quick Reference Library
            </h3>
            <div className="flex flex-col gap-2">
              {[
                {
                  label: 'Gaurav Sen System Design Notes (PDF)',
                  sub: '161-page handwritten architecture notes (Tinder, Netflix, Cassandra, LSM-Trees)',
                  icon: Network,
                  onClick: () => onOpenSystemDesign('pdf'),
                },
                {
                  label: 'Complete DBMS Lecture Notes (PDF)',
                  sub: 'Full textbook slides for fast exam & interview review',
                  icon: BookOpen,
                  onClick: () => onOpenDbms('notes'),
                },
                {
                  label: 'SQL Cheat Sheet (PDF)',
                  sub: 'Quick reference for JOINs, GROUP BY, Window Functions & DDL',
                  icon: FileText,
                  onClick: () => onOpenDbms('cheatsheet'),
                },
                {
                  label: '50 Must-Know SQL Practice Queries (PDF)',
                  sub: 'Curated interview SQL query bank with explanations',
                  icon: FileCode,
                  onClick: () => onOpenDbms('queries50'),
                },
                {
                  label: 'Namaste JavaScript Complete Notes (PDF)',
                  sub: 'Full visual notes for Season 1 & 2 episodes & diagrams',
                  icon: FileCode2,
                  onClick: () => onOpenJavaScript('pdf'),
                },
                {
                  label: 'CodeHelp Operating Systems Full Notes (PDF)',
                  sub: '41-page complete placement notes from Kernel to Thrashing',
                  icon: Cpu,
                  onClick: () => onOpenOs('pdf'),
                },
              ].map(({ label, sub, icon: Icon, onClick }) => (
                <button
                  key={label}
                  type="button"
                  onClick={onClick}
                  className="p-3 rounded-lg bg-slate-950/60 border border-slate-800 hover:border-cyan-500/40 flex items-center justify-between gap-3 text-left cursor-pointer transition-colors group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Icon size={16} className="text-cyan-400 shrink-0" />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-200 group-hover:text-cyan-400 transition-colors truncate">
                        {label}
                      </div>
                      <div className="text-[11px] text-slate-500 truncate">{sub}</div>
                    </div>
                  </div>
                  <ArrowRight size={13} className="text-slate-600 group-hover:text-cyan-400 shrink-0" />
                </button>
              ))}
            </div>
          </div>

          {/* Expanding Platform — Planned Tracks */}
          <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Expanding Platform Roadmap
              </h3>
              <span className="text-[10px] text-slate-500">More subjects coming soon</span>
            </div>
            <div className="flex flex-col gap-2">
              {UPCOMING_TRACKS.map(({ name, icon: Icon, summary, tag }) => (
                <div
                  key={name}
                  className="p-3 rounded-lg bg-slate-950/40 border border-slate-800/70 flex items-center justify-between gap-3 opacity-80"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Icon size={16} className="text-slate-500 shrink-0" />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-300 truncate">{name}</div>
                      <div className="text-[11px] text-slate-500 truncate">{summary}</div>
                    </div>
                  </div>
                  <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-900 text-slate-500 border border-slate-800 shrink-0">
                    {tag}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
