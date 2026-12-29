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
} from 'lucide-react';
import { ProgressStats } from '../hooks/useProgress';
import { SyncStatus } from '../hooks/useAuthSync';
import { SystemDesignProgressApi } from './SystemDesignService';
import { problemMetaMap } from '../data/problems';
import { sdLessonMetaMap } from '../data/systemDesign';

interface PlatformHomeProps {
  dbmsStats: ProgressStats;
  dbmsCurrentProblemId: string;
  sdProgress: SystemDesignProgressApi;
  isAuthenticated: boolean;
  username: string;
  syncStatus: SyncStatus;
  onOpenAuth: () => void;
  onOpenDbms: (subView?: 'sql' | 'plan' | 'notes' | 'cheatsheet' | 'queries50') => void;
  onOpenDbmsProblem: (problemId: string) => void;
  onOpenSystemDesign: (subView?: 'lessons' | 'plan') => void;
  onOpenSdLesson: (lessonId: string) => void;
  onOpenDbmsAnalytics: () => void;
}

const UPCOMING_TRACKS = [
  {
    name: 'Data Structures & Algorithms',
    icon: Terminal,
    summary: 'Arrays, Trees, Graphs, Dynamic Programming & interactive coding patterns.',
    tag: 'Planned',
  },
  {
    name: 'Operating Systems',
    icon: Cpu,
    summary: 'Processes, Threads, Concurrency, Deadlocks, Virtual Memory & File Systems.',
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
  isAuthenticated,
  username,
  syncStatus,
  onOpenAuth,
  onOpenDbms,
  onOpenDbmsProblem,
  onOpenSystemDesign,
  onOpenSdLesson,
  onOpenDbmsAnalytics,
}: PlatformHomeProps) {
  const sdStats = sdProgress.stats;

  const totalLessonsAll = dbmsStats.totalLessons + sdStats.totalLessons;
  const totalSolvedAll = dbmsStats.solvedTotal + sdStats.solvedTotal;
  const combinedPercent =
    totalLessonsAll > 0 ? Math.round((totalSolvedAll / totalLessonsAll) * 100) : 0;

  const totalChaptersAll = dbmsStats.totalChapters + sdStats.totalChapters;
  const completedChaptersAll = dbmsStats.completedChapters + sdStats.completedChapters;
  const bestStreak = Math.max(dbmsStats.currentStreak, sdStats.currentStreak);
  const totalBookmarks = dbmsStats.bookmarkedCount + sdStats.bookmarkedCount;

  const currentDbmsMeta = problemMetaMap.get(dbmsCurrentProblemId);
  const currentSdMeta = sdLessonMetaMap.get(sdProgress.currentLessonId);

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
              <strong className="text-slate-200">System Design</strong>, and upcoming engineering tracks with structured study plans and hands-on practice.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onOpenDbms('sql')}
              className="px-3.5 py-2 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-extrabold text-xs flex items-center gap-1.5 cursor-pointer transition-all"
            >
              <Database size={14} />
              <span>Launch DBMSQuest</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenSystemDesign('lessons')}
              className="px-3.5 py-2 rounded-lg bg-slate-900 border border-slate-700 hover:border-cyan-500/60 text-slate-100 hover:text-cyan-400 font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-all"
            >
              <Network size={14} className="text-cyan-400" />
              <span>Launch System Design</span>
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
                      ? 'Syncing your DBMSQuest & System Design progress to Firebase...'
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
                    Create a quick username &amp; password account to sync DBMSQuest &amp; System Design across any device.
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
              <span>Detailed DBMS Analytics &amp; Backup</span>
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
                Across 2 active learning tracks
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
                {dbmsStats.bookmarkedCount} DBMS • {sdStats.bookmarkedCount} System Design
              </div>
            </div>
          </div>
        </section>

        {/* Available Learning Platforms / Tracks */}
        <section className="flex flex-col gap-3.5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Available Learning Platforms (2 Active Courses)
            </h3>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Course 1: DBMSQuest */}
            <div className="bg-slate-900 border border-slate-800 hover:border-cyan-500/40 rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-5 shadow-lg transition-colors">
              <div className="flex flex-col gap-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-cyan-950/50 border border-cyan-500/30 flex items-center justify-center shrink-0">
                      <Database size={22} className="text-cyan-400" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-lg font-extrabold text-slate-100 tracking-tight">
                          DBMS<span className="text-cyan-400">Quest</span>
                        </h4>
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-950/40 text-emerald-400 border border-emerald-500/30">
                          Active
                        </span>
                      </div>
                      <p className="text-xs text-slate-400">
                        Interactive SQL Sandbox &amp; Complete DBMS Course
                      </p>
                    </div>
                  </div>
                  <span className="text-sm font-extrabold font-mono text-cyan-400">
                    {dbmsStats.overallPercent}%
                  </span>
                </div>

                <p className="text-xs text-slate-400 leading-relaxed">
                  Practice live SQLite queries in the browser with automated test evaluation, schema explorer, progressive hints, ER diagrams, real-world database projects, and complete DBMS lecture theory.
                </p>

                {/* Progress Bar & Breakdown */}
                <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 flex flex-col gap-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-300">Course Progress</span>
                    <span className="font-mono text-slate-400">
                      {dbmsStats.solvedTotal} / {dbmsStats.totalLessons} Lessons •{' '}
                      {dbmsStats.completedChapters}/{dbmsStats.totalChapters} Chapters
                    </span>
                  </div>
                  <div className="h-2 w-full bg-slate-900 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 transition-all duration-300"
                      style={{ width: `${dbmsStats.overallPercent}%` }}
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-2 pt-1 text-[11px]">
                    <div className="flex items-center gap-1.5 text-slate-400">
                      <Code2 size={12} className="text-cyan-400 shrink-0" />
                      <span>
                        <strong className="text-slate-200">{dbmsStats.codingSolved}</strong>/{dbmsStats.codingTotal} SQL
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-400">
                      <BookOpen size={12} className="text-amber-400 shrink-0" />
                      <span>
                        <strong className="text-slate-200">{dbmsStats.theorySolved}</strong>/{dbmsStats.theoryTotal} Theory
                      </span>
                    </div>
                    <div className="text-right text-slate-500 font-mono text-[10px]">
                      E:{dbmsStats.easySolved} M:{dbmsStats.mediumSolved} H:{dbmsStats.hardSolved}
                    </div>
                  </div>
                </div>

                {/* Current Lesson Resume Strip */}
                {currentDbmsMeta && (
                  <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-slate-950/40 border border-slate-800/80 text-[11px]">
                    <div className="min-w-0">
                      <span className="text-slate-500">Last visited: </span>
                      <span className="text-slate-200 font-semibold truncate">
                        {currentDbmsMeta.problem.title}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenDbmsProblem(dbmsCurrentProblemId)}
                      className="text-cyan-400 hover:underline font-bold shrink-0 cursor-pointer"
                    >
                      Resume →
                    </button>
                  </div>
                )}
              </div>

              {/* Card Actions */}
              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800/80">
                <button
                  type="button"
                  onClick={() => onOpenDbms('sql')}
                  className="flex-1 min-w-[150px] py-2.5 px-4 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all"
                >
                  <Play size={12} className="fill-current" />
                  <span>Open DBMSQuest</span>
                  <ArrowRight size={13} />
                </button>
                <button
                  type="button"
                  onClick={() => onOpenDbms('plan')}
                  className="py-2.5 px-3 rounded-lg bg-slate-950 border border-slate-800 hover:border-cyan-500/40 text-slate-300 hover:text-cyan-400 font-semibold text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <CalendarDays size={13} />
                  <span>Study Plan</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenDbms('notes')}
                  className="py-2.5 px-3 rounded-lg bg-slate-950 border border-slate-800 hover:border-cyan-500/40 text-slate-300 hover:text-cyan-400 font-semibold text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <BookOpen size={13} />
                  <span>Notes</span>
                </button>
              </div>
            </div>

            {/* Course 2: System Design */}
            <div className="bg-slate-900 border border-slate-800 hover:border-cyan-500/40 rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-5 shadow-lg transition-colors">
              <div className="flex flex-col gap-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-cyan-950/50 border border-cyan-500/30 flex items-center justify-center shrink-0">
                      <Network size={22} className="text-cyan-400" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-lg font-extrabold text-slate-100 tracking-tight">
                          System <span className="text-cyan-400">Design</span>
                        </h4>
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-950/40 text-emerald-400 border border-emerald-500/30">
                          Active
                        </span>
                      </div>
                      <p className="text-xs text-slate-400">
                        Scalable Backend Architecture, HLD/LLD &amp; Case Studies
                      </p>
                    </div>
                  </div>
                  <span className="text-sm font-extrabold font-mono text-cyan-400">
                    {sdStats.overallPercent}%
                  </span>
                </div>

                <p className="text-xs text-slate-400 leading-relaxed">
                  Learn networking, caching, load balancing, sharding, Kafka, microservices, and distributed systems with 10 architecture diagrams, 16 real-world projects (Uber, WhatsApp, YouTube, S3, Google Docs, ChatGPT), and Big Tech deep dives.
                </p>

                {/* Progress Bar & Breakdown */}
                <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 flex flex-col gap-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-300">Course Progress</span>
                    <span className="font-mono text-slate-400">
                      {sdStats.solvedTotal} / {sdStats.totalLessons} Topics •{' '}
                      {sdStats.completedChapters}/{sdStats.totalChapters} Chapters
                    </span>
                  </div>
                  <div className="h-2 w-full bg-slate-900 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 transition-all duration-300"
                      style={{ width: `${sdStats.overallPercent}%` }}
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-2 pt-1 text-[11px]">
                    <div className="flex items-center gap-1.5 text-slate-400">
                      <Layers size={12} className="text-cyan-400 shrink-0" />
                      <span>
                        <strong className="text-slate-200">{sdStats.caseStudySolved}</strong>/{sdStats.caseStudyTotal} Projects
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-400">
                      <BookOpen size={12} className="text-amber-400 shrink-0" />
                      <span>
                        <strong className="text-slate-200">10</strong> Diagrams
                      </span>
                    </div>
                    <div className="text-right text-slate-500 font-mono text-[10px]">
                      B:{sdStats.beginnerSolved} I:{sdStats.intermediateSolved} A:{sdStats.advancedSolved}
                    </div>
                  </div>
                </div>

                {/* Current Topic Resume Strip */}
                {currentSdMeta && (
                  <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-slate-950/40 border border-slate-800/80 text-[11px]">
                    <div className="min-w-0">
                      <span className="text-slate-500">Last visited: </span>
                      <span className="text-slate-200 font-semibold truncate">
                        {currentSdMeta.lesson.title}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenSdLesson(sdProgress.currentLessonId)}
                      className="text-cyan-400 hover:underline font-bold shrink-0 cursor-pointer"
                    >
                      Resume →
                    </button>
                  </div>
                )}
              </div>

              {/* Card Actions */}
              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800/80">
                <button
                  type="button"
                  onClick={() => onOpenSystemDesign('lessons')}
                  className="flex-1 min-w-[150px] py-2.5 px-4 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all"
                >
                  <Play size={12} className="fill-current" />
                  <span>Open System Design</span>
                  <ArrowRight size={13} />
                </button>
                <button
                  type="button"
                  onClick={() => onOpenSystemDesign('plan')}
                  className="py-2.5 px-3 rounded-lg bg-slate-950 border border-slate-800 hover:border-cyan-500/40 text-slate-300 hover:text-cyan-400 font-semibold text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <CalendarDays size={13} />
                  <span>Study Plan</span>
                </button>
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
                  label: 'Complete DBMS Lecture Notes (PDF)',
                  sub: 'Full textbook slides for fast exam & interview review',
                  icon: BookOpen,
                  view: 'notes' as const,
                },
                {
                  label: 'SQL Cheat Sheet (PDF)',
                  sub: 'Quick reference for JOINs, GROUP BY, Window Functions & DDL',
                  icon: FileText,
                  view: 'cheatsheet' as const,
                },
                {
                  label: '50 Must-Know SQL Practice Queries (PDF)',
                  sub: 'Curated interview SQL query bank with explanations',
                  icon: FileCode,
                  view: 'queries50' as const,
                },
              ].map(({ label, sub, icon: Icon, view }) => (
                <button
                  key={view}
                  type="button"
                  onClick={() => onOpenDbms(view)}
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
