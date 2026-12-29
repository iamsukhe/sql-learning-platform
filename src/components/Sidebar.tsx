'use client';

import React, { useState, useMemo, useEffect, useRef } from 'react';
import { chapters } from '../data/problems';
import { ProgressStats } from '../hooks/useProgress';
import {
  Search,
  CheckCircle2,
  Circle,
  Database,
  ChevronDown,
  ChevronRight,
  FolderMinus,
  FolderOpen,
  SlidersHorizontal,
  X,
  Bookmark,
  Code2,
  BookOpen,
  BarChart3,
  Clock,
  Play,
  PanelLeftClose,
} from 'lucide-react';

type StatusFilter = 'all' | 'unsolved' | 'solved' | 'attempted' | 'bookmarked';
type TypeFilter = 'all' | 'coding' | 'theory';
type DifficultyFilter = 'all' | 'Easy' | 'Medium' | 'Hard';

interface SidebarProps {
  currentProblemId: string;
  onSelectProblem: (id: string) => void;
  solvedSet: Set<string>;
  attemptedSet: Set<string>;
  bookmarkedSet: Set<string>;
  stats: ProgressStats;
  isOpen: boolean;
  isDesktopCollapsed: boolean;
  width: number;
  onWidthChange: (width: number) => void;
  onClose: () => void;
  onToggleSolve: (id: string) => void;
  onToggleBookmark: (id: string) => void;
  onOpenProgressModal: () => void;
}

const DIFFICULTY_DOT: Record<'Easy' | 'Medium' | 'Hard', string> = {
  Easy: 'bg-emerald-400',
  Medium: 'bg-amber-400',
  Hard: 'bg-rose-400',
};

