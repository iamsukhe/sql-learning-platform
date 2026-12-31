'use client';

import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  Search,
  X,
  Database,
  Network,
  FileCode2,
  Cpu,
  CheckCircle2,
  Circle,
  BarChart3,
  Timer,
  Sliders,
  Sun,
  Moon,
  CornerDownLeft,
} from 'lucide-react';
import { problems, problemMetaMap } from '../data/problems';
import { sdLessons, sdLessonMetaMap } from '../data/systemDesign';
import { jsLessons, jsLessonMetaMap } from '../data/javascript';
import { osLessons, osLessonMetaMap } from '../data/operatingSystems';

export type SearchCourseFilter = 'all' | 'dbms' | 'sd' | 'js' | 'os';

interface SearchEntry {
  key: string;
  kind: 'lesson' | 'action';
  course?: 'dbms' | 'sd' | 'js' | 'os';
  id: string;
  title: string;
  subtitle: string;
  searchText: string;
  badge: string;
}

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  theme: 'dark' | 'light';
  dbmsSolved: Set<string>;
  sdSolved: Set<string>;
  jsSolved: Set<string>;
  osSolved: Set<string>;
  onSelectDbms: (id: string) => void;
  onSelectSd: (id: string) => void;
  onSelectJs: (id: string) => void;
  onSelectOs: (id: string) => void;
  onOpenAnalytics: () => void;
  onOpenMockQuiz: () => void;
  onOpenOsLab: () => void;
  onToggleTheme: () => void;
}

const ALL_LESSON_ENTRIES: SearchEntry[] = [
  ...problems.map((p) => {
    const meta = problemMetaMap.get(p.id);
    const ch = meta?.chapterTitle || 'DBMSQuest';
    return {
      key: `dbms:${p.id}`,
      kind: 'lesson' as const,
      course: 'dbms' as const,
      id: p.id,
      title: p.title,
      subtitle: ch,
      searchText: `${p.title} ${ch} dbms sql ${p.difficulty} ${p.type}`.toLowerCase(),
      badge: p.type === 'coding' ? 'SQL' : 'DBMS',
    };
  }),
  ...sdLessons.map((l) => {
    const meta = sdLessonMetaMap.get(l.id);
    const ch = meta?.chapterTitle || 'System Design';
    return {
      key: `sd:${l.id}`,
      kind: 'lesson' as const,
      course: 'sd' as const,
      id: l.id,
      title: l.title,
      subtitle: ch,
      searchText: `${l.title} ${ch} system design hld lld ${l.difficulty}`.toLowerCase(),
      badge: 'Sys Design',
    };
  }),
  ...jsLessons.map((l) => {
    const meta = jsLessonMetaMap.get(l.id);
    const ch = meta?.chapterTitle || 'JavaScript';
    return {
      key: `js:${l.id}`,
      kind: 'lesson' as const,
      course: 'js' as const,
      id: l.id,
      title: l.title,
      subtitle: `${l.season} • ${ch}`,
      searchText: `${l.title} ${ch} javascript namaste js ${l.season} ${l.difficulty}`.toLowerCase(),
      badge: 'JS',
    };
  }),
  ...osLessons.map((l) => {
    const meta = osLessonMetaMap.get(l.id);
    const ch = meta?.chapterTitle || 'Operating Systems';
    return {
      key: `os:${l.id}`,
      kind: 'lesson' as const,
      course: 'os' as const,
      id: l.id,
      title: l.title,
      subtitle: ch,
      searchText: `${l.title} ${ch} operating systems os codehelp ${l.difficulty}`.toLowerCase(),
      badge: 'OS',
    };
  }),
];

