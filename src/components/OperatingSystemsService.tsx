'use client';

import React, { useState, useMemo, useEffect } from 'react';
import {
  Cpu,
  CalendarDays,
  BookOpen,
  FileText,
  Search,
  SlidersHorizontal,
  X,
  CheckCircle2,
  Circle,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  Bookmark,
  FolderMinus,
  FolderOpen,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  ListChecks,
  HelpCircle,
  ArrowRight,
  Clock,
  Trash2,
  Play,
  Layers,
  Image as ImageIcon,
  Sliders,
} from 'lucide-react';
import {
  osChapters,
  osLessons,
  osLessonMetaMap,
  OsDifficulty,
} from '../data/operatingSystems';
import { useOsProgress } from '../hooks/useOsProgress';
import MarkdownRenderer, { parseInlineCode } from './MarkdownRenderer';
import OsDiagram from './OsDiagram';
import OsStudyPlan from './OsStudyPlan';
import OsSimulator from './OsSimulator';
import LessonNotesBox from './LessonNotesBox';
import PdfViewer from './PdfViewer';

export type OsProgressApi = ReturnType<typeof useOsProgress>;

interface OperatingSystemsServiceProps {
  osProgress: OsProgressApi;
  initialSubView?: 'lessons' | 'lab' | 'plan' | 'pdf';
  lessonNotes?: Record<string, string>;
  onChangeNote?: (lessonKey: string, text: string) => void;
  onAfterReset?: () => void;
}

const DIFF_DOT: Record<OsDifficulty, string> = {
  Beginner: 'bg-emerald-400',
  Intermediate: 'bg-amber-400',
  Advanced: 'bg-rose-400',
};

const DIFF_BADGE: Record<OsDifficulty, string> = {
  Beginner: 'text-emerald-400 bg-emerald-950/40 border-emerald-500/30',
  Intermediate: 'text-amber-400 bg-amber-950/40 border-amber-500/30',
  Advanced: 'text-rose-400 bg-rose-950/40 border-rose-500/30',
};

