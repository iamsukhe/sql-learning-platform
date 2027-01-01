'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  BarChart3,
  ListChecks,
  Sun,
  Moon,
  Database,
  HelpCircle,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  BookOpen,
  Menu,
  AlertCircle,
  FileText,
  FileCode,
  FileCode2,
  Cpu,
  Flame,
  ChevronLeft,
  ChevronRight,
  Bookmark,
  CalendarDays,
  PanelLeftClose,
  PanelLeftOpen,
  Network,
  Home as HomeIcon,
  Layers,
  Cloud,
  CloudOff,
  RefreshCw,
  LogIn,
  Search,
} from 'lucide-react';
import { problems, problemMetaMap, COURSE_STATS } from '../data/problems';
import { sdLessons } from '../data/systemDesign';
import { jsLessons } from '../data/javascript';
import { osLessons } from '../data/operatingSystems';
import {
  getSqlLib,
  createDatabase,
  executeQuery,
  evaluateSubmission,
  fetchSeedTables,
  fetchExpectedPreview,
  QueryResult,
  EvaluationResult,
} from '../utils/dbEngine';
import { useProgress } from '../hooks/useProgress';
import { useSystemDesignProgress } from '../hooks/useSystemDesignProgress';
import { useJavaScriptProgress } from '../hooks/useJavaScriptProgress';
import { useOsProgress } from '../hooks/useOsProgress';
import { useLessonNotes } from '../hooks/useLessonNotes';
import { useAuthSync } from '../hooks/useAuthSync';
import Sidebar from '../components/Sidebar';
import SchemaViewer from '../components/SchemaViewer';
import SqlEditor from '../components/SqlEditor';
import ResultsPanel from '../components/ResultsPanel';
import PdfViewer from '../components/PdfViewer';
import MarkdownRenderer, { parseInlineCode } from '../components/MarkdownRenderer';
import ProblemDescription from '../components/ProblemDescription';
import ProgressModal, { CourseOverviewItem } from '../components/ProgressModal';
import StudyPlanView from '../components/StudyPlanView';
import SystemDesignService from '../components/SystemDesignService';
import JavaScriptService from '../components/JavaScriptService';
import OperatingSystemsService from '../components/OperatingSystemsService';
import PlatformHome from '../components/PlatformHome';
import AuthModal from '../components/AuthModal';
import TheoryQuizTask from '../components/TheoryQuizTask';
import CommandPalette from '../components/CommandPalette';
import MockInterviewModal from '../components/MockInterviewModal';
import LessonNotesBox from '../components/LessonNotesBox';

