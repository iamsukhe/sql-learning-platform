'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  BarChart3,
  Sun,
  Moon,
  Database,
  AlertTriangle,
  BookOpen,
  AlertCircle,
  FileText,
  FileCode,
  FileCode2,
  Cpu,
  Flame,
  CalendarDays,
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
import { useSharedSidebarState, usePersistedSplit } from '../hooks/useResizableLayout';
import Sidebar from '../components/Sidebar';
import SchemaViewer from '../components/SchemaViewer';
import SqlEditor from '../components/SqlEditor';
import ResultsPanel from '../components/ResultsPanel';
import PdfViewer from '../components/PdfViewer';
import MarkdownRenderer from '../components/MarkdownRenderer';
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
import CourseSubHeader from '../components/CourseSubHeader';
import LessonHeaderBar from '../components/LessonHeaderBar';
import LessonCompletionPanel from '../components/LessonCompletionPanel';
import {
  ResizableSidebarLayout,
  ResizableHorizontalSplit,
  ResizableVerticalSplit,
} from '../components/ResizableWorkspace';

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
  const {
    sidebarWidth,
    setSidebarWidth: handleSidebarWidthChange,
    isDesktopCollapsed: isSidebarCollapsed,
    setIsDesktopCollapsed: setIsSidebarCollapsed,
    toggleDesktopCollapsed: toggleDesktopSidebar,
  } = useSharedSidebarState(300);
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

  // Shared persisted panel splits
  const [colSplitPercent, setColSplitPercent] = usePersistedSplit('devquest-split-dbms-coding', 45, 25, 75);
  const [theoryColSplitPercent, setTheoryColSplitPercent] = usePersistedSplit('devquest-split-dbms-theory', 58, 30, 75);
  const [leftRowSplitPercent, setLeftRowSplitPercent] = usePersistedSplit('devquest-split-dbms-left-row', 58, 25, 80);
  const [rightRowSplitPercent, setRightRowSplitPercent] = usePersistedSplit('devquest-split-dbms-right-row', 50, 25, 80);

  const activeMeta = problemMetaMap.get(currentProblemId);
  const activeProblem = activeMeta?.problem || problems[0];
  const activeGlobalIndex = activeMeta?.globalIndex ?? 0;

  // Initialize theme from localStorage on mount
  useEffect(() => {
    const savedTheme = (localStorage.getItem('dbmsquest-theme') ||
      localStorage.getItem('sqlquest-theme') ||
      localStorage.getItem('leetdbms-theme') ||
      localStorage.getItem('leetsql-theme') ||
      'dark') as 'dark' | 'light';

    document.documentElement.setAttribute('data-theme', savedTheme);
    queueMicrotask(() => {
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

  const handleCloseSidebar = useCallback(() => {
    setIsSidebarOpen(false);
    if (typeof window !== 'undefined' && window.innerWidth >= 1024) {
      setIsSidebarCollapsed(true);
    }
  }, [setIsSidebarCollapsed]);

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
          /* DBMSQuest Sub-Platform Container with Shared Sub-Header & Resizable Layout */
          <div className="grid grid-rows-[48px_1fr] h-full w-full overflow-hidden">
            <CourseSubHeader
              title="DBMSQuest"
              icon={Database}
              tabs={[
                { id: 'sql', label: 'SQL Problems', shortLabel: 'SQL', icon: Database },
                { id: 'plan', label: 'Study Plan', shortLabel: 'Plan', icon: CalendarDays },
                { id: 'notes', label: 'Lecture Notes', shortLabel: 'Notes', icon: BookOpen },
                { id: 'cheatsheet', label: 'Cheat Sheet', shortLabel: 'Sheet', icon: FileText },
                { id: 'queries50', label: '50 Queries', shortLabel: '50 Qs', icon: FileCode },
              ]}
              activeTab={activeView as 'sql' | 'plan' | 'notes' | 'cheatsheet' | 'queries50'}
              onSelectTab={(tab) => selectView(tab)}
              showSidebarToggles={activeView === 'sql'}
              isDesktopCollapsed={isSidebarCollapsed}
              onToggleMobileSidebar={() => setIsSidebarOpen((o) => !o)}
              onToggleDesktopSidebar={toggleDesktopSidebar}
              sidebarLabel="Syllabus Sidebar"
              progressLabel={`${stats.solvedTotal}/${stats.totalLessons} (${stats.overallPercent}%)`}
              onClickProgress={() => setIsProgressModalOpen(true)}
              progressTitle="Open DBMSQuest Progress Analytics & Reset"
            />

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
              <ResizableSidebarLayout
                sidebarWidth={sidebarWidth}
                isDesktopCollapsed={isSidebarCollapsed}
                isMobileSidebarOpen={isSidebarOpen}
                onCloseMobileSidebar={() => setIsSidebarOpen(false)}
                sidebar={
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
                }
              >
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
                ) : activeProblem.type === 'coding' ? (
                  <ResizableHorizontalSplit
                    splitPercent={colSplitPercent}
                    onSplitChange={setColSplitPercent}
                    className="flex flex-col gap-4 p-3 h-full overflow-y-auto pb-12 bg-slate-950/20 w-full lg:grid lg:gap-0 lg:overflow-hidden lg:p-4 lg:pb-4"
                    left={
                      <ResizableVerticalSplit
                        splitPercent={leftRowSplitPercent}
                        onSplitChange={setLeftRowSplitPercent}
                        handleTitle="Drag to resize problem description & schema"
                        top={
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
                        }
                        bottom={
                          <div className="h-auto max-h-[300px] lg:max-h-none lg:h-full shrink-0 lg:shrink">
                            <SchemaViewer schemas={activeProblem.schema || []} />
                          </div>
                        }
                      />
                    }
                    right={
                      <ResizableVerticalSplit
                        splitPercent={rightRowSplitPercent}
                        onSplitChange={setRightRowSplitPercent}
                        handleTitle="Drag to resize SQL editor & results"
                        top={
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
                        }
                        bottom={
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
                        }
                      />
                    }
                  />
                ) : (
                  <ResizableHorizontalSplit
                    splitPercent={theoryColSplitPercent}
                    onSplitChange={setTheoryColSplitPercent}
                    minPercent={30}
                    maxPercent={75}
                    left={
                      <div className="bg-slate-900 border border-slate-800 rounded-lg shadow-lg overflow-hidden flex flex-col shrink-0 lg:shrink lg:h-full">
                        <LessonHeaderBar
                          icon={BookOpen}
                          title={activeProblem.title}
                          positionLabel={
                            activeMeta
                              ? `Ch ${activeMeta.chapterIndex}/${COURSE_STATS.totalChapters} • ${activeMeta.lessonIndexInChapter}/${activeMeta.chapterLessonCount}`
                              : undefined
                          }
                          tagLabel="THEORY"
                          isBookmarked={isBookmarked}
                          hasPrev={hasPrevLesson}
                          hasNext={hasNextLesson}
                          onToggleBookmark={() => toggleBookmark(activeProblem.id)}
                          onPrev={handlePrevLesson}
                          onNext={handleNextLesson}
                        />
                        <div className="p-6 flex-1 overflow-y-auto select-text">
                          <MarkdownRenderer content={activeProblem.description} />
                        </div>
                        <div className="px-6 py-2.5 bg-slate-950/30 border-t border-slate-800/60 text-[10px] text-slate-500 leading-normal flex items-start gap-2 select-none">
                          <AlertCircle size={13} className="text-slate-500 shrink-0 mt-0.5" />
                          <span>
                            <strong>Free Learning Platform:</strong> Questions and notes are curated for educational SQL &amp; DBMS practice.
                          </span>
                        </div>
                      </div>
                    }
                    right={
                      <LessonCompletionPanel
                        headerTitle={
                          activeProblem.quiz && activeProblem.quiz.length > 0
                            ? 'Interactive Quiz & Dashboard'
                            : 'Learning Dashboard'
                        }
                        timeLabel={`${Math.max(1, Math.round(activeProblem.description.length / 500))} min read`}
                        topSlot={
                          activeProblem.quiz && activeProblem.quiz.length > 0 ? (
                            <TheoryQuizTask
                              key={`${activeProblem.id}-${resetVersion}`}
                              questions={activeProblem.quiz}
                              isSolved={isSolved}
                              hasNextLesson={hasNextLesson}
                              onAllCorrect={() => markSolved(activeProblem.id)}
                              onNextLesson={handleNextLesson}
                            />
                          ) : undefined
                        }
                        takeawaysTitle="Key Takeaways"
                        takeaways={activeProblem.takeaways}
                        selfCheckTitle="Self-Reflection Questions"
                        selfCheckSubtitle="Contemplate these questions to check your understanding:"
                        selfCheck={activeProblem.selfCheck}
                        noteKey={`dbms:${activeProblem.id}`}
                        noteValue={lessonNotesApi.notes[`dbms:${activeProblem.id}`] || ''}
                        onChangeNote={lessonNotesApi.setNote}
                        isSolved={isSolved}
                        completedTitle="Lesson Completed!"
                        completedSubtitle="You have read and mastered these study notes."
                        markCompleteLabel="Mark as Completed"
                        nextLabel="Next Lesson"
                        hasNext={hasNextLesson}
                        onMarkSolved={() => markSolved(activeProblem.id)}
                        onUnmarkSolved={() => unmarkSolved(activeProblem.id)}
                        onNext={handleNextLesson}
                      />
                    }
                  />
                )}
              </ResizableSidebarLayout>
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