export default function OperatingSystemsService({
  osProgress,
  initialSubView = 'lessons',
  lessonNotes,
  onChangeNote,
  onAfterReset,
}: OperatingSystemsServiceProps) {
  const {
    currentLessonId,
    selectLesson,
    solvedSet,
    bookmarkedSet,
    markSolved,
    unmarkSolved,
    toggleSolved,
    toggleBookmark,
    resetProgress,
    stats,
  } = osProgress;

  const [subView, setSubView] = useState<'lessons' | 'lab' | 'plan' | 'pdf'>(initialSubView);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isDesktopCollapsed, setIsDesktopCollapsed] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetCount, setResetCount] = useState(0);

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'unsolved' | 'solved' | 'bookmarked'>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<'all' | OsDifficulty>('all');
  const [diagramOnly, setDiagramOnly] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [expandedChapters, setExpandedChapters] = useState<Record<string, boolean>>({
    [osChapters[0].id]: true,
  });

  const activeMeta = osLessonMetaMap.get(currentLessonId);
  const activeLesson = activeMeta?.lesson || osLessons[0];
  const activeGlobalIndex = activeMeta?.globalIndex ?? 0;

  useEffect(() => {
    if (!activeMeta?.chapterId) return;
    queueMicrotask(() => {
      setExpandedChapters((prev) =>
        prev[activeMeta.chapterId] ? prev : { ...prev, [activeMeta.chapterId]: true }
      );
    });
  }, [activeMeta?.chapterId]);

  const activeFilterCount =
    (statusFilter !== 'all' ? 1 : 0) +
    (difficultyFilter !== 'all' ? 1 : 0) +
    (diagramOnly ? 1 : 0);
  const isFiltering = searchTerm.trim().length > 0 || activeFilterCount > 0;

  const filteredChapters = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return osChapters
      .map((ch) => {
        const chMatches = q.length > 0 && ch.title.toLowerCase().includes(q);
        const lessons = ch.lessons.filter((l) => {
          if (statusFilter === 'solved' && !solvedSet.has(l.id)) return false;
          if (statusFilter === 'unsolved' && solvedSet.has(l.id)) return false;
          if (statusFilter === 'bookmarked' && !bookmarkedSet.has(l.id)) return false;
          if (difficultyFilter !== 'all' && l.difficulty !== difficultyFilter) return false;
          if (diagramOnly && !l.diagram) return false;
          if (q.length > 0 && !chMatches) {
            if (
              !l.title.toLowerCase().includes(q) &&
              !l.description.toLowerCase().includes(q)
            ) {
              return false;
            }
          }
          return true;
        });
        return {
          ...ch,
          totalInChapter: ch.lessons.length,
          solvedInChapter: ch.lessons.filter((l) => solvedSet.has(l.id)).length,
          lessons,
        };
      })
      .filter((ch) => ch.lessons.length > 0 || !isFiltering);
  }, [searchTerm, statusFilter, difficultyFilter, diagramOnly, solvedSet, bookmarkedSet, isFiltering]);

  const filteredLessonCount = useMemo(
    () => filteredChapters.reduce((sum, ch) => sum + ch.lessons.length, 0),
    [filteredChapters]
  );

  const anyExpanded = Object.values(expandedChapters).some(Boolean);
  const toggleChapter = (id: string) =>
    setExpandedChapters((prev) => ({ ...prev, [id]: !prev[id] }));
  const expandAll = () => {
    const next: Record<string, boolean> = {};
    for (const ch of osChapters) next[ch.id] = true;
    setExpandedChapters(next);
  };
  const collapseAll = () => setExpandedChapters({});

  const handleOpenLesson = (id: string) => {
    selectLesson(id);
    setSubView('lessons');
    setIsMobileSidebarOpen(false);
  };

  const handleReset = () => {
    resetProgress();
    setConfirmReset(false);
    setSearchTerm('');
    setStatusFilter('all');
    setDifficultyFilter('all');
    setDiagramOnly(false);
    setExpandedChapters({ [osChapters[0].id]: true });
    setResetCount((c) => c + 1);
    onAfterReset?.();
  };

  const hasPrev = activeGlobalIndex > 0;
  const hasNext = activeGlobalIndex < osLessons.length - 1;
  const isSolved = solvedSet.has(activeLesson.id);
  const isBookmarked = bookmarkedSet.has(activeLesson.id);

  return (
    <div className="grid grid-rows-[48px_1fr] h-full w-full overflow-hidden bg-slate-950 text-slate-100 select-none">
      {/* OS Sub-Header */}
      <div className="flex items-center justify-between px-4 bg-slate-900/80 border-b border-slate-800 gap-2 z-10">
        <div className="flex items-center gap-2 min-w-0">
          {subView === 'lessons' && (
            <>
              <button
                type="button"
                onClick={() => setIsMobileSidebarOpen((o) => !o)}
                className="p-1.5 rounded bg-slate-950 border border-slate-800 text-slate-300 lg:hidden cursor-pointer"
                title="Toggle OS Syllabus Sidebar"
              >
                <Menu size={14} />
              </button>
              <button
                type="button"
                onClick={() => setIsDesktopCollapsed((c) => !c)}
                className="hidden lg:flex p-1.5 rounded bg-slate-950 border border-slate-800 hover:border-cyan-500/50 text-slate-300 hover:text-cyan-400 cursor-pointer transition-colors"
                title={isDesktopCollapsed ? 'Show Syllabus Sidebar' : 'Hide Syllabus Sidebar'}
              >
                {isDesktopCollapsed ? <PanelLeftOpen size={14} /> : <PanelLeftClose size={14} />}
              </button>
            </>
          )}
          <div className="hidden sm:flex items-center gap-1.5 text-xs font-bold text-slate-200 shrink-0">
            <Cpu size={14} className="text-cyan-400" />
            <span>Operating Systems</span>
          </div>

          <div className="flex bg-slate-950 p-0.5 rounded-md border border-slate-800 ml-1 overflow-x-auto gap-0.5">
            <button
              type="button"
              onClick={() => setSubView('lessons')}
              className={`px-2.5 py-1 rounded text-[11px] font-bold flex items-center gap-1.5 cursor-pointer shrink-0 transition-colors ${
                subView === 'lessons'
                  ? 'bg-cyan-500/20 text-cyan-400'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <BookOpen size={12} />
              <span>Lessons &amp; Diagrams</span>
            </button>
            <button
              type="button"
              onClick={() => setSubView('lab')}
              className={`px-2.5 py-1 rounded text-[11px] font-bold flex items-center gap-1.5 cursor-pointer shrink-0 transition-colors ${
                subView === 'lab'
                  ? 'bg-cyan-500/20 text-cyan-400'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Sliders size={12} />
              <span>Algorithm Lab</span>
            </button>
            <button
              type="button"
              onClick={() => setSubView('plan')}
              className={`px-2.5 py-1 rounded text-[11px] font-bold flex items-center gap-1.5 cursor-pointer shrink-0 transition-colors ${
                subView === 'plan'
                  ? 'bg-cyan-500/20 text-cyan-400'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <CalendarDays size={12} />
              <span>Study Plan</span>
            </button>
            <button
              type="button"
              onClick={() => setSubView('pdf')}
              className={`px-2.5 py-1 rounded text-[11px] font-bold flex items-center gap-1.5 cursor-pointer shrink-0 transition-colors ${
                subView === 'pdf'
                  ? 'bg-cyan-500/20 text-cyan-400'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <FileText size={12} />
              <span>CodeHelp Notes PDF</span>
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden md:flex items-center gap-1.5 text-[11px] text-slate-400 bg-slate-950 px-2.5 py-1 rounded-full border border-slate-800 font-semibold">
            <Layers size={12} className="text-cyan-400" />
            <span>
              {stats.solvedTotal}/{stats.totalLessons} ({stats.overallPercent}%)
            </span>
          </div>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="px-2 py-1 rounded bg-slate-950 border border-slate-800 text-slate-400 hover:text-red-400 hover:border-red-500/40 text-[10px] font-semibold flex items-center gap-1 cursor-pointer transition-colors"
              title="Reset Operating Systems progress"
            >
              <Trash2 size={11} />
              <span className="hidden sm:inline">Reset</span>
            </button>
          ) : (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleReset}
                className="px-2 py-1 rounded bg-red-600 text-white text-[10px] font-bold hover:bg-red-500 cursor-pointer"
              >
                Confirm
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-2 py-1 rounded bg-slate-800 text-slate-300 text-[10px] font-semibold cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      {subView === 'pdf' ? (
        <PdfViewer key="codehelp-os-pdf" pdfUrl="/OS_Full_Notes.pdf" />
      ) : subView === 'lab' ? (
        <OsSimulator />
      ) : subView === 'plan' ? (
        <OsStudyPlan
          key={resetCount}
          solvedSet={solvedSet}
          onToggleSolve={toggleSolved}
          onSelectLesson={handleOpenLesson}
        />
      ) : (
        <div
          className={`grid grid-cols-1 h-full w-full overflow-hidden relative ${
            isDesktopCollapsed ? 'lg:grid-cols-1' : 'lg:grid-cols-[310px_1fr]'
          }`}
        >
          {/* Sidebar */}
          <aside
            className={`bg-slate-900 border-r border-slate-800 flex flex-col h-full overflow-hidden shrink-0 transition-transform duration-300 ease-in-out fixed inset-y-0 left-0 z-40 w-[310px] lg:relative lg:inset-auto lg:translate-x-0 ${
              isMobileSidebarOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
            } ${isDesktopCollapsed ? 'lg:hidden' : ''}`}
          >
            <div className="p-3.5 border-b border-slate-800 bg-slate-950/20 flex flex-col gap-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider flex items-center gap-1.5">
                    <span>OS Progress</span>
                    <span className="text-cyan-400 font-bold">{stats.overallPercent}%</span>
                  </div>
                  <div className="text-sm font-bold text-slate-200 mt-0.5">
                    {stats.solvedTotal}
                    <span className="text-xs text-slate-400 font-normal">
                      {' '}
                      / {stats.totalLessons} Lessons
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-500 mt-0.5">
                    {stats.completedChapters}/{stats.totalChapters} Chapters • {stats.diagramCount} Diagrams
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={anyExpanded ? collapseAll : expandAll}
                    className="p-1.5 rounded bg-slate-950 border border-slate-800 hover:border-slate-700 text-slate-400 hover:text-slate-200 cursor-pointer"
                    title={anyExpanded ? 'Collapse All' : 'Expand All'}
                  >
                    {anyExpanded ? (
                      <FolderMinus size={13} className="text-cyan-400" />
                    ) : (
                      <FolderOpen size={13} className="text-cyan-400" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileSidebarOpen(false);
                      if (typeof window !== 'undefined' && window.innerWidth >= 1024) {
                        setIsDesktopCollapsed(true);
                      }
                    }}
                    className="p-1.5 rounded bg-slate-950 border border-slate-800 hover:border-slate-700 text-slate-400 hover:text-slate-100 cursor-pointer"
                    title="Close Sidebar"
                  >
                    <PanelLeftClose size={13} />
                  </button>
                </div>
              </div>

              <div className="h-1.5 w-full bg-slate-950 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 transition-all duration-300"
                  style={{ width: `${stats.overallPercent}%` }}
                />
              </div>

              {stats.nextUnsolvedId && stats.nextUnsolvedId !== currentLessonId && (
                <button
                  type="button"
                  onClick={() => handleOpenLesson(stats.nextUnsolvedId!)}
                  className="w-full py-1.5 px-2.5 rounded bg-cyan-950/30 hover:bg-cyan-950/50 border border-cyan-500/25 text-cyan-400 text-[11px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Play size={11} className="fill-current" />
                  <span>Continue Next Lesson</span>
                </button>
              )}

              {/* Search + Filters */}
              <div className="flex items-center gap-1.5">
                <div className="relative flex-1">
                  <Search size={13} className="absolute left-2.5 top-2 text-slate-500" />
                  <input
                    type="text"
                    placeholder="Search paging, deadlock, semaphore..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-8 pr-7 py-1.5 rounded bg-slate-950 border border-slate-800 text-slate-200 text-xs placeholder-slate-600 outline-none focus:border-cyan-500/80"
                  />
                  {searchTerm && (
                    <button
                      type="button"
                      onClick={() => setSearchTerm('')}
                      className="absolute right-2 top-2 text-slate-500 hover:text-slate-200 cursor-pointer"
                    >
                      <X size={13} />
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setShowFilters((v) => !v)}
                  className={`px-2 py-1.5 rounded border text-xs flex items-center gap-1 cursor-pointer shrink-0 ${
                    showFilters || activeFilterCount > 0
                      ? 'bg-cyan-950/40 border-cyan-500/50 text-cyan-400'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <SlidersHorizontal size={13} />
                  {activeFilterCount > 0 && (
                    <span className="text-[10px] font-bold bg-cyan-500 text-slate-950 rounded-full w-4 h-4 flex items-center justify-center">
                      {activeFilterCount}
                    </span>
                  )}
                </button>
              </div>

              {showFilters && (
                <div className="p-2.5 rounded-lg bg-slate-950/70 border border-slate-800 flex flex-col gap-2 text-[10px]">
                  <div className="flex flex-wrap gap-1">
                    {(
                      [
                        { id: 'all', label: 'All' },
                        { id: 'unsolved', label: 'Unsolved' },
                        { id: 'solved', label: 'Solved' },
                        { id: 'bookmarked', label: `Saved (${stats.bookmarkedCount})` },
                      ] as const
                    ).map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setStatusFilter(s.id)}
                        className={`px-2 py-0.5 rounded font-semibold cursor-pointer ${
                          statusFilter === s.id
                            ? 'bg-cyan-500 text-slate-950'
                            : 'bg-slate-900 text-slate-400 border border-slate-800'
                        }`}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    <select
                      value={difficultyFilter}
                      onChange={(e) => setDifficultyFilter(e.target.value as 'all' | OsDifficulty)}
                      className="bg-slate-900 border border-slate-800 text-slate-300 rounded px-2 py-1 text-[11px] outline-none cursor-pointer"
                    >
                      <option value="all">All Levels</option>
                      <option value="Beginner">Beginner</option>
                      <option value="Intermediate">Intermediate</option>
                      <option value="Advanced">Advanced</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => setDiagramOnly((d) => !d)}
                      className={`px-2 py-1 rounded border text-[11px] font-semibold cursor-pointer ${
                        diagramOnly
                          ? 'bg-cyan-500/20 border-cyan-500/50 text-cyan-400'
                          : 'bg-slate-900 border-slate-800 text-slate-400'
                      }`}
                    >
                      With Diagrams
                    </button>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between text-[10px] text-slate-500">
                <span>
                  {isFiltering ? (
                    <>
                      Showing <strong className="text-slate-300">{filteredChapters.length}</strong>/{stats.totalChapters} ch •{' '}
                      <strong className="text-slate-300">{filteredLessonCount}</strong>/{stats.totalLessons} lessons
                    </>
                  ) : (
                    <>
                      <strong className="text-slate-300">{stats.totalChapters}</strong> Chapters •{' '}
                      <strong className="text-slate-300">{stats.totalLessons}</strong> Lessons
                    </>
                  )}
                </span>
                {isFiltering && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchTerm('');
                      setStatusFilter('all');
                      setDifficultyFilter('all');
                      setDiagramOnly(false);
                    }}
                    className="text-cyan-400 hover:underline font-semibold cursor-pointer"
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>

            {/* Chapter Accordion */}
            <div className="flex-1 overflow-y-auto p-2.5 flex flex-col gap-2">
              {filteredChapters.map((ch) => {
                const isOpen = isFiltering ? true : Boolean(expandedChapters[ch.id]);
                const isChComplete =
                  ch.totalInChapter > 0 && ch.solvedInChapter === ch.totalInChapter;
                const pct =
                  ch.totalInChapter > 0
                    ? Math.round((ch.solvedInChapter / ch.totalInChapter) * 100)
                    : 0;

                return (
                  <div
                    key={ch.id}
                    className="flex flex-col border border-slate-800 rounded-md bg-slate-950/15 overflow-hidden shrink-0"
                  >
                    <div
                      onClick={() => toggleChapter(ch.id)}
                      className="px-3 py-2 flex flex-col gap-1.5 cursor-pointer bg-slate-900/50 hover:bg-slate-900/80 transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                        <div className="flex items-center gap-1.5 min-w-0 flex-1">
                          {isOpen ? (
                            <ChevronDown size={13} className="text-slate-500 shrink-0" />
                          ) : (
                            <ChevronRight size={13} className="text-slate-500 shrink-0" />
                          )}
                          <span
                            className={`break-words whitespace-normal text-left flex-1 leading-snug ${
                              isChComplete ? 'text-emerald-400' : 'text-slate-200'
                            }`}
                          >
                            {ch.title}
                          </span>
                        </div>
                        <span
                          className={`text-[10px] font-mono font-semibold shrink-0 px-1.5 py-0.5 rounded ${
                            isChComplete
                              ? 'bg-emerald-950/50 text-emerald-400 border border-emerald-500/20'
                              : 'text-slate-500 bg-slate-950/60'
                          }`}
                        >
                          {ch.solvedInChapter}/{ch.totalInChapter}
                        </span>
                      </div>
                      <div className="h-[3px] w-full bg-slate-950 rounded-full overflow-hidden">
                        <div
                          className={`h-full transition-all ${
                            isChComplete ? 'bg-emerald-500' : 'bg-cyan-500/80'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>

                    {isOpen && (
                      <div className="flex flex-col py-1 bg-slate-950/20 border-t border-slate-900/60">
                        {ch.lessons.map((lesson) => {
                          const selected = lesson.id === currentLessonId;
                          const solved = solvedSet.has(lesson.id);
                          const bookmarked = bookmarkedSet.has(lesson.id);

                          return (
                            <div
                              key={lesson.id}
                              onClick={() => handleOpenLesson(lesson.id)}
                              className={`group px-3 py-1.5 flex items-center justify-between gap-1.5 cursor-pointer border-l-2 hover:bg-slate-900/40 transition-colors ${
                                selected
                                  ? 'bg-slate-900/65 border-cyan-500'
                                  : 'border-transparent'
                              }`}
                            >
                              <div className="flex items-center gap-2 min-w-0 flex-1">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    toggleSolved(lesson.id);
                                  }}
                                  className="p-0.5 rounded hover:bg-slate-800 shrink-0 cursor-pointer"
                                >
                                  {solved ? (
                                    <CheckCircle2 size={13} className="text-emerald-400" />
                                  ) : (
                                    <Circle size={13} className="text-slate-600" />
                                  )}
                                </button>
                                <span
                                  className={`break-words whitespace-normal text-left flex-1 text-xs py-0.5 leading-snug ${
                                    selected
                                      ? 'text-cyan-400 font-semibold'
                                      : solved
                                      ? 'text-slate-300'
                                      : 'text-slate-400'
                                  }`}
                                >
                                  {lesson.title}
                                </span>
                              </div>

                              <div className="flex items-center gap-1.5 shrink-0">
                                {lesson.diagram && (
                                  <span className="text-cyan-400/80" title="Includes Visual Diagram">
                                    <ImageIcon size={10} />
                                  </span>
                                )}
                                <span
                                  className={`w-1.5 h-1.5 rounded-full ${DIFF_DOT[lesson.difficulty]}`}
                                  title={lesson.difficulty}
                                />
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    toggleBookmark(lesson.id);
                                  }}
                                  className={`p-0.5 rounded transition-opacity cursor-pointer ${
                                    bookmarked
                                      ? 'text-amber-400 opacity-100'
                                      : 'text-slate-600 opacity-0 group-hover:opacity-100 hover:text-amber-400'
                                  }`}
                                >
                                  <Bookmark size={11} className={bookmarked ? 'fill-current' : ''} />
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

            <div className="p-3 border-t border-slate-800 bg-slate-950/15 text-[9.5px] text-slate-500 leading-relaxed">
              Follows the complete <strong className="text-slate-300">CodeHelp Operating Systems</strong> placement curriculum with beginner-friendly analogies, diagrams, and full PDF notes.
            </div>
          </aside>

          {/* Mobile Backdrop */}
          {isMobileSidebarOpen && (
            <div
              className="fixed inset-0 bg-slate-950/60 z-30 lg:hidden cursor-pointer"
              onClick={() => setIsMobileSidebarOpen(false)}
            />
          )}

          {/* Reading & Learning Workspace */}
          <div className="flex flex-col gap-4 p-3 sm:p-4 h-full overflow-y-auto bg-slate-950/20 w-full lg:grid lg:grid-cols-[1.55fr_1fr] lg:overflow-hidden">
            {/* Left: Simple Explanations + Custom Visual Diagram */}
            <div className="bg-slate-900 border border-slate-800 rounded-lg shadow-lg overflow-hidden flex flex-col shrink-0 lg:shrink lg:h-full">
              <div className="flex items-center justify-between px-4 py-3 bg-slate-950/50 border-b border-slate-800 min-h-[48px] gap-2">
                <div className="flex items-center gap-2 font-semibold text-slate-200 text-sm min-w-0">
                  <Cpu size={15} className="text-cyan-400 shrink-0" />
                  <span className="truncate">{activeLesson.title}</span>
                  <span
                    className={`hidden sm:inline text-[10px] font-bold px-2 py-0.5 rounded border shrink-0 ${DIFF_BADGE[activeLesson.difficulty]}`}
                  >
                    {activeLesson.difficulty}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400 bg-cyan-950/40 border border-cyan-500/20 px-2 py-0.5 rounded">
                    {activeLesson.lectureLabel}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleBookmark(activeLesson.id)}
                    className={`p-1.5 rounded border transition-colors cursor-pointer ${
                      isBookmarked
                        ? 'bg-amber-950/30 border-amber-500/40 text-amber-400'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-amber-400'
                    }`}
                  >
                    <Bookmark size={12} className={isBookmarked ? 'fill-current' : ''} />
                  </button>
                  <button
                    type="button"
                    disabled={!hasPrev}
                    onClick={() => hasPrev && handleOpenLesson(osLessons[activeGlobalIndex - 1].id)}
                    className="p-1.5 rounded bg-slate-950 border border-slate-800 text-slate-400 hover:text-slate-100 disabled:opacity-35 cursor-pointer"
                    title="Previous Lesson"
                  >
                    <ChevronLeft size={12} />
                  </button>
                  <button
                    type="button"
                    disabled={!hasNext}
                    onClick={() => hasNext && handleOpenLesson(osLessons[activeGlobalIndex + 1].id)}
                    className="p-1.5 rounded bg-slate-950 border border-slate-800 text-slate-400 hover:text-slate-100 disabled:opacity-35 cursor-pointer"
                    title="Next Lesson"
                  >
                    <ChevronRight size={12} />
                  </button>
                </div>
              </div>

              <div className="p-5 sm:p-6 flex-1 overflow-y-auto select-text">
                {activeLesson.diagram && <OsDiagram type={activeLesson.diagram} />}
                <MarkdownRenderer content={activeLesson.description} />
              </div>
            </div>

            {/* Right: Lesson Dashboard */}
            <div className="bg-slate-900 border border-slate-800 rounded-lg shadow-lg overflow-hidden flex flex-col shrink-0 lg:shrink lg:h-full">
              <div className="flex items-center justify-between px-4 py-3 bg-slate-950/50 border-b border-slate-800 min-h-[48px]">
                <span className="font-semibold text-slate-200 text-sm">Lesson Summary &amp; Check</span>
                <span className="text-[10px] text-slate-400 font-medium bg-slate-950/80 px-2 py-0.5 rounded border border-slate-800 flex items-center gap-1">
                  <Clock size={11} className="text-cyan-400" />
                  ~{activeLesson.estimatedMinutes} min
                </span>
              </div>

              <div className="p-5 sm:p-6 flex-1 overflow-y-auto flex flex-col justify-between select-text">
                <div className="flex flex-col gap-5">
                  {/* Quick Open CodeHelp PDF Button */}
                  <button
                    type="button"
                    onClick={() => setSubView('pdf')}
                    className="p-3 rounded-lg bg-slate-950/60 border border-slate-800 hover:border-cyan-500/40 flex items-center justify-between gap-2 text-xs font-semibold text-slate-200 hover:text-cyan-400 transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <FileText size={13} className="text-cyan-400" />
                      <span>Open Original CodeHelp OS Notes (PDF)</span>
                    </span>
                    <ArrowRight size={13} className="shrink-0" />
                  </button>

                  {/* Key Takeaways */}
                  <div className="p-4 bg-slate-950/40 border border-slate-800/80 rounded-lg">
                    <h4 className="text-[10px] font-bold uppercase tracking-wider text-cyan-400 mb-2.5 flex items-center gap-1.5">
                      <ListChecks size={12} className="text-cyan-400" />
                      Key Takeaways (Remember These!)
                    </h4>
                    <ul className="flex flex-col gap-2">
                      {activeLesson.takeaways.map((item, idx) => (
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

                  {/* Interview Self-Check */}
                  <div className="p-4 bg-slate-950/20 border border-slate-800/60 rounded-lg">
                    <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
                      <HelpCircle size={12} className="text-slate-400" />
                      Interview Self-Check
                    </h4>
                    <ul className="flex flex-col gap-2">
                      {activeLesson.selfCheck.map((q, idx) => (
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

                  {lessonNotes && onChangeNote && (
                    <LessonNotesBox
                      key={`os:${activeLesson.id}`}
                      lessonKey={`os:${activeLesson.id}`}
                      value={lessonNotes[`os:${activeLesson.id}`] || ''}
                      onChange={onChangeNote}
                    />
                  )}
                </div>

                {/* Completion Controls */}
                <div className="mt-6 border-t border-slate-800 pt-4 flex flex-col gap-3 select-none">
                  {isSolved ? (
                    <div className="flex flex-col gap-3">
                      <div className="flex items-start gap-2.5 p-3.5 rounded-lg border bg-emerald-950/20 border-emerald-500/20 text-emerald-400 text-xs leading-relaxed">
                        <CheckCircle2 size={16} className="text-emerald-400 shrink-0 mt-0.5" />
                        <div>
                          <span className="font-semibold text-slate-200">Lesson Completed!</span>
                          <div className="text-slate-400 mt-0.5">
                            Progress synced with your study plan &amp; cloud account.
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => unmarkSolved(activeLesson.id)}
                          className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 hover:text-red-400 text-slate-300 rounded font-semibold text-xs cursor-pointer"
                        >
                          Mark Incomplete
                        </button>
                        {hasNext && (
                          <button
                            type="button"
                            onClick={() => handleOpenLesson(osLessons[activeGlobalIndex + 1].id)}
                            className="flex-1 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 rounded font-semibold text-xs hover:from-cyan-400 hover:to-blue-500 flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            Next Lesson
                            <ArrowRight size={14} />
                          </button>
                        )}
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => markSolved(activeLesson.id)}
                      className="w-full py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 rounded font-semibold text-xs hover:from-cyan-400 hover:to-blue-500 flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <CheckCircle2 size={14} />
                      Mark Lesson as Completed
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