export default function CommandPalette({
  isOpen,
  onClose,
  theme,
  dbmsSolved,
  sdSolved,
  jsSolved,
  osSolved,
  onSelectDbms,
  onSelectSd,
  onSelectJs,
  onSelectOs,
  onOpenAnalytics,
  onOpenMockQuiz,
  onOpenOsLab,
  onToggleTheme,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [courseFilter, setCourseFilter] = useState<SearchCourseFilter>('all');
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const t = setTimeout(() => inputRef.current?.focus(), 20);
    return () => clearTimeout(t);
  }, [isOpen]);

  const quickActions = useMemo<SearchEntry[]>(
    () => [
      {
        key: 'action:mock-quiz',
        kind: 'action',
        id: 'mock-quiz',
        title: 'Start Placement Mock Interview Quiz',
        subtitle: 'Timed cross-course quiz across DBMS, OS, System Design & JS',
        searchText: 'mock interview quiz test placement timed practice',
        badge: 'Quiz',
      },
      {
        key: 'action:os-lab',
        kind: 'action',
        id: 'os-lab',
        title: 'Open OS Algorithm Lab (CPU & Paging Simulators)',
        subtitle: 'Interactive FCFS/SJF/RR Gantt chart & FIFO/LRU/Optimal page faults',
        searchText: 'os simulator gantt chart cpu scheduling paging lab fifo lru',
        badge: 'Lab',
      },
      {
        key: 'action:analytics',
        kind: 'action',
        id: 'analytics',
        title: 'View Unified Progress Analytics & Study Heatmap',
        subtitle: '12-week activity heatmap, 4-course breakdown & JSON backup',
        searchText: 'analytics progress heatmap stats export backup',
        badge: 'Stats',
      },
      {
        key: 'action:theme',
        kind: 'action',
        id: 'theme',
        title: `Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`,
        subtitle: 'Toggle DevQuest reading theme',
        searchText: 'theme dark light mode appearance switch',
        badge: 'Theme',
      },
    ],
    [theme]
  );

  const results = useMemo(() => {
    const tokens = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const matchingActions =
      courseFilter === 'all'
        ? quickActions.filter((a) =>
            tokens.length === 0 ? true : tokens.every((tk) => a.searchText.includes(tk))
          )
        : [];

    const matchingLessons = ALL_LESSON_ENTRIES.filter((item) => {
      if (courseFilter !== 'all' && item.course !== courseFilter) return false;
      if (tokens.length === 0) return true;
      return tokens.every((tk) => item.searchText.includes(tk));
    }).slice(0, tokens.length === 0 ? 18 : 30);

    return [...matchingActions, ...matchingLessons];
  }, [query, courseFilter, quickActions]);

  const safeActiveIdx = results.length === 0 ? 0 : Math.min(activeIdx, results.length - 1);

  if (!isOpen) return null;

  const isSolvedEntry = (entry: SearchEntry): boolean => {
    if (entry.kind !== 'lesson') return false;
    if (entry.course === 'dbms') return dbmsSolved.has(entry.id);
    if (entry.course === 'sd') return sdSolved.has(entry.id);
    if (entry.course === 'js') return jsSolved.has(entry.id);
    if (entry.course === 'os') return osSolved.has(entry.id);
    return false;
  };

  const handleActivate = (entry: SearchEntry) => {
    onClose();
    setQuery('');
    if (entry.kind === 'action') {
      if (entry.id === 'mock-quiz') onOpenMockQuiz();
      else if (entry.id === 'os-lab') onOpenOsLab();
      else if (entry.id === 'analytics') onOpenAnalytics();
      else if (entry.id === 'theme') onToggleTheme();
      return;
    }
    if (entry.course === 'dbms') onSelectDbms(entry.id);
    else if (entry.course === 'sd') onSelectSd(entry.id);
    else if (entry.course === 'js') onSelectJs(entry.id);
    else if (entry.course === 'os') onSelectOs(entry.id);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIdx((i) => (results.length > 0 ? (i + 1) % results.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIdx((i) => (results.length > 0 ? (i - 1 + results.length) % results.length : 0));
    } else if (e.key === 'Enter' && results[safeActiveIdx]) {
      e.preventDefault();
      handleActivate(results[safeActiveIdx]);
    }
  };

  const renderIcon = (entry: SearchEntry) => {
    if (entry.kind === 'action') {
      if (entry.id === 'mock-quiz') return <Timer size={14} className="text-amber-400 shrink-0" />;
      if (entry.id === 'os-lab') return <Sliders size={14} className="text-cyan-400 shrink-0" />;
      if (entry.id === 'analytics') return <BarChart3 size={14} className="text-emerald-400 shrink-0" />;
      return theme === 'dark' ? (
        <Sun size={14} className="text-amber-400 shrink-0" />
      ) : (
        <Moon size={14} className="text-cyan-400 shrink-0" />
      );
    }
    if (entry.course === 'dbms') return <Database size={14} className="text-cyan-400 shrink-0" />;
    if (entry.course === 'sd') return <Network size={14} className="text-cyan-400 shrink-0" />;
    if (entry.course === 'js') return <FileCode2 size={14} className="text-cyan-400 shrink-0" />;
    return <Cpu size={14} className="text-cyan-400 shrink-0" />;
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-start justify-center pt-[10vh] px-4 select-none"
      onClick={onClose}
      onKeyDown={handleKeyDown}
    >
      <div
        className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[76vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input */}
        <div className="flex items-center gap-2.5 px-4 py-3.5 border-b border-slate-800 bg-slate-950/60">
          <Search size={16} className="text-cyan-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIdx(0);
            }}
            placeholder="Search all 443 lessons across DBMS, System Design, JS & OS..."
            className="flex-1 bg-transparent text-sm text-slate-100 placeholder-slate-500 outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setActiveIdx(0);
              }}
              className="p-1 rounded text-slate-500 hover:text-slate-200 cursor-pointer"
            >
              <X size={14} />
            </button>
          )}
          <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-mono text-slate-500 bg-slate-900 border border-slate-800 rounded">
            ESC
          </kbd>
        </div>

        {/* Course Filter Pills */}
        <div className="flex items-center gap-1.5 px-4 py-2 bg-slate-950/30 border-b border-slate-800 overflow-x-auto">
          {(
            [
              { id: 'all', label: `All (${ALL_LESSON_ENTRIES.length})` },
              { id: 'dbms', label: `DBMSQuest (${problems.length})` },
              { id: 'sd', label: `System Design (${sdLessons.length})` },
              { id: 'js', label: `JavaScript (${jsLessons.length})` },
              { id: 'os', label: `Operating Systems (${osLessons.length})` },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => {
                setCourseFilter(f.id);
                setActiveIdx(0);
              }}
              className={`px-2.5 py-1 rounded text-[11px] font-semibold shrink-0 cursor-pointer transition-colors ${
                courseFilter === f.id
                  ? 'bg-cyan-500 text-slate-950 font-bold'
                  : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Results List */}
        <div className="flex-1 overflow-y-auto p-2 flex flex-col gap-1">
          {results.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-500">
              No lessons or tools matched <strong className="text-slate-300">&ldquo;{query}&rdquo;</strong>. Try searching &ldquo;deadlock&rdquo;, &ldquo;closures&rdquo;, &ldquo;window&rdquo;, or &ldquo;sharding&rdquo;.
            </div>
          ) : (
            results.map((entry, idx) => {
              const active = idx === safeActiveIdx;
              const solved = isSolvedEntry(entry);
              return (
                <button
                  key={entry.key}
                  type="button"
                  onMouseEnter={() => setActiveIdx(idx)}
                  onClick={() => handleActivate(entry)}
                  className={`w-full px-3 py-2.5 rounded-lg flex items-center justify-between gap-3 text-left cursor-pointer transition-colors ${
                    active
                      ? 'bg-cyan-950/50 border border-cyan-500/40'
                      : 'border border-transparent hover:bg-slate-950/60'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    {renderIcon(entry)}
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-semibold text-slate-100 truncate">
                        {entry.title}
                      </div>
                      <div className="text-[11px] text-slate-500 truncate mt-0.5">
                        {entry.subtitle}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {entry.kind === 'lesson' &&
                      (solved ? (
                        <CheckCircle2 size={13} className="text-emerald-400" />
                      ) : (
                        <Circle size={13} className="text-slate-700" />
                      ))}
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-slate-400">
                      {entry.badge}
                    </span>
                    {active && <CornerDownLeft size={12} className="text-cyan-400" />}
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Footer Hints */}
        <div className="px-4 py-2 bg-slate-950/60 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-500">
          <div className="flex items-center gap-3">
            <span>↑↓ Navigate</span>
            <span>↵ Open</span>
            <span>ESC Close</span>
          </div>
          <span className="font-mono">⌘K / Ctrl+K</span>
        </div>
      </div>
    </div>
  );
}
