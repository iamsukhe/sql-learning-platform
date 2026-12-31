'use client';

import React, { useState, useRef } from 'react';
import {
  X,
  Trophy,
  Flame,
  Bookmark,
  Code2,
  BookOpen,
  CheckCircle2,
  ArrowRight,
  Download,
  Upload,
  Trash2,
  Layers,
  Clock,
  CalendarDays,
} from 'lucide-react';
import { ProgressStats, ProgressExportData } from '../hooks/useProgress';

export interface CourseOverviewItem {
  id: string;
  label: string;
  solved: number;
  total: number;
  percent: number;
}

interface ProgressModalProps {
  isOpen: boolean;
  onClose: () => void;
  stats: ProgressStats;
  platformCourses?: CourseOverviewItem[];
  allActivityDates?: string[];
  onJumpToProblem: (problemId: string) => void;
  onExport: () => ProgressExportData;
  onImport: (data: Partial<ProgressExportData>) => boolean;
  onReset: () => void;
}

function buildHeatmapDays(activeDates: string[]): { key: string; label: string; active: boolean }[] {
  const activeSet = new Set(activeDates);
  const now = new Date();
  const days: { key: string; label: string; active: boolean }[] = [];
  for (let offset = 83; offset >= 0; offset--) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const label = d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    days.push({ key, label, active: activeSet.has(key) });
  }
  return days;
}