export default function Home() {
  const {
    hydrated: dbmsHydrated,
    activeView,
    selectView,
    currentProblemId,
    selectProblem,
    solvedSet,
    attemptedSet,
    bookmarkedSet,
    userCodes,
    setProblemCode,
    markSolved,
    unmarkSolved,
    toggleSolved,
    markAttempted,
    toggleBookmark,
    exportProgress,
    importProgress,
    resetProgress,
    snapshot: dbmsSnapshot,
    applySnapshot: applyDbmsSnapshot,
    stats,
  } = useProgress();

  const sdProgress = useSystemDesignProgress();
  const jsProgress = useJavaScriptProgress();
  const osProgress = useOsProgress();
  const lessonNotesApi = useLessonNotes();
  const authSync = useAuthSync({
    dbmsHydrated,
    sdHydrated: sdProgress.hydrated,
    jsHydrated: jsProgress.hydrated,
    osHydrated: osProgress.hydrated,
    notesHydrated: lessonNotesApi.hydrated,
    dbmsSnapshot,
    sdSnapshot: sdProgress.snapshot,
    jsSnapshot: jsProgress.snapshot,
    osSnapshot: osProgress.snapshot,
    lessonNotes: lessonNotesApi.notes,
    applyDbmsSnapshot,
    applySdSnapshot: sdProgress.applySnapshot,
    applyJsSnapshot: jsProgress.applySnapshot,
    applyOsSnapshot: osProgress.applySnapshot,
    applyLessonNotes: lessonNotesApi.applyNotes,
  });

  const [sdLaunchSubView, setSdLaunchSubView] = useState<'lessons' | 'plan' | 'pdf'>('lessons');
  const [sdLaunchVersion, setSdLaunchVersion] = useState<number>(0);
  const [jsLaunchSubView, setJsLaunchSubView] = useState<'lessons' | 'plan' | 'pdf'>('lessons');
  const [jsLaunchVersion, setJsLaunchVersion] = useState<number>(0);
  const [osLaunchSubView, setOsLaunchSubView] = useState<'lessons' | 'lab' | 'plan' | 'pdf'>('lessons');
  const [osLaunchVersion, setOsLaunchVersion] = useState<number>(0);

  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(false);
  const [isProgressModalOpen, setIsProgressModalOpen] = useState<boolean>(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);
  const [isCommandOpen, setIsCommandOpen] = useState<boolean>(false);
  const [isMockQuizOpen, setIsMockQuizOpen] = useState<boolean>(false);
  const [resetVersion, setResetVersion] = useState<number>(0);
  const urlAppliedRef = useRef<boolean>(false);

  const [isDbLoaded, setIsDbLoaded] = useState(false);
  const [dbError, setDbError] = useState<string | null>(null);

  const [seedTables, setSeedTables] = useState<{ [tableName: string]: QueryResult }>({});
  const [expectedPreview, setExpectedPreview] = useState<QueryResult | null>(null);
  const [loadingTables, setLoadingTables] = useState(false);

  const [runResult, setRunResult] = useState<QueryResult | null>(null);
  const [submissionResult, setSubmissionResult] = useState<EvaluationResult | null>(null);
  const [activeTab, setActiveTab] = useState<'input' | 'output' | 'tests'>('input');
  const [isEvaluating, setIsEvaluating] = useState(false);

  // Resizing and Splitting states
  const [colSplitPercent, setColSplitPercent] = useState<number>(45);
  const [leftRowSplitPercent, setLeftRowSplitPercent] = useState<number>(58);
  const [rightRowSplitPercent, setRightRowSplitPercent] = useState<number>(50);
  const [sidebarWidth, setSidebarWidth] = useState<number>(300);

  const containerRef = useRef<HTMLDivElement>(null);
  const leftColRef = useRef<HTMLDivElement>(null);
  const rightColRef = useRef<HTMLDivElement>(null);

  const activeMeta = problemMetaMap.get(currentProblemId);
  const activeProblem = activeMeta?.problem || problems[0];
  const activeGlobalIndex = activeMeta?.globalIndex ?? 0;

  // Initialize sidebar width & theme from localStorage on mount
  useEffect(() => {
    const savedWidth =
      localStorage.getItem('dbmsquest-sidebar-width') ||
      localStorage.getItem('sqlquest-sidebar-width');
    const savedCollapsed = localStorage.getItem('dbmsquest-sidebar-collapsed');
    const savedTheme = (localStorage.getItem('dbmsquest-theme') ||
      localStorage.getItem('sqlquest-theme') ||
      localStorage.getItem('leetdbms-theme') ||
      localStorage.getItem('leetsql-theme') ||
      'dark') as 'dark' | 'light';

    document.documentElement.setAttribute('data-theme', savedTheme);
    queueMicrotask(() => {
      if (savedWidth) {
        const parsed = parseInt(savedWidth, 10);
        if (!Number.isNaN(parsed) && parsed >= 240 && parsed <= 520) {
          setSidebarWidth(parsed);
        }
      }
      if (savedCollapsed === 'true') {
        setIsSidebarCollapsed(true);
      }
      setTheme(savedTheme);
    });
  }, []);

  // Global Cmd/Ctrl + K Command Palette shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Read shareable deep-link query params (?course=...&lesson=...) on mount & browser Back/Forward
  const applyLocationQuery = useCallback(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const course = params.get('course');
    const lesson = params.get('lesson');
    if (!course) return;

    if (course === 'home') {
      selectView('home');
    } else if (course === 'dbms') {
      if (lesson) selectProblem(lesson);
      selectView('sql');
    } else if (course === 'system-design') {
      if (lesson) sdProgress.selectLesson(lesson);
      setSdLaunchSubView('lessons');
      selectView('system-design');
    } else if (course === 'javascript') {
      if (lesson) jsProgress.selectLesson(lesson);
      setJsLaunchSubView('lessons');
      selectView('javascript');
    } else if (course === 'os') {
      if (lesson) osProgress.selectLesson(lesson);
      setOsLaunchSubView('lessons');
      selectView('os');
    }
  }, [selectView, selectProblem, sdProgress, jsProgress, osProgress]);

  useEffect(() => {
    if (!dbmsHydrated || urlAppliedRef.current) return;
    urlAppliedRef.current = true;
    queueMicrotask(() => applyLocationQuery());
  }, [dbmsHydrated, applyLocationQuery]);

  useEffect(() => {
    window.addEventListener('popstate', applyLocationQuery);
    return () => window.removeEventListener('popstate', applyLocationQuery);
  }, [applyLocationQuery]);

  // Keep URL bar in sync with active course & lesson for shareable links
  useEffect(() => {
    if (!dbmsHydrated || typeof window === 'undefined') return;
    const params = new URLSearchParams();
    if (activeView === 'home') {
      const nextUrl = window.location.pathname;
      if (window.location.search) {
        window.history.replaceState(null, '', nextUrl);
      }
      return;
    } else if (activeView === 'system-design') {
      params.set('course', 'system-design');
      params.set('lesson', sdProgress.currentLessonId);
    } else if (activeView === 'javascript') {
      params.set('course', 'javascript');
      params.set('lesson', jsProgress.currentLessonId);
    } else if (activeView === 'os') {
      params.set('course', 'os');
      params.set('lesson', osProgress.currentLessonId);
    } else {
      params.set('course', 'dbms');
      params.set('lesson', currentProblemId);
    }
    const nextSearch = `?${params.toString()}`;
    if (window.location.search !== nextSearch) {
      window.history.replaceState(null, '', `${window.location.pathname}${nextSearch}`);
    }
  }, [
    dbmsHydrated,
    activeView,
    currentProblemId,
    sdProgress.currentLessonId,
    jsProgress.currentLessonId,
    osProgress.currentLessonId,
  ]);

  const handleSidebarWidthChange = useCallback((newWidth: number) => {
    setSidebarWidth(newWidth);
    try {
      localStorage.setItem('dbmsquest-sidebar-width', String(newWidth));
    } catch {}
  }, []);

  const toggleDesktopSidebar = useCallback(() => {
    setIsSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('dbmsquest-sidebar-collapsed', String(next));
      } catch {}
      return next;
    });
  }, []);

  const handleCloseSidebar = useCallback(() => {
    setIsSidebarOpen(false);
    if (typeof window !== 'undefined' && window.innerWidth >= 1024) {
      setIsSidebarCollapsed(true);
      try {
        localStorage.setItem('dbmsquest-sidebar-collapsed', 'true');
      } catch {}
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      try {
        localStorage.setItem('dbmsquest-theme', next);
      } catch {}
      return next;
    });
  }, []);

  // Pre-load SQL WASM engine
  useEffect(() => {
    getSqlLib()
      .then(() => setIsDbLoaded(true))
      .catch((err) => {
        console.error(err);
        setDbError(err.message || 'Could not load database engine.');
      });
  }, []);

  // Fetch seed tables & live expected preview when current coding problem changes
  useEffect(() => {
    let active = true;
    async function loadData() {
      if (activeProblem.type !== 'coding') {
        await Promise.resolve();
        if (active) {
          setSeedTables({});
          setExpectedPreview(null);
        }
        return;
      }
      setLoadingTables(true);
      try {
        await getSqlLib();
        const [tables, preview] = await Promise.all([
          fetchSeedTables(activeProblem),
          fetchExpectedPreview(activeProblem),
        ]);
        if (active) {
          setSeedTables(tables);
          setExpectedPreview(preview);
        }
      } catch (err) {
        console.error('Failed to seed tables', err);
      } finally {
        if (active) setLoadingTables(false);
      }
    }
    loadData();
    return () => {
      active = false;
    };
  }, [activeProblem]);

  // Drag resizers
  const startColResize = (e: React.MouseEvent) => {
    e.preventDefault();
    const startX = e.clientX;
    const container = containerRef.current;
    if (!container) return;
    const containerWidth = container.getBoundingClientRect().width;
    const startWidthPercent = colSplitPercent;

    const onMouseMove = (moveEvent: MouseEvent) => {
      const deltaX = moveEvent.clientX - startX;
      setColSplitPercent(Math.max(25, Math.min(75, startWidthPercent + (deltaX / containerWidth) * 100)));
    };
    const onMouseUp = () => {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
      document.body.classList.remove('select-none', 'cursor-col-resize');
    };
    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
    document.body.classList.add('select-none', 'cursor-col-resize');
  };

  const startLeftRowResize = (e: React.MouseEvent) => {
    e.preventDefault();
    const startY = e.clientY;
    const column = leftColRef.current;
    if (!column) return;
    const columnHeight = column.getBoundingClientRect().height;
    const startHeightPercent = leftRowSplitPercent;

    const onMouseMove = (moveEvent: MouseEvent) => {
      const deltaY = moveEvent.clientY - startY;
      setLeftRowSplitPercent(Math.max(25, Math.min(80, startHeightPercent + (deltaY / columnHeight) * 100)));
    };
    const onMouseUp = () => {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
      document.body.classList.remove('select-none', 'cursor-row-resize');
    };
    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
    document.body.classList.add('select-none', 'cursor-row-resize');
  };

  const startRightRowResize = (e: React.MouseEvent) => {
    e.preventDefault();
    const startY = e.clientY;
    const column = rightColRef.current;
    if (!column) return;
    const columnHeight = column.getBoundingClientRect().height;
    const startHeightPercent = rightRowSplitPercent;

    const onMouseMove = (moveEvent: MouseEvent) => {
      const deltaY = moveEvent.clientY - startY;
      setRightRowSplitPercent(Math.max(25, Math.min(80, startHeightPercent + (deltaY / columnHeight) * 100)));
    };
    const onMouseUp = () => {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
      document.body.classList.remove('select-none', 'cursor-row-resize');
    };
    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
    document.body.classList.add('select-none', 'cursor-row-resize');
  };

  const currentCode = userCodes[currentProblemId] ?? activeProblem.defaultCode ?? '';

  const handleCodeChange = useCallback(
    (newCode: string) => {
      setProblemCode(currentProblemId, newCode);
    },
    [currentProblemId, setProblemCode]
  );

  const handleResetCode = useCallback(() => {
    setProblemCode(currentProblemId, activeProblem.defaultCode ?? '');
    setRunResult(null);
    setSubmissionResult(null);
    setActiveTab('input');
  }, [currentProblemId, activeProblem.defaultCode, setProblemCode]);

  const handleSelectProblem = useCallback(
    (id: string) => {
      selectProblem(id);
      selectView('sql');
      setIsSidebarOpen(false);
      setRunResult(null);
      setSubmissionResult(null);
      setActiveTab('input');
    },
    [selectProblem, selectView]
  );

  const handleRunCode = useCallback(async () => {
    if (!isDbLoaded) return;
    setIsEvaluating(true);
    setActiveTab('output');
    markAttempted(currentProblemId);

    try {
      const sqlLib = await getSqlLib();
      const db = createDatabase(sqlLib);
      try {
        if (activeProblem.seedSql && activeProblem.seedSql.trim()) {
          db.run(activeProblem.seedSql);
        }
        const result = executeQuery(db, currentCode);
        setRunResult(result);
      } finally {
        db.close();
      }
    } catch (e) {
      const errorMsg = e instanceof Error ? e.message : String(e);
      setRunResult({ columns: [], rows: [], error: errorMsg });
    } finally {
      setIsEvaluating(false);
    }
  }, [isDbLoaded, activeProblem.seedSql, currentCode, currentProblemId, markAttempted]);

  const handleSubmitCode = useCallback(async () => {
    if (!isDbLoaded) return;
    setIsEvaluating(true);
    setActiveTab('tests');
    markAttempted(currentProblemId);

    try {
      const evaluation = await evaluateSubmission(activeProblem, currentCode);
      setSubmissionResult(evaluation);
      if (evaluation.success) {
        markSolved(currentProblemId);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsEvaluating(false);
    }
  }, [isDbLoaded, activeProblem, currentCode, currentProblemId, markAttempted, markSolved]);

  const hasPrevLesson = activeGlobalIndex > 0;
  const hasNextLesson = activeGlobalIndex < problems.length - 1;

  const handlePrevLesson = useCallback(() => {
    if (activeGlobalIndex > 0) {
      handleSelectProblem(problems[activeGlobalIndex - 1].id);
    }
  }, [activeGlobalIndex, handleSelectProblem]);

  const handleNextLesson = useCallback(() => {
    if (activeGlobalIndex < problems.length - 1) {
      handleSelectProblem(problems[activeGlobalIndex + 1].id);
    }
  }, [activeGlobalIndex, handleSelectProblem]);

  const handleUseSolution = useCallback(
    (sql: string) => {
      setProblemCode(currentProblemId, sql);
    },
    [currentProblemId, setProblemCode]
  );

  const handleResetAllProgress = useCallback(() => {
    resetProgress();
    setRunResult(null);
    setSubmissionResult(null);
    setActiveTab('input');
    setResetVersion((v) => v + 1);
    // Sync cleared DBMS progress to cloud immediately if signed in
    authSync.syncNow({
      dbms: {
        solvedProblems: [],
        solvedAt: {},
        attemptedProblems: [],
        bookmarkedProblems: [],
        activityDates: [],
        userCodes: {},
        currentProblemId: problems[0].id,
      },
      systemDesign: sdProgress.snapshot,
      javascript: jsProgress.snapshot,
      operatingSystems: osProgress.snapshot,
    });
  }, [resetProgress, authSync, sdProgress.snapshot, jsProgress.snapshot, osProgress.snapshot]);

  const handleAfterSdReset = useCallback(() => {
    authSync.syncNow({
      dbms: dbmsSnapshot,
      systemDesign: {
        solvedIds: [],
        bookmarkedIds: [],
        activityDates: [],
        currentLessonId: sdLessons[0].id,
      },
      javascript: jsProgress.snapshot,
      operatingSystems: osProgress.snapshot,
    });
  }, [authSync, dbmsSnapshot, jsProgress.snapshot, osProgress.snapshot]);

  const handleAfterJsReset = useCallback(() => {
    authSync.syncNow({
      dbms: dbmsSnapshot,
      systemDesign: sdProgress.snapshot,
      javascript: {
        solvedIds: [],
        bookmarkedIds: [],
        activityDates: [],
        currentLessonId: jsLessons[0].id,
      },
      operatingSystems: osProgress.snapshot,
    });
  }, [authSync, dbmsSnapshot, sdProgress.snapshot, osProgress.snapshot]);

  const handleAfterOsReset = useCallback(() => {
    authSync.syncNow({
      dbms: dbmsSnapshot,
      systemDesign: sdProgress.snapshot,
      javascript: jsProgress.snapshot,
      operatingSystems: {
        solvedIds: [],
        bookmarkedIds: [],
        activityDates: [],
        currentLessonId: osLessons[0].id,
      },
    });
  }, [authSync, dbmsSnapshot, sdProgress.snapshot, jsProgress.snapshot]);

  const handleOpenDbms = useCallback(
    (subView: 'sql' | 'plan' | 'notes' | 'cheatsheet' | 'queries50' = 'sql') => {
      selectView(subView);
    },
    [selectView]
  );

  const handleOpenSystemDesign = useCallback(
    (subView: 'lessons' | 'plan' | 'pdf' = 'lessons') => {
      setSdLaunchSubView(subView);
      setSdLaunchVersion((v) => v + 1);
      selectView('system-design');
    },
    [selectView]
  );

  const handleOpenSdLesson = useCallback(
    (lessonId: string) => {
      sdProgress.selectLesson(lessonId);
      setSdLaunchSubView('lessons');
      setSdLaunchVersion((v) => v + 1);
      selectView('system-design');
    },
    [sdProgress, selectView]
  );

  const handleOpenJavaScript = useCallback(
    (subView: 'lessons' | 'plan' | 'pdf' = 'lessons') => {
      setJsLaunchSubView(subView);
      setJsLaunchVersion((v) => v + 1);
      selectView('javascript');
    },
    [selectView]
  );

  const handleOpenJsLesson = useCallback(
    (lessonId: string) => {
      jsProgress.selectLesson(lessonId);
      setJsLaunchSubView('lessons');
      setJsLaunchVersion((v) => v + 1);
      selectView('javascript');
    },
    [jsProgress, selectView]
  );

  const handleOpenOs = useCallback(
    (subView: 'lessons' | 'lab' | 'plan' | 'pdf' = 'lessons') => {
      setOsLaunchSubView(subView);
      setOsLaunchVersion((v) => v + 1);
      selectView('os');
    },
    [selectView]
  );

  const handleOpenOsLesson = useCallback(
    (lessonId: string) => {
      osProgress.selectLesson(lessonId);
      setOsLaunchSubView('lessons');
      setOsLaunchVersion((v) => v + 1);
      selectView('os');
    },
    [osProgress, selectView]
  );

  const isSolved = solvedSet.has(activeProblem.id);
  const isBookmarked = bookmarkedSet.has(activeProblem.id);
  const isDbmsView =
    activeView === 'sql' ||
    activeView === 'plan' ||
    activeView === 'notes' ||
    activeView === 'cheatsheet' ||
    activeView === 'queries50';

  const combinedTotalLessons =
    stats.totalLessons +
    sdProgress.stats.totalLessons +
    jsProgress.stats.totalLessons +
    osProgress.stats.totalLessons;
  const combinedSolvedLessons =
    stats.solvedTotal +
    sdProgress.stats.solvedTotal +
    jsProgress.stats.solvedTotal +
    osProgress.stats.solvedTotal;
  const combinedPercent =
    combinedTotalLessons > 0
      ? Math.round((combinedSolvedLessons / combinedTotalLessons) * 100)
      : 0;
  const combinedStreak = Math.max(
    stats.currentStreak,
    sdProgress.stats.currentStreak,
    jsProgress.stats.currentStreak,
    osProgress.stats.currentStreak
  );

  const platformCoursesOverview: CourseOverviewItem[] = [
    {
      id: 'dbms',
      label: 'DBMSQuest',
      solved: stats.solvedTotal,
      total: stats.totalLessons,
      percent: stats.overallPercent,
    },
    {
      id: 'sd',
      label: 'System Design',
      solved: sdProgress.stats.solvedTotal,
      total: sdProgress.stats.totalLessons,
      percent: sdProgress.stats.overallPercent,
    },
    {
      id: 'js',
      label: 'JavaScript',
      solved: jsProgress.stats.solvedTotal,
      total: jsProgress.stats.totalLessons,
      percent: jsProgress.stats.overallPercent,
    },
    {
      id: 'os',
      label: 'OS',
      solved: osProgress.stats.solvedTotal,
      total: osProgress.stats.totalLessons,
      percent: osProgress.stats.overallPercent,
    },
  ];

  const allActivityDates = [
    ...dbmsSnapshot.activityDates,
    ...sdProgress.snapshot.activityDates,
    ...jsProgress.snapshot.activityDates,
    ...osProgress.snapshot.activityDates,
  ];

  return (
    <div className="grid grid-rows-[56px_1fr] h-screen w-screen bg-slate-950 text-slate-100 overflow-hidden font-sans select-none">
      {/* Unified Platform Top Navbar */}
      <header className="flex items-center justify-between px-4 sm:px-6 bg-slate-900 border-b border-slate-800 z-20 select-none gap-2">
        {/* Platform Brand Logo (Click returns to Home Dashboard) */}
        <button
          type="button"
          onClick={() => selectView('home')}
          className="flex items-center gap-2 text-base font-bold tracking-tight text-slate-100 hover:opacity-90 cursor-pointer shrink-0"
          title="Back to DevQuest Home"
        >
          <Layers size={18} className="text-cyan-400" />
          <span>
            Dev
            <span className="bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
              Quest
            </span>
          </span>
        </button>

        {/* Primary Platform Switcher: Home | DBMSQuest | System Design | JavaScript | OS */}
        <nav className="flex bg-slate-950/80 p-1 rounded-lg border border-slate-800 min-w-0 overflow-x-auto gap-1">
          <button
            type="button"
            onClick={() => selectView('home')}
            className={`px-2.5 py-1.5 sm:px-3.5 rounded-md text-[11px] sm:text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shrink-0 ${
              activeView === 'home'
                ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 shadow-[0_0_12px_rgba(34,211,238,0.2)] font-extrabold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <HomeIcon size={13} />
            <span>Home</span>
          </button>

          <button
            type="button"
            onClick={() => selectView(isDbmsView ? activeView : 'sql')}
            className={`px-2.5 py-1.5 sm:px-3.5 rounded-md text-[11px] sm:text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shrink-0 ${
              isDbmsView
                ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 shadow-[0_0_12px_rgba(34,211,238,0.2)] font-extrabold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Database size={13} />
            <span>DBMSQuest</span>
          </button>

          <button
            type="button"
            onClick={() => handleOpenSystemDesign('lessons')}
            className={`px-2.5 py-1.5 sm:px-3.5 rounded-md text-[11px] sm:text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shrink-0 ${
              activeView === 'system-design'
                ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 shadow-[0_0_12px_rgba(34,211,238,0.2)] font-extrabold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Network size={13} />
            <span className="hidden sm:inline">System Design</span>
            <span className="sm:hidden">Sys Design</span>
          </button>

          <button
            type="button"
            onClick={() => handleOpenJavaScript('lessons')}
            className={`px-2.5 py-1.5 sm:px-3.5 rounded-md text-[11px] sm:text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shrink-0 ${
              activeView === 'javascript'
                ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 shadow-[0_0_12px_rgba(34,211,238,0.2)] font-extrabold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <FileCode2 size={13} />
            <span className="hidden sm:inline">JavaScript</span>
            <span className="sm:hidden">JS</span>
          </button>

          <button
            type="button"
            onClick={() => handleOpenOs('lessons')}
            className={`px-2.5 py-1.5 sm:px-3.5 rounded-md text-[11px] sm:text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shrink-0 ${
              activeView === 'os'
                ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 shadow-[0_0_12px_rgba(34,211,238,0.2)] font-extrabold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Cpu size={13} />
            <span className="hidden lg:inline">Operating Systems</span>
            <span className="lg:hidden">OS</span>
          </button>
        </nav>

        {/* Right Side Search, Combined Progress, Cloud Auth & Theme Toggler */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setIsCommandOpen(true)}
            className="flex items-center gap-1.5 text-slate-400 hover:text-cyan-400 bg-slate-950/80 hover:border-cyan-500/50 px-2.5 py-1.5 rounded-full border border-slate-800 text-xs font-semibold cursor-pointer transition-colors"
            title={`Search all ${combinedTotalLessons} lessons & tools (⌘K / Ctrl+K)`}
          >
            <Search size={13} className="text-cyan-400" />
            <span className="hidden xl:inline text-[11px]">Search</span>
            <kbd className="hidden xl:inline text-[10px] font-mono text-slate-500 bg-slate-900 px-1 rounded border border-slate-800">
              ⌘K
            </kbd>
          </button>

          {combinedStreak > 0 && (
            <button
              type="button"
              onClick={() => selectView('home')}
              className="hidden xl:flex items-center gap-1 text-amber-400 bg-amber-950/30 px-2.5 py-1 rounded-full border border-amber-500/25 text-xs font-bold cursor-pointer hover:bg-amber-950/50 transition-colors"
              title="Current study streak"
            >
              <Flame size={13} />
              <span>{combinedStreak}d</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setIsProgressModalOpen(true)}
            className="hidden md:flex items-center gap-2 text-slate-300 bg-slate-950/80 hover:border-cyan-500/50 px-3 py-1 rounded-full border border-slate-800 text-xs font-semibold cursor-pointer transition-colors"
            title="Open Unified Progress Analytics & 12-Week Study Heatmap"
          >
            <BarChart3 size={13} className="text-cyan-400" />
            <span>
              {combinedSolvedLessons}/{combinedTotalLessons} ({combinedPercent}%)
            </span>
          </button>

          {/* Cloud Auth Account Button */}
          <button
            type="button"
            onClick={() => setIsAuthModalOpen(true)}
            className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full border text-xs font-bold cursor-pointer transition-colors ${
              authSync.user
                ? 'bg-emerald-950/70 border-emerald-500/35 text-emerald-400 hover:border-emerald-500'
                : 'bg-slate-950/80 border-slate-800 text-slate-200 hover:border-cyan-500/60 hover:text-cyan-400'
            }`}
            title={
              authSync.user
                ? `Signed in as @${authSync.username} (${authSync.syncStatus})`
                : 'Log In or Sign Up to save progress to Firebase'
            }
          >
            {authSync.user ? (
              <>
                {authSync.syncStatus === 'syncing' ? (
                  <RefreshCw size={12} className="animate-spin" />
                ) : authSync.syncStatus === 'error' ? (
                  <CloudOff size={12} className="text-red-400" />
                ) : (
                  <Cloud size={12} />
                )}
                <span className="max-w-[90px] truncate">@{authSync.username}</span>
              </>
            ) : (
              <>
                <LogIn size={12} className="text-cyan-400" />
                <span>Sign In</span>
              </>
            )}
          </button>

          <button
            type="button"
            className="p-2 rounded-full bg-slate-950/80 border border-slate-800 text-slate-400 hover:bg-slate-900 hover:text-slate-100 transition-colors cursor-pointer"
            onClick={toggleTheme}
            title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
          >
            {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="h-full w-full overflow-hidden select-none">
        {activeView === 'home' ? (
          <PlatformHome
            dbmsStats={stats}
            dbmsCurrentProblemId={currentProblemId}
            sdProgress={sdProgress}
            jsProgress={jsProgress}
            osProgress={osProgress}
            isAuthenticated={Boolean(authSync.user)}
            username={authSync.username}
            syncStatus={authSync.syncStatus}
            onOpenAuth={() => setIsAuthModalOpen(true)}
            onOpenDbms={handleOpenDbms}
            onOpenDbmsProblem={handleSelectProblem}
            onOpenSystemDesign={handleOpenSystemDesign}
            onOpenSdLesson={handleOpenSdLesson}
            onOpenJavaScript={handleOpenJavaScript}
            onOpenJsLesson={handleOpenJsLesson}
            onOpenOs={handleOpenOs}
            onOpenOsLesson={handleOpenOsLesson}
            onOpenDbmsAnalytics={() => setIsProgressModalOpen(true)}
            onOpenMockQuiz={() => setIsMockQuizOpen(true)}
            onOpenSearch={() => setIsCommandOpen(true)}
          />
        ) : activeView === 'system-design' ? (
          <SystemDesignService
            key={sdLaunchVersion}
            sdProgress={sdProgress}
            initialSubView={sdLaunchSubView}
            lessonNotes={lessonNotesApi.notes}
            onChangeNote={lessonNotesApi.setNote}
            onAfterReset={handleAfterSdReset}
          />
        ) : activeView === 'javascript' ? (
          <JavaScriptService
            key={jsLaunchVersion}
            jsProgress={jsProgress}
            initialSubView={jsLaunchSubView}
            onAfterReset={handleAfterJsReset}
          />
        ) : activeView === 'os' ? (
          <OperatingSystemsService
            key={osLaunchVersion}
            osProgress={osProgress}
            initialSubView={osLaunchSubView}
            lessonNotes={lessonNotesApi.notes}
            onChangeNote={lessonNotesApi.setNote}
            onAfterReset={handleAfterOsReset}
          />
        ) : (
          /* DBMSQuest Sub-Platform Container with its own Sub-Header */
          <div className="grid grid-rows-[48px_1fr] h-full w-full overflow-hidden">
            <div className="flex items-center justify-between px-4 bg-slate-900/80 border-b border-slate-800 gap-2 z-10">
              <div className="flex items-center gap-2 min-w-0">
                {activeView === 'sql' && (
                  <>
                    <button
                      type="button"
                      onClick={() => setIsSidebarOpen((o) => !o)}
                      className="p-1.5 rounded bg-slate-950 border border-slate-800 hover:border-slate-700 text-slate-300 lg:hidden cursor-pointer"
                      title="Toggle DBMSQuest Syllabus Sidebar"
                      aria-label="Toggle Syllabus Sidebar"
                    >
                      <Menu size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={toggleDesktopSidebar}
                      className="hidden lg:flex p-1.5 rounded bg-slate-950 border border-slate-800 hover:border-cyan-500/50 text-slate-300 hover:text-cyan-400 cursor-pointer transition-colors"
                      title={isSidebarCollapsed ? 'Show Syllabus Sidebar' : 'Hide Syllabus Sidebar'}
                      aria-label={isSidebarCollapsed ? 'Show Syllabus Sidebar' : 'Hide Syllabus Sidebar'}
                    >
                      {isSidebarCollapsed ? <PanelLeftOpen size={14} /> : <PanelLeftClose size={14} />}
                    </button>
                  </>
                )}
                <div className="hidden sm:flex items-center gap-1.5 text-xs font-bold text-slate-200 shrink-0">
                  <Database size={14} className="text-cyan-400" />
                  <span>DBMSQuest</span>
                </div>

                {/* DBMSQuest Sub-Navigation Tabs */}
                <div className="flex bg-slate-950 p-0.5 rounded-md border border-slate-800 min-w-0 overflow-x-auto gap-0.5 sm:ml-1">
                  {(
                    [
                      { id: 'sql', icon: Database, full: 'SQL Problems', short: 'SQL' },
                      { id: 'plan', icon: CalendarDays, full: 'Study Plan', short: 'Plan' },
                      { id: 'notes', icon: BookOpen, full: 'Lecture Notes', short: 'Notes' },
                      { id: 'cheatsheet', icon: FileText, full: 'Cheat Sheet', short: 'Sheet' },
                      { id: 'queries50', icon: FileCode, full: '50 Queries', short: '50 Qs' },
                    ] as const
                  ).map(({ id, icon: Icon, full, short }) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => selectView(id)}
                      className={`px-2 py-1 sm:px-2.5 rounded text-[11px] font-bold flex items-center gap-1.5 cursor-pointer transition-colors shrink-0 ${
                        activeView === id
                          ? 'bg-cyan-500/20 text-cyan-400'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <Icon size={12} />
                      <span className="hidden md:inline">{full}</span>
                      <span className="md:hidden">{short}</span>
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsProgressModalOpen(true)}
                className="hidden sm:flex items-center gap-1.5 text-[11px] text-slate-400 hover:text-cyan-400 bg-slate-950 px-2.5 py-1 rounded-full border border-slate-800 hover:border-cyan-500/40 font-semibold cursor-pointer shrink-0 transition-colors"
                title="Open DBMSQuest Progress Analytics & Reset"
              >
                <BarChart3 size={12} className="text-cyan-400" />
                <span>
                  {stats.solvedTotal}/{stats.totalLessons} ({stats.overallPercent}%)
                </span>
              </button>
            </div>

            {activeView === 'plan' ? (
              <StudyPlanView
                key={resetVersion}
                solvedSet={solvedSet}
                onToggleSolve={toggleSolved}
                onSelectProblem={handleSelectProblem}
              />
            ) : activeView === 'notes' ? (
              <PdfViewer key="notes" pdfUrl="/Full Notes.pdf" />
            ) : activeView === 'cheatsheet' ? (
              <PdfViewer key="cheatsheet" pdfUrl="/sql_cheatersheet.pdf" />
            ) : activeView === 'queries50' ? (
              <PdfViewer key="queries50" pdfUrl="/50 SQL Queries.pdf" />
            ) : (
          <div
            style={{ '--sidebar-width': `${sidebarWidth}px` } as React.CSSProperties}
            className={`grid grid-cols-1 h-full w-full overflow-hidden relative ${
              isSidebarCollapsed ? 'lg:grid-cols-1' : 'lg:grid-cols-[var(--sidebar-width)_1fr]'
            }`}
          >
            {/* Sidebar */}
            <Sidebar
              key={resetVersion}
              currentProblemId={currentProblemId}
              solvedSet={solvedSet}
              attemptedSet={attemptedSet}
              bookmarkedSet={bookmarkedSet}
              stats={stats}
              onSelectProblem={handleSelectProblem}
              isOpen={isSidebarOpen}
              isDesktopCollapsed={isSidebarCollapsed}
              width={sidebarWidth}
              onWidthChange={handleSidebarWidthChange}
              onClose={handleCloseSidebar}
              onToggleSolve={toggleSolved}
              onToggleBookmark={toggleBookmark}
              onOpenProgressModal={() => setIsProgressModalOpen(true)}
            />

            {/* Backdrop overlay for mobile drawer */}
            {isSidebarOpen && (
              <div
                className="fixed inset-0 bg-slate-950/60 z-30 lg:hidden cursor-pointer"
                onClick={() => setIsSidebarOpen(false)}
              />
            )}

            {/* Workspace Panel */}
            {!isDbLoaded ? (
              <div className="flex flex-col items-center justify-center gap-3 h-full bg-slate-950/40 w-full">
                <div className="w-8 h-8 border-2 border-cyan-400/20 border-t-cyan-400 rounded-full animate-spin" />
                <p className="text-xs text-slate-500 font-semibold tracking-wider uppercase">
                  Loading SQLite Database Engine...
                </p>
              </div>
            ) : dbError ? (
              <div className="flex flex-col items-center justify-center gap-3 h-full bg-slate-950/40 w-full">
                <AlertTriangle size={44} className="text-red-500 animate-pulse" />
                <h2 className="text-base font-semibold text-slate-200">Database Engine Error</h2>
                <p className="text-xs text-slate-400 max-w-[380px] leading-relaxed text-center">
                  {dbError}
                </p>
              </div>
            ) : (
              <div
                ref={containerRef}
                className="flex flex-col gap-4 p-3 h-full overflow-y-auto pb-12 bg-slate-950/20 w-full lg:grid lg:gap-0 lg:overflow-hidden lg:p-4 lg:pb-4"
                style={{
                  gridTemplateColumns: `calc(${colSplitPercent}% - 6px) 12px calc(${100 - colSplitPercent}% - 6px)`,
                }}
              >
                {/* Coding Sandbox Workspace */}
                {activeProblem.type === 'coding' && (
                  <>
                    {/* Left Column: Description (with Example/Hints/Solution) & Schema */}
                    <div
                      ref={leftColRef}
                      className="flex flex-col gap-4 h-auto lg:h-full lg:overflow-hidden shrink-0 lg:shrink lg:grid lg:gap-0"
                      style={{
                        gridTemplateRows: `calc(${leftRowSplitPercent}% - 6px) 12px calc(${100 - leftRowSplitPercent}% - 6px)`,
                      }}
                    >
                      <ProblemDescription
                        key={`${activeProblem.id}-${resetVersion}`}
                        problem={activeProblem}
                        meta={activeMeta}
                        isSolved={isSolved}
                        isBookmarked={isBookmarked}
                        expectedPreview={expectedPreview}
                        loadingPreview={loadingTables}
                        hasPrev={hasPrevLesson}
                        hasNext={hasNextLesson}
                        onPrev={handlePrevLesson}
                        onNext={handleNextLesson}
                        onUncomplete={unmarkSolved}
                        onToggleBookmark={toggleBookmark}
                        onUseSolution={handleUseSolution}
                      />

                      {/* Left Row Resizer */}
                      <div
                        onMouseDown={startLeftRowResize}
                        className="hidden lg:flex w-full h-[12px] items-center justify-center cursor-row-resize group z-10 select-none"
                      >
                        <div className="h-[1px] w-[20%] bg-slate-800/80 group-hover:bg-cyan-500 transition-colors group-hover:h-[2px] group-hover:shadow-[0_0_8px_rgba(34,211,238,0.8)]" />
                      </div>

                      {/* Schema Viewer */}
                      <div className="h-auto max-h-[300px] lg:max-h-none lg:h-full shrink-0 lg:shrink">
                        <SchemaViewer schemas={activeProblem.schema || []} />
                      </div>
                    </div>

                    {/* Column Resizer */}
                    <div
                      onMouseDown={startColResize}
                      className="hidden lg:flex w-[12px] h-full items-center justify-center cursor-col-resize group z-10 select-none"
                    >
                      <div className="w-[1px] h-[30%] bg-slate-800/80 group-hover:bg-cyan-500 transition-colors group-hover:w-[2px] group-hover:shadow-[0_0_8px_rgba(34,211,238,0.8)]" />
                    </div>

                    {/* Right Column: SQL Editor & Output */}
                    <div
                      ref={rightColRef}
                      className="flex flex-col gap-4 h-auto lg:h-full lg:overflow-hidden shrink-0 lg:shrink lg:grid lg:gap-0"
                      style={{
                        gridTemplateRows: `calc(${rightRowSplitPercent}% - 6px) 12px calc(${100 - rightRowSplitPercent}% - 6px)`,
                      }}
                    >
                      <div className="flex-1 min-h-[300px] lg:min-h-0 overflow-hidden shrink-0 lg:shrink lg:h-full">
                        <SqlEditor
                          value={currentCode}
                          onChange={handleCodeChange}
                          onRun={handleRunCode}
                          onSubmit={handleSubmitCode}
                          onReset={handleResetCode}
                          schemas={activeProblem.schema || []}
                          isEvaluating={isEvaluating}
                        />
                      </div>

                      {/* Right Row Resizer */}
                      <div
                        onMouseDown={startRightRowResize}
                        className="hidden lg:flex w-full h-[12px] items-center justify-center cursor-row-resize group z-10 select-none"
                      >
                        <div className="h-[1px] w-[20%] bg-slate-800/80 group-hover:bg-cyan-500 transition-colors group-hover:h-[2px] group-hover:shadow-[0_0_8px_rgba(34,211,238,0.8)]" />
                      </div>

                      <div className="flex-1 min-h-[250px] lg:min-h-0 overflow-hidden shrink-0 lg:shrink lg:h-full">
                        <ResultsPanel
                          seedTables={seedTables}
                          runResult={runResult}
                          submissionResult={submissionResult}
                          activeTab={activeTab}
                          setActiveTab={setActiveTab}
                          isLoading={loadingTables || isEvaluating}
                          explanation={activeProblem.explanation}
                          hasNextLesson={hasNextLesson}
                          onNextLesson={handleNextLesson}
                        />
                      </div>
                    </div>
                  </>
                )}

                {/* Theory Conceptual Workspace */}
                {activeProblem.type === 'theory' && (
                  <div className="flex flex-col gap-4 w-full lg:col-span-3 lg:grid lg:grid-cols-[1.5fr_1fr] lg:h-full lg:overflow-hidden">
                    {/* Left Column: Reading Content */}
                    <div className="bg-slate-900 border border-slate-800 rounded-lg shadow-lg overflow-hidden flex flex-col shrink-0 lg:shrink lg:h-full">
                      <div className="flex items-center justify-between px-4 py-3 bg-slate-950/50 border-b border-slate-800 min-h-[48px] gap-2">
                        <div className="flex items-center gap-2 font-semibold text-slate-200 text-sm min-w-0">
                          <BookOpen size={16} className="text-cyan-400 shrink-0" />
                          <span className="truncate">{activeProblem.title}</span>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {activeMeta && (
                            <span className="hidden sm:inline text-[10px] text-slate-500 mr-1">
                              Ch {activeMeta.chapterIndex}/{COURSE_STATS.totalChapters} • {activeMeta.lessonIndexInChapter}/{activeMeta.chapterLessonCount}
                            </span>
                          )}
                          <button
                            onClick={() => toggleBookmark(activeProblem.id)}
                            className={`p-1.5 rounded border transition-colors cursor-pointer ${
                              isBookmarked
                                ? 'bg-amber-950/30 border-amber-500/40 text-amber-400'
                                : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-amber-400'
                            }`}
                            title={isBookmarked ? 'Remove Bookmark' : 'Bookmark Lesson'}
                          >
                            <Bookmark size={12} className={isBookmarked ? 'fill-current' : ''} />
                          </button>
                          <button
                            onClick={handlePrevLesson}
                            disabled={!hasPrevLesson}
                            className="p-1.5 rounded bg-slate-950 border border-slate-800 text-slate-400 hover:text-slate-100 disabled:opacity-35 cursor-pointer"
                            title="Previous Lesson"
                          >
                            <ChevronLeft size={12} />
                          </button>
                          <button
                            onClick={handleNextLesson}
                            disabled={!hasNextLesson}
                            className="p-1.5 rounded bg-slate-950 border border-slate-800 text-slate-400 hover:text-slate-100 disabled:opacity-35 cursor-pointer"
                            title="Next Lesson"
                          >
                            <ChevronRight size={12} />
                          </button>
                          <span className="text-[9px] font-bold uppercase tracking-wider text-cyan-400 bg-cyan-950/40 border border-cyan-500/20 px-2 py-0.5 rounded">
                            THEORY
                          </span>
                        </div>
                      </div>
                      <div className="p-6 flex-1 overflow-y-auto select-text">
                        <MarkdownRenderer content={activeProblem.description} />
                      </div>
                      <div className="px-6 py-2.5 bg-slate-950/30 border-t border-slate-800/60 text-[10px] text-slate-500 leading-normal flex items-start gap-2 select-none">
                        <AlertCircle size={13} className="text-slate-500 shrink-0 mt-0.5" />
                        <span>
                          <strong>Free Learning Platform:</strong>{' '}Questions and notes are curated for educational SQL &amp; DBMS practice.
                        </span>
                      </div>
                    </div>

                    {/* Right Column: Learning Control Panel (or Interactive Quiz Task) */}
                    <div className="bg-slate-900 border border-slate-800 rounded-lg shadow-lg overflow-hidden flex flex-col shrink-0 lg:shrink lg:h-full">
                      <div className="flex items-center justify-between px-4 py-3 bg-slate-950/50 border-b border-slate-800 min-h-[48px]">
                        <span className="font-semibold text-slate-200 text-sm">
                          {activeProblem.quiz && activeProblem.quiz.length > 0
                            ? 'Interactive Quiz & Dashboard'
                            : 'Learning Dashboard'}
                        </span>
                        <span className="text-[10px] text-slate-400 font-medium bg-slate-950/80 px-2 py-0.5 rounded border border-slate-800">
                          {Math.max(1, Math.round(activeProblem.description.length / 500))} min read
                        </span>
                      </div>
                      <div className="p-5 sm:p-6 flex-1 overflow-y-auto flex flex-col justify-between select-text">
                        <div className="flex flex-col gap-5">
                          {/* Interactive Quiz Task when present */}
                          {activeProblem.quiz && activeProblem.quiz.length > 0 && (
                            <TheoryQuizTask
                              key={`${activeProblem.id}-${resetVersion}`}
                              questions={activeProblem.quiz}
                              isSolved={isSolved}
                              hasNextLesson={hasNextLesson}
                              onAllCorrect={() => markSolved(activeProblem.id)}
                              onNextLesson={handleNextLesson}
                            />
                          )}

                          {/* Key Takeaways */}
                          {activeProblem.takeaways && activeProblem.takeaways.length > 0 && (
                            <div className="p-4 bg-slate-950/40 border border-slate-800/80 rounded-lg">
                              <h4 className="text-[10px] font-bold uppercase tracking-wider text-cyan-400 mb-2.5 flex items-center gap-1.5">
                                <ListChecks size={12} className="text-cyan-400" />
                                Key Takeaways
                              </h4>
                              <ul className="flex flex-col gap-2">
                                {activeProblem.takeaways.map((takeaway, idx) => (
                                  <li
                                    key={idx}
                                    className="text-xs text-slate-300 leading-relaxed flex items-start gap-2"
                                  >
                                    <span className="text-cyan-500 font-bold mt-0.5">•</span>
                                    <span>{parseInlineCode(takeaway)}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {/* Self-Check Questions */}
                          {activeProblem.selfCheck && activeProblem.selfCheck.length > 0 && (
                            <div className="p-4 bg-slate-950/20 border border-slate-800/60 rounded-lg">
                              <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
                                <HelpCircle size={12} className="text-slate-400" />
                                Self-Reflection Questions
                              </h4>
                              <p className="text-[11px] text-slate-500 leading-relaxed mb-3">
                                Contemplate these questions to check your understanding:
                              </p>
                              <ul className="flex flex-col gap-2">
                                {activeProblem.selfCheck.map((q, idx) => (
                                  <li
                                    key={idx}
                                    className="text-xs text-slate-400 leading-relaxed flex items-start gap-2 font-medium"
                                  >
                                    <span className="text-slate-500 font-bold mt-0.5">?</span>
                                    <span>{parseInlineCode(q)}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {/* Personal Cloud-Synced Lesson Notes */}
                          <LessonNotesBox
                            key={`dbms:${activeProblem.id}`}
                            lessonKey={`dbms:${activeProblem.id}`}
                            value={lessonNotesApi.notes[`dbms:${activeProblem.id}`] || ''}
                            onChange={lessonNotesApi.setNote}
                          />
                        </div>

                        {/* Progress Controls */}
                        <div className="mt-6 border-t border-slate-800 pt-4 flex flex-col gap-4 select-none">
                          {isSolved ? (
                            <div className="flex flex-col gap-3">
                              <div className="flex items-start gap-2.5 p-3.5 rounded-lg border bg-emerald-950/20 border-emerald-500/20 text-emerald-400 text-xs leading-relaxed">
                                <CheckCircle2 size={16} className="text-emerald-400 shrink-0 mt-0.5" />
                                <div>
                                  <span className="font-semibold text-slate-200">Lesson Completed!</span>
                                  <div className="text-slate-400 mt-0.5">
                                    You have read and mastered these study notes.
                                  </div>
                                </div>
                              </div>
                              <div className="flex gap-2">
                                <button
                                  onClick={() => unmarkSolved(activeProblem.id)}
                                  className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 hover:text-red-400 text-slate-300 rounded font-semibold text-xs transition-colors cursor-pointer"
                                >
                                  Mark Incomplete
                                </button>
                                {hasNextLesson && (
                                  <button
                                    onClick={handleNextLesson}
                                    className="flex-1 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 rounded font-semibold text-xs hover:from-cyan-400 hover:to-blue-500 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                                  >
                                    Next Lesson
                                    <ArrowRight size={14} />
                                  </button>
                                )}
                              </div>
                            </div>
                          ) : (
                            <button
                              onClick={() => markSolved(activeProblem.id)}
                              className="w-full py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 rounded font-semibold text-xs hover:from-cyan-400 hover:to-blue-500 transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-[0_0_15px_rgba(34,211,238,0.15)]"
                            >
                              <BookOpen size={14} />
                              Mark as Completed
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
          )}
          </div>
        )}
      </main>

      {/* Progress & Analytics Modal (Unified 4-Course + 12-Week Heatmap) */}
      <ProgressModal
        isOpen={isProgressModalOpen}
        onClose={() => setIsProgressModalOpen(false)}
        stats={stats}
        platformCourses={platformCoursesOverview}
        allActivityDates={allActivityDates}
        onJumpToProblem={handleSelectProblem}
        onExport={exportProgress}
        onImport={importProgress}
        onReset={handleResetAllProgress}
      />

      {/* Firebase Username/Password Auth & Cloud Sync Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        isAuthenticated={Boolean(authSync.user)}
        username={authSync.username}
        syncStatus={authSync.syncStatus}
        lastSyncedAt={authSync.lastSyncedAt}
        syncError={authSync.syncError}
        dbmsSolved={stats.solvedTotal}
        dbmsTotal={stats.totalLessons}
        sdSolved={sdProgress.stats.solvedTotal}
        sdTotal={sdProgress.stats.totalLessons}
        jsSolved={jsProgress.stats.solvedTotal}
        jsTotal={jsProgress.stats.totalLessons}
        osSolved={osProgress.stats.solvedTotal}
        osTotal={osProgress.stats.totalLessons}
        onLogin={authSync.login}
        onSignup={authSync.signup}
        onLogout={authSync.logout}
        onChangePassword={authSync.changePassword}
        onSyncNow={() => authSync.syncNow()}
      />

      {/* Global Cmd/Ctrl+K Command Palette */}
      <CommandPalette
        isOpen={isCommandOpen}
        onClose={() => setIsCommandOpen(false)}
        theme={theme}
        dbmsSolved={solvedSet}
        sdSolved={sdProgress.solvedSet}
        jsSolved={jsProgress.solvedSet}
        osSolved={osProgress.solvedSet}
        onSelectDbms={handleSelectProblem}
        onSelectSd={handleOpenSdLesson}
        onSelectJs={handleOpenJsLesson}
        onSelectOs={handleOpenOsLesson}
        onOpenAnalytics={() => setIsProgressModalOpen(true)}
        onOpenMockQuiz={() => setIsMockQuizOpen(true)}
        onOpenOsLab={() => handleOpenOs('lab')}
        onToggleTheme={toggleTheme}
      />

      {/* Timed Cross-Course Placement Mock Interview Quiz */}
      <MockInterviewModal
        isOpen={isMockQuizOpen}
        onClose={() => setIsMockQuizOpen(false)}
      />
    </div>
  );
}
