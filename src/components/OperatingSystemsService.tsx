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
  Bookmark,
  FolderMinus,
  FolderOpen,
  PanelLeftClose,
  ArrowRight,
  Play,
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
import { useSharedSidebarState, usePersistedSplit } from '../hooks/useResizableLayout';
import MarkdownRenderer from './MarkdownRenderer';
import OsDiagram from './OsDiagram';
import OsStudyPlan from './OsStudyPlan';
import OsSimulator from './OsSimulator';
import PdfViewer from './PdfViewer';
import CourseSubHeader from './CourseSubHeader';
import LessonHeaderBar from './LessonHeaderBar';
import LessonCompletionPanel from './LessonCompletionPanel';
import {
  ResizableSidebarLayout,
  SidebarResizeHandle,
  ResizableHorizontalSplit,
} from './ResizableWorkspace';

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
  const {
    sidebarWidth,
    setSidebarWidth,
    isDesktopCollapsed,
    setIsDesktopCollapsed,
    toggleDesktopCollapsed,
  } = useSharedSidebarState(300);
  const [colSplitPercent, setColSplitPercent] = usePersistedSplit('devquest-split-os', 58, 30, 75);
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
      {/* Shared Course Sub-Header */}
      <CourseSubHeader
        title="Operating Systems"
        icon={Cpu}
        tabs={[
          { id: 'lessons', label: 'Lessons & Diagrams', shortLabel: 'Lessons', icon: BookOpen },
          { id: 'lab', label: 'Algorithm Lab', shortLabel: 'Lab', icon: Sliders },
          { id: 'plan', label: 'Study Plan', shortLabel: 'Plan', icon: CalendarDays },
          { id: 'pdf', label: 'CodeHelp Notes PDF', shortLabel: 'PDF', icon: FileText },
        ]}
        activeTab={subView}
        onSelectTab={setSubView}
        showSidebarToggles={subView === 'lessons'}
        isDesktopCollapsed={isDesktopCollapsed}
        onToggleMobileSidebar={() => setIsMobileSidebarOpen((o) => !o)}
        onToggleDesktopSidebar={toggleDesktopCollapsed}
        sidebarLabel="OS Syllabus Sidebar"
        progressLabel={`${stats.solvedTotal}/${stats.totalLessons} (${stats.overallPercent}%)`}
        onConfirmReset={handleReset}
        resetTitle="Reset Operating Systems progress"
      />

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
        <ResizableSidebarLayout
          sidebarWidth={sidebarWidth}
          isDesktopCollapsed={isDesktopCollapsed}
          isMobileSidebarOpen={isMobileSidebarOpen}
          onCloseMobileSidebar={() => setIsMobileSidebarOpen(false)}
          sidebar={
            <aside
              className={`bg-slate-900 border-r border-slate-800 flex flex-col h-full overflow-hidden shrink-0 transition-transform duration-300 ease-in-out fixed inset-y-0 left-0 z-40 w-[310px] lg:w-full lg:relative lg:inset-auto lg:translate-x-0 ${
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
            <SidebarResizeHandle width={sidebarWidth} onWidthChange={setSidebarWidth} />
          </aside>
          }
        >
          {/* Reading & Learning Workspace (Shared Resizable Split) */}
          <ResizableHorizontalSplit
            splitPercent={colSplitPercent}
            onSplitChange={setColSplitPercent}
            left={
              <div className="bg-slate-900 border border-slate-800 rounded-lg shadow-lg overflow-hidden flex flex-col shrink-0 lg:shrink lg:h-full">
                <LessonHeaderBar
                  icon={Cpu}
                  title={activeLesson.title}
                  difficulty={activeLesson.difficulty}
                  difficultyBadgeClass={DIFF_BADGE[activeLesson.difficulty]}
                  tagLabel={activeLesson.lectureLabel}
                  isBookmarked={isBookmarked}
                  hasPrev={hasPrev}
                  hasNext={hasNext}
                  onToggleBookmark={() => toggleBookmark(activeLesson.id)}
                  onPrev={() => hasPrev && handleOpenLesson(osLessons[activeGlobalIndex - 1].id)}
                  onNext={() => hasNext && handleOpenLesson(osLessons[activeGlobalIndex + 1].id)}
                  prevTitle="Previous Lesson"
                  nextTitle="Next Lesson"
                />

                <div className="p-5 sm:p-6 flex-1 overflow-y-auto select-text">
                  {activeLesson.diagram && <OsDiagram type={activeLesson.diagram} />}
                  <MarkdownRenderer content={activeLesson.description} />
                </div>
              </div>
            }
            right={
              <LessonCompletionPanel
                headerTitle="Lesson Summary & Check"
                timeLabel={`~${activeLesson.estimatedMinutes} min`}
                topSlot={
                  <button
                    type="button"
                    onClick={() => setSubView('pdf')}
                    className="p-3 rounded-lg bg-slate-950/60 border border-slate-800 hover:border-cyan-500/40 flex items-center justify-between gap-2 text-xs font-semibold text-slate-200 hover:text-cyan-400 transition-colors cursor-pointer select-none"
                  >
                    <span className="flex items-center gap-2">
                      <FileText size={13} className="text-cyan-400" />
                      <span>Open Original CodeHelp OS Notes (PDF)</span>
                    </span>
                    <ArrowRight size={13} className="shrink-0" />
                  </button>
                }
                takeawaysTitle="Key Takeaways (Remember These!)"
                takeaways={activeLesson.takeaways}
                selfCheckTitle="Interview Self-Check"
                selfCheck={activeLesson.selfCheck}
                noteKey={lessonNotes && onChangeNote ? `os:${activeLesson.id}` : undefined}
                noteValue={lessonNotes?.[`os:${activeLesson.id}`] || ''}
                onChangeNote={onChangeNote}
                isSolved={isSolved}
                completedTitle="Lesson Completed!"
                completedSubtitle="Progress synced with your study plan & cloud account."
                markCompleteLabel="Mark Lesson as Completed"
                nextLabel="Next Lesson"
                hasNext={hasNext}
                onMarkSolved={() => markSolved(activeLesson.id)}
                onUnmarkSolved={() => unmarkSolved(activeLesson.id)}
                onNext={() => hasNext && handleOpenLesson(osLessons[activeGlobalIndex + 1].id)}
              />
            }
          />
        </ResizableSidebarLayout>
      )}
    </div>
  );
}