const Sidebar = React.memo(function Sidebar({
  currentProblemId,
  onSelectProblem,
  solvedSet,
  attemptedSet,
  bookmarkedSet,
  stats,
  isOpen,
  isDesktopCollapsed,
  width,
  onWidthChange,
  onClose,
  onToggleSolve,
  onToggleBookmark,
  onOpenProgressModal,
}: SidebarProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<DifficultyFilter>('all');
  const [showFilters, setShowFilters] = useState(false);

  const [expandedChapters, setExpandedChapters] = useState<{ [chapterId: string]: boolean }>({});
  const activeLessonRef = useRef<HTMLDivElement | null>(null);

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    const startX = e.clientX;
    const startWidth = width;

    const handleMouseMove = (moveEvent: MouseEvent) => {
      const deltaX = moveEvent.clientX - startX;
      const newWidth = Math.max(240, Math.min(520, startWidth + deltaX));
      onWidthChange(newWidth);
    };

    const handleMouseUp = () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.body.classList.remove('select-none', 'cursor-col-resize');
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    document.body.classList.add('select-none', 'cursor-col-resize');
  };

  const activeChapterId = useMemo(() => {
    const parentCh = chapters.find((ch) => ch.lessons.some((l) => l.id === currentProblemId));
    return parentCh?.id || '';
  }, [currentProblemId]);

  const isActiveChapterExpanded = expandedChapters[activeChapterId];

  useEffect(() => {
    if (activeLessonRef.current && isActiveChapterExpanded) {
      const timer = setTimeout(() => {
        activeLessonRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'nearest',
        });
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [currentProblemId, isActiveChapterExpanded]);

  // Load expanded chapters from localStorage on mount
  useEffect(() => {
    const saved =
      localStorage.getItem('dbmsquest-expanded-chapters') ||
      localStorage.getItem('sqlquest-expanded-chapters');
    if (saved) {
      queueMicrotask(() => {
        try {
          setExpandedChapters(JSON.parse(saved));
        } catch {}
      });
    }
  }, []);

  // Auto-expand active chapter when current problem changes
  useEffect(() => {
    if (!activeChapterId) return;
    queueMicrotask(() => {
      setExpandedChapters((prev) => {
        if (prev[activeChapterId]) return prev;
        const next = { ...prev, [activeChapterId]: true };
        try {
          localStorage.setItem('dbmsquest-expanded-chapters', JSON.stringify(next));
        } catch {}
        return next;
      });
    });
  }, [activeChapterId]);

  const toggleChapter = (chapterId: string) => {
    setExpandedChapters((prev) => {
      const next = { ...prev, [chapterId]: !prev[chapterId] };
      try {
        localStorage.setItem('dbmsquest-expanded-chapters', JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const collapseAll = () => {
    setExpandedChapters({});
    try {
      localStorage.setItem('dbmsquest-expanded-chapters', JSON.stringify({}));
    } catch {}
  };

  const expandAll = () => {
    const allOpen: Record<string, boolean> = {};
    for (const ch of chapters) allOpen[ch.id] = true;
    setExpandedChapters(allOpen);
    try {
      localStorage.setItem('dbmsquest-expanded-chapters', JSON.stringify(allOpen));
    } catch {}
  };

  const activeFilterCount =
    (statusFilter !== 'all' ? 1 : 0) +
    (typeFilter !== 'all' ? 1 : 0) +
    (difficultyFilter !== 'all' ? 1 : 0);

  const isFiltering = searchTerm.trim().length > 0 || activeFilterCount > 0;

  const clearAllFilters = () => {
    setSearchTerm('');
    setStatusFilter('all');
    setTypeFilter('all');
    setDifficultyFilter('all');
  };

  // Filter chapters & lessons with O(1) set lookups
  const filteredChapters = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    return chapters
      .map((ch) => {
        const chapterMatchesQuery = query.length > 0 && ch.title.toLowerCase().includes(query);

        const filteredLessons = ch.lessons.filter((lesson) => {
          // Status filter
          if (statusFilter === 'solved' && !solvedSet.has(lesson.id)) return false;
          if (statusFilter === 'unsolved' && solvedSet.has(lesson.id)) return false;
          if (statusFilter === 'attempted' && (!attemptedSet.has(lesson.id) || solvedSet.has(lesson.id))) return false;
          if (statusFilter === 'bookmarked' && !bookmarkedSet.has(lesson.id)) return false;

          // Type filter
          if (typeFilter !== 'all' && lesson.type !== typeFilter) return false;

          // Difficulty filter
          if (difficultyFilter !== 'all' && lesson.difficulty !== difficultyFilter) return false;

          // Search term (if chapter title matched, still keep lessons that pass other filters)
          if (query.length > 0 && !chapterMatchesQuery) {
            const titleMatch = lesson.title.toLowerCase().includes(query);
            const idMatch = lesson.id.toLowerCase().includes(query);
            const descMatch = lesson.description.toLowerCase().includes(query);
            if (!titleMatch && !idMatch && !descMatch) return false;
          }

          return true;
        });

        return {
          ...ch,
          totalLessonsInChapter: ch.lessons.length,
          chapterSolvedTotal: ch.lessons.filter((l) => solvedSet.has(l.id)).length,
          lessons: filteredLessons,
        };
      })
      .filter((ch) => ch.lessons.length > 0 || !isFiltering);
  }, [searchTerm, statusFilter, typeFilter, difficultyFilter, solvedSet, attemptedSet, bookmarkedSet, isFiltering]);

  const filteredLessonCount = useMemo(
    () => filteredChapters.reduce((sum, ch) => sum + ch.lessons.length, 0),
    [filteredChapters]
  );

  const anyExpanded = Object.values(expandedChapters).some(Boolean);

  return (
    <aside
      style={{ '--sidebar-width': `${width}px` } as React.CSSProperties}
      className={`bg-slate-900 border-r border-slate-800 flex flex-col h-full overflow-hidden shrink-0 transition-transform duration-300 ease-in-out fixed inset-y-0 left-0 z-40 w-[300px] lg:relative lg:inset-auto lg:translate-x-0 lg:w-[var(--sidebar-width)] ${
        isOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
      } ${isDesktopCollapsed ? 'lg:hidden' : ''}`}
    >
      {/* Stats & Controls Header */}
      <div className="p-3.5 border-b border-slate-800 bg-slate-950/20 flex flex-col gap-3">
        {/* Progress Overview Row */}
        <div className="flex justify-between items-start gap-2">
          <button
            onClick={onOpenProgressModal}
            className="text-left group cursor-pointer flex-1 min-w-0"
            title="Open detailed progress dashboard"
          >
            <div className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider flex items-center gap-1.5">
              <span>Course Progress</span>
              <span className="text-cyan-400 font-bold">{stats.overallPercent}%</span>
            </div>
            <div className="text-sm font-bold text-slate-200 flex items-baseline gap-1.5 mt-0.5 group-hover:text-cyan-400 transition-colors">
              <span>
                {stats.solvedTotal}
                <span className="text-xs text-slate-400 font-normal"> / {stats.totalLessons} Lessons</span>
              </span>
            </div>
            <div className="text-[10px] text-slate-500 mt-0.5">
              {stats.completedChapters}/{stats.totalChapters} Chapters • {stats.codingSolved}/{stats.codingTotal} Coding
            </div>
          </button>

          <div className="flex items-center gap-1 shrink-0">
            <button
              onClick={onOpenProgressModal}
              className="p-1.5 rounded bg-slate-950 border border-slate-800 hover:border-cyan-500/50 text-slate-400 hover:text-cyan-400 transition-colors cursor-pointer"
              title="View Detailed Progress Analytics"
            >
              <BarChart3 size={13} />
            </button>
            <button
              onClick={anyExpanded ? collapseAll : expandAll}
              className="p-1.5 rounded bg-slate-950 border border-slate-800 hover:border-slate-700 text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
              title={anyExpanded ? 'Collapse All Chapters' : 'Expand All Chapters'}
            >
              {anyExpanded ? <FolderMinus size={13} className="text-cyan-400" /> : <FolderOpen size={13} className="text-cyan-400" />}
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded bg-slate-950 border border-slate-800 hover:border-slate-700 text-slate-400 hover:text-slate-100 transition-colors cursor-pointer"
              title="Close Sidebar"
              aria-label="Close Sidebar"
            >
              <PanelLeftClose size={13} />
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="h-1.5 w-full bg-slate-950 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 transition-all duration-300"
            style={{ width: `${stats.overallPercent}%` }}
          />
        </div>

        {/* Quick Continue Button */}
        {stats.nextUnsolvedId && stats.nextUnsolvedId !== currentProblemId && (
          <button
            onClick={() => onSelectProblem(stats.nextUnsolvedId!)}
            className="w-full py-1.5 px-2.5 rounded bg-cyan-950/30 hover:bg-cyan-950/50 border border-cyan-500/25 text-cyan-400 text-[11px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
          >
            <Play size={11} className="fill-current" />
            <span>Continue Next Unsolved</span>
          </button>
        )}

        {/* Search + Filter Toggle */}
        <div className="flex items-center gap-1.5">
          <div className="relative flex-1">
            <Search size={13} className="absolute left-2.5 top-2 text-slate-500" />
            <input
              type="text"
              placeholder="Search chapters, lessons, SQL..."
              className="w-full pl-8 pr-7 py-1.5 rounded bg-slate-950 border border-slate-800 text-slate-200 text-xs placeholder-slate-600 outline-none focus:border-cyan-500/80 transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-2 top-2 text-slate-500 hover:text-slate-200 cursor-pointer"
                title="Clear search"
              >
                <X size={13} />
              </button>
            )}
          </div>
          <button
            onClick={() => setShowFilters((v) => !v)}
            className={`px-2 py-1.5 rounded border text-xs flex items-center gap-1 cursor-pointer transition-colors shrink-0 ${
              showFilters || activeFilterCount > 0
                ? 'bg-cyan-950/40 border-cyan-500/50 text-cyan-400'
                : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
            title="Filter by status, type, or difficulty"
          >
            <SlidersHorizontal size={13} />
            {activeFilterCount > 0 && (
              <span className="text-[10px] font-bold bg-cyan-500 text-slate-950 rounded-full w-4 h-4 flex items-center justify-center">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>

        {/* Collapsible Filter Controls */}
        {showFilters && (
          <div className="p-2.5 rounded-lg bg-slate-950/70 border border-slate-800 flex flex-col gap-2 text-[10px]">
            {/* Status Filter */}
            <div className="flex flex-col gap-1">
              <span className="text-slate-500 font-bold uppercase tracking-wider">Status</span>
              <div className="flex flex-wrap gap-1">
                {(
                  [
                    { id: 'all', label: 'All' },
                    { id: 'unsolved', label: 'Unsolved' },
                    { id: 'solved', label: 'Solved' },
                    { id: 'attempted', label: 'In Progress' },
                    { id: 'bookmarked', label: `Saved (${stats.bookmarkedCount})` },
                  ] as { id: StatusFilter; label: string }[]
                ).map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setStatusFilter(item.id)}
                    className={`px-2 py-0.5 rounded font-semibold cursor-pointer transition-colors ${
                      statusFilter === item.id
                        ? 'bg-cyan-500 text-slate-950'
                        : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Type & Difficulty Row */}
            <div className="grid grid-cols-2 gap-2">
              <div className="flex flex-col gap-1">
                <span className="text-slate-500 font-bold uppercase tracking-wider">Type</span>
                <select
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value as TypeFilter)}
                  className="bg-slate-900 border border-slate-800 text-slate-300 rounded px-2 py-1 text-[11px] outline-none focus:border-cyan-500 cursor-pointer"
                >
                  <option value="all">All Types</option>
                  <option value="coding">Coding ({stats.codingTotal})</option>
                  <option value="theory">Theory ({stats.theoryTotal})</option>
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-slate-500 font-bold uppercase tracking-wider">Difficulty</span>
                <select
                  value={difficultyFilter}
                  onChange={(e) => setDifficultyFilter(e.target.value as DifficultyFilter)}
                  className="bg-slate-900 border border-slate-800 text-slate-300 rounded px-2 py-1 text-[11px] outline-none focus:border-cyan-500 cursor-pointer"
                >
                  <option value="all">All Levels</option>
                  <option value="Easy">Easy ({stats.easyTotal})</option>
                  <option value="Medium">Medium ({stats.mediumTotal})</option>
                  <option value="Hard">Hard ({stats.hardTotal})</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Live Chapter & Lesson Counts Bar */}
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
              onClick={clearAllFilters}
              className="text-cyan-400 hover:underline font-semibold cursor-pointer"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Chapters Accordion List */}
      <div className="flex-1 overflow-y-auto p-2.5 flex flex-col gap-2">
        {filteredChapters.length === 0 ? (
          <div className="text-center py-10 px-4 flex flex-col items-center gap-2 text-slate-500 text-xs">
            <span>No chapters or lessons match your search/filters.</span>
            <button
              onClick={clearAllFilters}
              className="px-3 py-1 rounded bg-slate-950 border border-slate-800 text-cyan-400 hover:border-cyan-500/40 font-semibold text-[11px] cursor-pointer"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          filteredChapters.map((chapter) => {
            const isChapterOpen = isFiltering ? true : Boolean(expandedChapters[chapter.id]);
            const isChapterCompleted =
              chapter.totalLessonsInChapter > 0 &&
              chapter.chapterSolvedTotal === chapter.totalLessonsInChapter;
            const chPercent =
              chapter.totalLessonsInChapter > 0
                ? Math.round((chapter.chapterSolvedTotal / chapter.totalLessonsInChapter) * 100)
                : 0;

            return (
              <div
                key={chapter.id}
                className="flex flex-col border border-slate-800 rounded-md bg-slate-950/15 overflow-hidden shrink-0"
              >
                {/* Accordion Header */}
                <div
                  className="px-3 py-2 flex flex-col gap-1.5 cursor-pointer bg-slate-900/50 hover:bg-slate-900/80 transition-colors select-none"
                  onClick={() => toggleChapter(chapter.id)}
                >
                  <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                    <div className="flex items-center gap-1.5 min-w-0 flex-1">
                      {isChapterOpen ? (
                        <ChevronDown size={13} className="text-slate-500 shrink-0" />
                      ) : (
                        <ChevronRight size={13} className="text-slate-500 shrink-0" />
                      )}
                      <span
                        className={`break-words whitespace-normal text-left flex-1 leading-snug ${
                          isChapterCompleted ? 'text-emerald-400' : 'text-slate-200'
                        }`}
                      >
                        {chapter.title}
                      </span>
                    </div>
                    <span
                      className={`text-[10px] font-mono font-semibold shrink-0 px-1.5 py-0.5 rounded ${
                        isChapterCompleted
                          ? 'bg-emerald-950/50 text-emerald-400 border border-emerald-500/20'
                          : 'text-slate-500 bg-slate-950/60'
                      }`}
                      title={`${chapter.chapterSolvedTotal} of ${chapter.totalLessonsInChapter} lessons completed`}
                    >
                      {chapter.chapterSolvedTotal}/{chapter.totalLessonsInChapter}
                    </span>
                  </div>

                  {/* Subtle chapter progress bar */}
                  <div className="h-[3px] w-full bg-slate-950 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${
                        isChapterCompleted ? 'bg-emerald-500' : 'bg-cyan-500/80'
                      }`}
                      style={{ width: `${chPercent}%` }}
                    />
                  </div>
                </div>

                {/* Accordion Lessons List */}
                {isChapterOpen && (
                  <div className="flex flex-col py-1 bg-slate-950/20 border-t border-slate-900/60">
                    {chapter.lessons.map((lesson) => {
                      const isSelected = lesson.id === currentProblemId;
                      const isSolved = solvedSet.has(lesson.id);
                      const isAttempted = !isSolved && attemptedSet.has(lesson.id);
                      const isBookmarked = bookmarkedSet.has(lesson.id);

                      return (
                        <div
                          key={lesson.id}
                          ref={isSelected ? activeLessonRef : null}
                          className={`group px-3 py-1.5 flex items-center justify-between gap-1.5 cursor-pointer border-l-2 hover:bg-slate-900/40 transition-colors ${
                            isSelected
                              ? 'bg-slate-900/65 border-cyan-500'
                              : 'border-transparent'
                          }`}
                          onClick={() => onSelectProblem(lesson.id)}
                        >
                          <div className="flex items-center gap-2 overflow-hidden min-w-0 flex-1">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onToggleSolve(lesson.id);
                              }}
                              className="p-0.5 rounded hover:bg-slate-800/80 text-slate-500 hover:text-cyan-400 transition-colors shrink-0 cursor-pointer"
                              title={isSolved ? 'Mark as Incomplete' : 'Mark as Completed'}
                            >
                              {isSolved ? (
                                <CheckCircle2 size={13} className="text-emerald-400 fill-emerald-500/10" />
                              ) : isAttempted ? (
                                <Clock size={13} className="text-amber-400" />
                              ) : (
                                <Circle size={13} className="text-slate-600" />
                              )}
                            </button>

                            <span
                              className="shrink-0 text-slate-600"
                              title={lesson.type === 'coding' ? 'SQL Coding Exercise' : 'Theory Lesson'}
                            >
                              {lesson.type === 'coding' ? (
                                <Code2 size={11} className={isSelected ? 'text-cyan-400' : 'text-slate-500'} />
                              ) : (
                                <BookOpen size={11} className={isSelected ? 'text-amber-400' : 'text-slate-500'} />
                              )}
                            </span>

                            <span
                              className={`break-words whitespace-normal text-left flex-1 text-xs py-0.5 leading-snug ${
                                isSelected
                                  ? 'text-cyan-400 font-semibold'
                                  : isSolved
                                  ? 'text-slate-300'
                                  : 'text-slate-400'
                              }`}
                            >
                              {lesson.title.split(': ')[1] || lesson.title}
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${DIFFICULTY_DOT[lesson.difficulty]}`}
                              title={`Difficulty: ${lesson.difficulty}`}
                            />
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onToggleBookmark(lesson.id);
                              }}
                              className={`p-0.5 rounded transition-opacity cursor-pointer ${
                                isBookmarked
                                  ? 'text-amber-400 opacity-100'
                                  : 'text-slate-600 opacity-0 group-hover:opacity-100 hover:text-amber-400'
                              }`}
                              title={isBookmarked ? 'Remove Bookmark' : 'Bookmark Lesson'}
                            >
                              <Bookmark size={11} className={isBookmarked ? 'fill-current' : ''} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Footer */}
      <div className="p-3 border-t border-slate-800 bg-slate-950/15 text-[10px] text-slate-500 flex flex-col gap-1.5 shrink-0 leading-normal">
        <div className="flex items-center gap-1.5">
          <Database size={12} className="text-cyan-400 shrink-0" />
          <span className="font-semibold">Unified SQL & DBMS Learning Platform</span>
        </div>
        <div className="text-[9px] text-slate-500 border-t border-slate-800/50 pt-1.5 leading-relaxed font-normal">
          Notes adapted from Code Help for educational use. Visit{' '}
          <a
            href="https://www.codehelp.in/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-cyan-400 hover:text-cyan-300 hover:underline"
          >
            Code Help
          </a>{' '}
          for more content.
        </div>
      </div>

      {/* Desktop Resize Handle */}
      <div
        className="hidden lg:block absolute top-0 right-0 w-1.5 h-full cursor-col-resize hover:bg-cyan-500/40 active:bg-cyan-500 transition-colors z-50 select-none"
        onMouseDown={handleMouseDown}
      />
    </aside>
  );
});

export default Sidebar;