export default function ProgressModal({
  isOpen,
  onClose,
  stats,
  platformCourses,
  allActivityDates,
  onJumpToProblem,
  onExport,
  onImport,
  onReset,
}: ProgressModalProps) {
  const [confirmReset, setConfirmReset] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [chapterFilter, setChapterFilter] = useState<'all' | 'incomplete' | 'completed'>('all');
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleClose = () => {
    setConfirmReset(false);
    setStatusMessage(null);
    onClose();
  };

  const handleExportClick = () => {
    const payload = onExport();
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dbmsquest-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const ok = onImport(parsed);
        setStatusMessage(ok ? 'Progress imported successfully!' : 'Invalid progress file.');
      } catch {
        setStatusMessage('Could not read JSON file.');
      }
      setTimeout(() => setStatusMessage(null), 3000);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const visibleChapters = stats.chapterBreakdown.filter((ch) => {
    if (chapterFilter === 'completed') return ch.solved === ch.total && ch.total > 0;
    if (chapterFilter === 'incomplete') return ch.solved < ch.total;
    return true;
  });

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4 select-none"
      onClick={handleClose}
    >
      <div
        className="bg-slate-900 border border-slate-800 rounded-xl shadow-2xl w-full max-w-3xl max-h-[88vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 bg-slate-950/60 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <Trophy size={18} className="text-cyan-400" />
            <div>
              <h2 className="text-sm font-bold text-slate-100">Learning Progress & Analytics</h2>
              <p className="text-[11px] text-slate-500">
                {stats.totalChapters} Chapters • {stats.totalLessons} Total Lessons ({stats.codingTotal} Coding, {stats.theoryTotal} Theory)
              </p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-100 hover:border-slate-700 cursor-pointer transition-colors"
            title="Close"
          >
            <X size={16} />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-5 overflow-y-auto flex-1 flex flex-col gap-5">
          {/* Unified 4-Course Overview + 12-Week Study Activity Heatmap */}
          {platformCourses && platformCourses.length > 0 && (
            <div className="p-4 rounded-lg bg-slate-950/50 border border-slate-800 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-400">
                  All DevQuest Courses Progress
                </span>
                <span className="text-[11px] font-mono text-slate-400">
                  {platformCourses.reduce((s, c) => s + c.solved, 0)} /{' '}
                  {platformCourses.reduce((s, c) => s + c.total, 0)} Total Completed
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {platformCourses.map((c) => (
                  <div
                    key={c.id}
                    className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 flex flex-col gap-1.5"
                  >
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-bold text-slate-200 truncate">{c.label}</span>
                      <span className="font-mono text-cyan-400 font-bold">{c.percent}%</span>
                    </div>
                    <div className="h-1.5 bg-slate-950 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-cyan-500 to-blue-500"
                        style={{ width: `${c.percent}%` }}
                      />
                    </div>
                    <div className="text-[10px] font-mono text-slate-500">
                      {c.solved} / {c.total}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {allActivityDates && (
            <div className="p-4 rounded-lg bg-slate-950/40 border border-slate-800 flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <CalendarDays size={12} className="text-emerald-400" />
                  12-Week Study Activity Heatmap
                </span>
                <span className="text-[11px] font-mono text-slate-400">
                  {new Set(allActivityDates).size} total active day
                  {new Set(allActivityDates).size === 1 ? '' : 's'}
                </span>
              </div>
              <div className="grid grid-cols-12 sm:grid-cols-[repeat(21,minmax(0,1fr))] gap-1">
                {buildHeatmapDays(allActivityDates).map((day) => (
                  <div
                    key={day.key}
                    title={`${day.label}: ${day.active ? 'Studied ✓' : 'No activity'}`}
                    className={`h-3.5 rounded-[3px] border transition-colors ${
                      day.active
                        ? 'bg-emerald-500 border-emerald-400'
                        : 'bg-slate-900 border-slate-800/80'
                    }`}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Top Summary Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-lg bg-slate-950/50 border border-slate-800 flex flex-col gap-1">
              <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-500">
                <span>Overall</span>
                <CheckCircle2 size={13} className="text-emerald-400" />
              </div>
              <div className="text-xl font-extrabold text-slate-100">
                {stats.overallPercent}%
              </div>
              <div className="text-[11px] text-slate-400">
                {stats.solvedTotal} / {stats.totalLessons} lessons
              </div>
            </div>

            <div className="p-3.5 rounded-lg bg-slate-950/50 border border-slate-800 flex flex-col gap-1">
              <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-500">
                <span>Chapters</span>
                <Layers size={13} className="text-cyan-400" />
              </div>
              <div className="text-xl font-extrabold text-slate-100">
                {stats.completedChapters}
                <span className="text-xs font-normal text-slate-500"> / {stats.totalChapters}</span>
              </div>
              <div className="text-[11px] text-slate-400">Chapters completed</div>
            </div>

            <div className="p-3.5 rounded-lg bg-slate-950/50 border border-slate-800 flex flex-col gap-1">
              <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-500">
                <span>Streak</span>
                <Flame size={13} className="text-amber-400" />
              </div>
              <div className="text-xl font-extrabold text-slate-100">
                {stats.currentStreak}
                <span className="text-xs font-normal text-slate-500"> day{stats.currentStreak === 1 ? '' : 's'}</span>
              </div>
              <div className="text-[11px] text-slate-400">
                {stats.activeDays} active day{stats.activeDays === 1 ? '' : 's'}
              </div>
            </div>

            <div className="p-3.5 rounded-lg bg-slate-950/50 border border-slate-800 flex flex-col gap-1">
              <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-500">
                <span>Saved & Active</span>
                <Bookmark size={13} className="text-cyan-400" />
              </div>
              <div className="text-xl font-extrabold text-slate-100 flex items-baseline gap-2">
                <span>{stats.bookmarkedCount}</span>
                <span className="text-[11px] font-normal text-slate-500 flex items-center gap-1">
                  <Clock size={11} /> {stats.attemptedCount} in progress
                </span>
              </div>
              <div className="text-[11px] text-slate-400">Bookmarked lessons</div>
            </div>
          </div>

          {/* Breakdown Bars: Type & Difficulty */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* By Type */}
            <div className="p-4 rounded-lg bg-slate-950/40 border border-slate-800 flex flex-col gap-3">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                By Lesson Type
              </div>
              <div className="flex flex-col gap-2.5">
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="flex items-center gap-1.5 text-slate-300 font-medium">
                      <Code2 size={13} className="text-cyan-400" /> SQL Coding Problems
                    </span>
                    <span className="text-slate-400 font-mono text-[11px]">
                      {stats.codingSolved} / {stats.codingTotal}
                    </span>
                  </div>
                  <div className="h-1.5 bg-slate-900 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 transition-all"
                      style={{
                        width: stats.codingTotal > 0 ? `${(stats.codingSolved / stats.codingTotal) * 100}%` : '0%',
                      }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="flex items-center gap-1.5 text-slate-300 font-medium">
                      <BookOpen size={13} className="text-amber-400" /> Theory & Concepts
                    </span>
                    <span className="text-slate-400 font-mono text-[11px]">
                      {stats.theorySolved} / {stats.theoryTotal}
                    </span>
                  </div>
                  <div className="h-1.5 bg-slate-900 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-amber-500 transition-all"
                      style={{
                        width: stats.theoryTotal > 0 ? `${(stats.theorySolved / stats.theoryTotal) * 100}%` : '0%',
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* By Difficulty */}
            <div className="p-4 rounded-lg bg-slate-950/40 border border-slate-800 flex flex-col gap-3">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                By Difficulty
              </div>
              <div className="flex flex-col gap-2">
                {[
                  { label: 'Easy', solved: stats.easySolved, total: stats.easyTotal, color: 'bg-emerald-500', text: 'text-emerald-400' },
                  { label: 'Medium', solved: stats.mediumSolved, total: stats.mediumTotal, color: 'bg-amber-500', text: 'text-amber-400' },
                  { label: 'Hard', solved: stats.hardSolved, total: stats.hardTotal, color: 'bg-rose-500', text: 'text-rose-400' },
                ].map((row) => (
                  <div key={row.label}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className={`font-semibold ${row.text}`}>{row.label}</span>
                      <span className="text-slate-400 font-mono text-[11px]">
                        {row.solved} / {row.total}
                      </span>
                    </div>
                    <div className="h-1.5 bg-slate-900 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${row.color} transition-all`}
                        style={{ width: row.total > 0 ? `${(row.solved / row.total) * 100}%` : '0%' }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Continue Banner */}
          {stats.nextUnsolvedId && (
            <div className="flex items-center justify-between gap-3 p-3.5 rounded-lg bg-cyan-950/20 border border-cyan-500/20">
              <div className="text-xs text-slate-300">
                Ready to keep learning? Jump directly to your next unsolved lesson.
              </div>
              <button
                onClick={() => {
                  onJumpToProblem(stats.nextUnsolvedId!);
                  onClose();
                }}
                className="px-3.5 py-1.5 rounded-md bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer shrink-0 hover:from-cyan-400 hover:to-blue-500 transition-all"
              >
                Continue Learning
                <ArrowRight size={13} />
              </button>
            </div>
          )}

          {/* Chapter-by-Chapter Breakdown */}
          <div className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Chapter Progress ({visibleChapters.length} / {stats.totalChapters})
              </h3>
              <div className="flex gap-1 bg-slate-950 p-0.5 rounded border border-slate-800 text-[10px]">
                {(['all', 'incomplete', 'completed'] as const).map((mode) => (
                  <button
                    key={mode}
                    onClick={() => setChapterFilter(mode)}
                    className={`px-2 py-0.5 rounded font-semibold capitalize cursor-pointer transition-colors ${
                      chapterFilter === mode
                        ? 'bg-cyan-500/20 text-cyan-400'
                        : 'text-slate-500 hover:text-slate-300'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>

            <div className="border border-slate-800 rounded-lg divide-y divide-slate-800/70 max-h-64 overflow-y-auto bg-slate-950/30">
              {visibleChapters.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-500">
                  No chapters match this filter.
                </div>
              ) : (
                visibleChapters.map((ch) => (
                  <div
                    key={ch.chapterId}
                    className="px-3.5 py-2.5 flex items-center justify-between gap-3 hover:bg-slate-900/40 transition-colors"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-xs font-semibold truncate ${
                            ch.percent === 100 ? 'text-emerald-400' : 'text-slate-200'
                          }`}
                        >
                          {ch.title}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 mt-1.5">
                        <div className="flex-1 h-1.5 bg-slate-900 rounded-full overflow-hidden max-w-[180px]">
                          <div
                            className={`h-full transition-all ${
                              ch.percent === 100 ? 'bg-emerald-500' : 'bg-cyan-500'
                            }`}
                            style={{ width: `${ch.percent}%` }}
                          />
                        </div>
                        <span className="text-[10px] font-mono text-slate-400">
                          {ch.solved}/{ch.total} ({ch.percent}%)
                        </span>
                      </div>
                    </div>
                    {ch.nextUnsolvedId && (
                      <button
                        onClick={() => {
                          onJumpToProblem(ch.nextUnsolvedId!);
                          onClose();
                        }}
                        className="px-2.5 py-1 rounded text-[10px] font-semibold bg-slate-900 border border-slate-800 text-cyan-400 hover:border-cyan-500/40 hover:bg-slate-800 cursor-pointer shrink-0 transition-colors"
                      >
                        Resume
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Footer: Export / Import / Reset */}
        <div className="px-5 py-3 bg-slate-950/60 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <button
              onClick={handleExportClick}
              className="px-2.5 py-1.5 rounded bg-slate-900 border border-slate-800 text-slate-300 hover:border-slate-700 hover:text-cyan-400 flex items-center gap-1.5 cursor-pointer text-[11px] font-semibold transition-colors"
            >
              <Download size={12} />
              Export Backup
            </button>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="px-2.5 py-1.5 rounded bg-slate-900 border border-slate-800 text-slate-300 hover:border-slate-700 hover:text-cyan-400 flex items-center gap-1.5 cursor-pointer text-[11px] font-semibold transition-colors"
            >
              <Upload size={12} />
              Import Backup
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              onChange={handleImportFile}
              className="hidden"
            />
            {statusMessage && (
              <span className="text-[11px] text-emerald-400 font-semibold">{statusMessage}</span>
            )}
          </div>

          <div>
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="px-2.5 py-1.5 rounded bg-slate-900 border border-slate-800 text-slate-400 hover:text-red-400 hover:border-red-500/40 flex items-center gap-1.5 cursor-pointer text-[11px] font-semibold transition-colors"
              >
                <Trash2 size={12} />
                Reset Progress
              </button>
            ) : (
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] text-red-400 font-semibold">Reset all progress?</span>
                <button
                  type="button"
                  onClick={() => {
                    onReset();
                    setChapterFilter('all');
                    setConfirmReset(false);
                    setStatusMessage('All progress, bookmarks, streaks & saved code reset!');
                    setTimeout(() => setStatusMessage(null), 3500);
                  }}
                  className="px-2.5 py-1 rounded bg-red-600 text-white text-[11px] font-bold hover:bg-red-500 cursor-pointer transition-colors"
                >
                  Confirm Reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-2 py-1 rounded bg-slate-800 text-slate-300 text-[11px] font-semibold hover:bg-slate-700 cursor-pointer transition-colors"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
