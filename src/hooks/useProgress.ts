'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { chapters, problems, COURSE_STATS } from '../data/problems';
import type { DbmsProgressSnapshot } from '../services/cloudSync';

export interface ProgressExportData {
  version: 2;
  exportedAt: string;
  solvedProblems: string[];
  solvedAt: Record<string, string>;
  attemptedProblems: string[];
  bookmarkedProblems: string[];
  activityDates: string[];
  userCodes: Record<string, string>;
}

export interface ChapterProgress {
  chapterId: string;
  title: string;
  chapterNumber: number;
  total: number;
  solved: number;
  codingTotal: number;
  codingSolved: number;
  theoryTotal: number;
  theorySolved: number;
  percent: number;
  nextUnsolvedId: string | null;
}

export interface ProgressStats {
  totalChapters: number;
  completedChapters: number;
  totalLessons: number;
  solvedTotal: number;
  overallPercent: number;
  codingTotal: number;
  codingSolved: number;
  theoryTotal: number;
  theorySolved: number;
  easyTotal: number;
  easySolved: number;
  mediumTotal: number;
  mediumSolved: number;
  hardTotal: number;
  hardSolved: number;
  attemptedCount: number;
  bookmarkedCount: number;
  currentStreak: number;
  activeDays: number;
  chapterBreakdown: ChapterProgress[];
  nextUnsolvedId: string | null;
}

const STORAGE_KEYS = {
  solved: 'dbmsquest-solved',
  solvedAt: 'dbmsquest-solved-at',
  attempted: 'dbmsquest-attempted',
  bookmarked: 'dbmsquest-bookmarked',
  activityDates: 'dbmsquest-activity-dates',
  codes: 'dbmsquest-codes',
  currentProblem: 'dbmsquest-current-problem',
  activeView: 'dbmsquest-active-view',
} as const;

const LEGACY_PROGRESS_KEYS = [
  'sqlquest-solved',
  'leetdbms-solved',
  'leetsql-solved',
  'sqlquest-codes',
  'leetdbms-codes',
  'leetsql-codes',
  'sqlquest-current-problem',
  'sqlquest-active-view',
  'sqlquest-expanded-chapters',
  'dbmsquest-expanded-chapters',
  'dbmsquest-study-plan',
] as const;

const validProblemIdSet = new Set(problems.map((p) => p.id));

function todayDateKey(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function computeStreak(dates: string[]): number {
  if (dates.length === 0) return 0;
  const dateSet = new Set(dates);
  const now = new Date();
  const cursor = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  const formatKey = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

  // Allow streak to start today or yesterday
  if (!dateSet.has(formatKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
    if (!dateSet.has(formatKey(cursor))) return 0;
  }

  let streak = 0;
  while (dateSet.has(formatKey(cursor))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

function safeJsonParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export type PlatformView =
  | 'home'
  | 'sql'
  | 'plan'
  | 'system-design'
  | 'javascript'
  | 'os'
  | 'notes'
  | 'cheatsheet'
  | 'queries50';

const VALID_VIEWS: readonly PlatformView[] = [
  'home',
  'sql',
  'plan',
  'system-design',
  'javascript',
  'os',
  'notes',
  'cheatsheet',
  'queries50',
];

export function useProgress() {
  const [solvedProblems, setSolvedProblems] = useState<string[]>([]);
  const [solvedAt, setSolvedAt] = useState<Record<string, string>>({});
  const [attemptedProblems, setAttemptedProblems] = useState<string[]>([]);
  const [bookmarkedProblems, setBookmarkedProblems] = useState<string[]>([]);
  const [activityDates, setActivityDates] = useState<string[]>([]);
  const [userCodes, setUserCodes] = useState<Record<string, string>>({});
  const [currentProblemId, setCurrentProblemId] = useState<string>(problems[0].id);
  const [activeView, setActiveView] = useState<PlatformView>('home');
  const [hydrated, setHydrated] = useState(false);

  const codeSaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Hydrate all persisted state once on mount (compatible with legacy storage keys)
  useEffect(() => {
    const rawSolved =
      localStorage.getItem(STORAGE_KEYS.solved) ||
      localStorage.getItem('sqlquest-solved') ||
      localStorage.getItem('leetdbms-solved') ||
      localStorage.getItem('leetsql-solved');
    const rawCodes =
      localStorage.getItem(STORAGE_KEYS.codes) ||
      localStorage.getItem('sqlquest-codes') ||
      localStorage.getItem('leetdbms-codes') ||
      localStorage.getItem('leetsql-codes');
    const rawProblemId =
      localStorage.getItem(STORAGE_KEYS.currentProblem) ||
      localStorage.getItem('sqlquest-current-problem');
    const rawView =
      localStorage.getItem(STORAGE_KEYS.activeView) ||
      localStorage.getItem('sqlquest-active-view');

    const parsedSolved = safeJsonParse<string[]>(rawSolved, []).filter((id) =>
      validProblemIdSet.has(id)
    );
    const parsedSolvedAt = safeJsonParse<Record<string, string>>(
      localStorage.getItem(STORAGE_KEYS.solvedAt),
      {}
    );
    const parsedAttempted = safeJsonParse<string[]>(
      localStorage.getItem(STORAGE_KEYS.attempted),
      []
    ).filter((id) => validProblemIdSet.has(id));
    const parsedBookmarked = safeJsonParse<string[]>(
      localStorage.getItem(STORAGE_KEYS.bookmarked),
      []
    ).filter((id) => validProblemIdSet.has(id));
    const parsedDates = safeJsonParse<string[]>(
      localStorage.getItem(STORAGE_KEYS.activityDates),
      []
    );
    const parsedCodes = safeJsonParse<Record<string, string>>(rawCodes, {});

    // Hydrate in a single microtask batch to satisfy React 19 effect rules cleanly
    queueMicrotask(() => {
      setSolvedProblems(Array.from(new Set(parsedSolved)));
      setSolvedAt(parsedSolvedAt);
      setAttemptedProblems(Array.from(new Set(parsedAttempted)));
      setBookmarkedProblems(Array.from(new Set(parsedBookmarked)));
      setActivityDates(Array.from(new Set(parsedDates)));
      setUserCodes(parsedCodes);
      if (rawProblemId && validProblemIdSet.has(rawProblemId)) {
        setCurrentProblemId(rawProblemId);
      }
      if (rawView && VALID_VIEWS.includes(rawView as PlatformView)) {
        setActiveView(rawView as PlatformView);
      }
      setHydrated(true);
    });
  }, []);

  // Cleanup debounce timer on unmount
  useEffect(() => {
    return () => {
      if (codeSaveTimerRef.current) clearTimeout(codeSaveTimerRef.current);
    };
  }, []);

  const recordTodayActivity = useCallback(() => {
    const today = todayDateKey();
    setActivityDates((prev) => {
      if (prev.includes(today)) return prev;
      const next = [...prev, today];
      try {
        localStorage.setItem(STORAGE_KEYS.activityDates, JSON.stringify(next));
      } catch {}
      return next;
    });
  }, []);

  const selectView = useCallback((view: PlatformView) => {
    setActiveView(view);
    try {
      localStorage.setItem(STORAGE_KEYS.activeView, view);
    } catch {}
  }, []);

  const selectProblem = useCallback((id: string) => {
    if (!validProblemIdSet.has(id)) return;
    setCurrentProblemId(id);
    try {
      localStorage.setItem(STORAGE_KEYS.currentProblem, id);
    } catch {}
  }, []);

  const markSolved = useCallback(
    (problemId: string) => {
      recordTodayActivity();
      setSolvedProblems((prev) => {
        if (prev.includes(problemId)) return prev;
        const next = [...prev, problemId];
        try {
          localStorage.setItem(STORAGE_KEYS.solved, JSON.stringify(next));
        } catch {}
        return next;
      });
      setSolvedAt((prev) => {
        if (prev[problemId]) return prev;
        const next = { ...prev, [problemId]: new Date().toISOString() };
        try {
          localStorage.setItem(STORAGE_KEYS.solvedAt, JSON.stringify(next));
        } catch {}
        return next;
      });
    },
    [recordTodayActivity]
  );

  const unmarkSolved = useCallback((problemId: string) => {
    setSolvedProblems((prev) => {
      if (!prev.includes(problemId)) return prev;
      const next = prev.filter((id) => id !== problemId);
      try {
        localStorage.setItem(STORAGE_KEYS.solved, JSON.stringify(next));
      } catch {}
      return next;
    });
    setSolvedAt((prev) => {
      if (!prev[problemId]) return prev;
      const next = { ...prev };
      delete next[problemId];
      try {
        localStorage.setItem(STORAGE_KEYS.solvedAt, JSON.stringify(next));
      } catch {}
      return next;
    });
  }, []);

  const toggleSolved = useCallback(
    (problemId: string) => {
      if (solvedProblems.includes(problemId)) {
        unmarkSolved(problemId);
      } else {
        markSolved(problemId);
      }
    },
    [solvedProblems, markSolved, unmarkSolved]
  );

  const markAttempted = useCallback(
    (problemId: string) => {
      recordTodayActivity();
      setAttemptedProblems((prev) => {
        if (prev.includes(problemId)) return prev;
        const next = [...prev, problemId];
        try {
          localStorage.setItem(STORAGE_KEYS.attempted, JSON.stringify(next));
        } catch {}
        return next;
      });
    },
    [recordTodayActivity]
  );

  const toggleBookmark = useCallback((problemId: string) => {
    setBookmarkedProblems((prev) => {
      const next = prev.includes(problemId)
        ? prev.filter((id) => id !== problemId)
        : [...prev, problemId];
      try {
        localStorage.setItem(STORAGE_KEYS.bookmarked, JSON.stringify(next));
      } catch {}
      return next;
    });
  }, []);

  const setProblemCode = useCallback((problemId: string, code: string) => {
    setUserCodes((prev) => {
      const next = { ...prev, [problemId]: code };
      if (codeSaveTimerRef.current) clearTimeout(codeSaveTimerRef.current);
      codeSaveTimerRef.current = setTimeout(() => {
        try {
          localStorage.setItem(STORAGE_KEYS.codes, JSON.stringify(next));
        } catch {}
      }, 300);
      return next;
    });
  }, []);

  const exportProgress = useCallback((): ProgressExportData => {
    return {
      version: 2,
      exportedAt: new Date().toISOString(),
      solvedProblems,
      solvedAt,
      attemptedProblems,
      bookmarkedProblems,
      activityDates,
      userCodes,
    };
  }, [solvedProblems, solvedAt, attemptedProblems, bookmarkedProblems, activityDates, userCodes]);

  const importProgress = useCallback((data: Partial<ProgressExportData>): boolean => {
    try {
      const nextSolved = Array.from(
        new Set((data.solvedProblems || []).filter((id) => validProblemIdSet.has(id)))
      );
      const nextSolvedAt = data.solvedAt || {};
      const nextAttempted = Array.from(
        new Set((data.attemptedProblems || []).filter((id) => validProblemIdSet.has(id)))
      );
      const nextBookmarked = Array.from(
        new Set((data.bookmarkedProblems || []).filter((id) => validProblemIdSet.has(id)))
      );
      const nextDates = Array.from(new Set(data.activityDates || []));
      const nextCodes = data.userCodes || {};

      setSolvedProblems(nextSolved);
      setSolvedAt(nextSolvedAt);
      setAttemptedProblems(nextAttempted);
      setBookmarkedProblems(nextBookmarked);
      setActivityDates(nextDates);
      setUserCodes(nextCodes);

      localStorage.setItem(STORAGE_KEYS.solved, JSON.stringify(nextSolved));
      localStorage.setItem(STORAGE_KEYS.solvedAt, JSON.stringify(nextSolvedAt));
      localStorage.setItem(STORAGE_KEYS.attempted, JSON.stringify(nextAttempted));
      localStorage.setItem(STORAGE_KEYS.bookmarked, JSON.stringify(nextBookmarked));
      localStorage.setItem(STORAGE_KEYS.activityDates, JSON.stringify(nextDates));
      localStorage.setItem(STORAGE_KEYS.codes, JSON.stringify(nextCodes));
      return true;
    } catch {
      return false;
    }
  }, []);

  const resetProgress = useCallback(() => {
    // Cancel any pending debounced code save so it cannot re-write old code after reset
    if (codeSaveTimerRef.current) {
      clearTimeout(codeSaveTimerRef.current);
      codeSaveTimerRef.current = null;
    }

    // Reset all in-memory progress state immediately
    setSolvedProblems([]);
    setSolvedAt({});
    setAttemptedProblems([]);
    setBookmarkedProblems([]);
    setActivityDates([]);
    setUserCodes({});
    setCurrentProblemId(problems[0].id);

    // Clear all current progress keys AND legacy migration keys so nothing resurrects on reload
    const keysToRemove = [
      STORAGE_KEYS.solved,
      STORAGE_KEYS.solvedAt,
      STORAGE_KEYS.attempted,
      STORAGE_KEYS.bookmarked,
      STORAGE_KEYS.activityDates,
      STORAGE_KEYS.codes,
      STORAGE_KEYS.currentProblem,
      ...LEGACY_PROGRESS_KEYS,
    ];
    for (const key of keysToRemove) {
      try {
        localStorage.removeItem(key);
      } catch {}
    }
  }, []);

  const applySnapshot = useCallback((snap: DbmsProgressSnapshot) => {
    const nextSolved = Array.from(
      new Set((snap.solvedProblems || []).filter((id) => validProblemIdSet.has(id)))
    );
    const nextSolvedAt = snap.solvedAt || {};
    const nextAttempted = Array.from(
      new Set((snap.attemptedProblems || []).filter((id) => validProblemIdSet.has(id)))
    );
    const nextBookmarked = Array.from(
      new Set((snap.bookmarkedProblems || []).filter((id) => validProblemIdSet.has(id)))
    );
    const nextDates = Array.from(new Set(snap.activityDates || []));
    const nextCodes = snap.userCodes || {};
    const nextCurrent =
      snap.currentProblemId && validProblemIdSet.has(snap.currentProblemId)
        ? snap.currentProblemId
        : problems[0].id;

    setSolvedProblems(nextSolved);
    setSolvedAt(nextSolvedAt);
    setAttemptedProblems(nextAttempted);
    setBookmarkedProblems(nextBookmarked);
    setActivityDates(nextDates);
    setUserCodes(nextCodes);
    setCurrentProblemId(nextCurrent);

    try {
      localStorage.setItem(STORAGE_KEYS.solved, JSON.stringify(nextSolved));
      localStorage.setItem(STORAGE_KEYS.solvedAt, JSON.stringify(nextSolvedAt));
      localStorage.setItem(STORAGE_KEYS.attempted, JSON.stringify(nextAttempted));
      localStorage.setItem(STORAGE_KEYS.bookmarked, JSON.stringify(nextBookmarked));
      localStorage.setItem(STORAGE_KEYS.activityDates, JSON.stringify(nextDates));
      localStorage.setItem(STORAGE_KEYS.codes, JSON.stringify(nextCodes));
      localStorage.setItem(STORAGE_KEYS.currentProblem, nextCurrent);
    } catch {}
  }, []);

  const snapshot: DbmsProgressSnapshot = useMemo(
    () => ({
      solvedProblems,
      solvedAt,
      attemptedProblems,
      bookmarkedProblems,
      activityDates,
      userCodes,
      currentProblemId,
    }),
    [
      solvedProblems,
      solvedAt,
      attemptedProblems,
      bookmarkedProblems,
      activityDates,
      userCodes,
      currentProblemId,
    ]
  );

  // Precomputed sets for O(1) membership checks in Sidebar & workspace
  const solvedSet = useMemo(() => new Set(solvedProblems), [solvedProblems]);
  const attemptedSet = useMemo(() => new Set(attemptedProblems), [attemptedProblems]);
  const bookmarkedSet = useMemo(() => new Set(bookmarkedProblems), [bookmarkedProblems]);

  // Rich progress analytics
  const stats: ProgressStats = useMemo(() => {
    let codingSolved = 0;
    let theorySolved = 0;
    let easySolved = 0;
    let mediumSolved = 0;
    let hardSolved = 0;
    let nextUnsolvedId: string | null = null;

    for (const p of problems) {
      if (solvedSet.has(p.id)) {
        if (p.type === 'coding') codingSolved++;
        else theorySolved++;
        if (p.difficulty === 'Easy') easySolved++;
        else if (p.difficulty === 'Medium') mediumSolved++;
        else if (p.difficulty === 'Hard') hardSolved++;
      } else if (!nextUnsolvedId) {
        nextUnsolvedId = p.id;
      }
    }

    let completedChapters = 0;
    const chapterBreakdown: ChapterProgress[] = chapters.map((ch, idx) => {
      let chSolved = 0;
      let chCodingTotal = 0;
      let chCodingSolved = 0;
      let chTheoryTotal = 0;
      let chTheorySolved = 0;
      let chNextUnsolved: string | null = null;

      for (const l of ch.lessons) {
        const isSolved = solvedSet.has(l.id);
        if (isSolved) chSolved++;
        else if (!chNextUnsolved) chNextUnsolved = l.id;

        if (l.type === 'coding') {
          chCodingTotal++;
          if (isSolved) chCodingSolved++;
        } else {
          chTheoryTotal++;
          if (isSolved) chTheorySolved++;
        }
      }

      const total = ch.lessons.length;
      if (total > 0 && chSolved === total) completedChapters++;

      return {
        chapterId: ch.id,
        title: ch.title,
        chapterNumber: idx + 1,
        total,
        solved: chSolved,
        codingTotal: chCodingTotal,
        codingSolved: chCodingSolved,
        theoryTotal: chTheoryTotal,
        theorySolved: chTheorySolved,
        percent: total > 0 ? Math.round((chSolved / total) * 100) : 0,
        nextUnsolvedId: chNextUnsolved,
      };
    });

    const solvedTotal = solvedProblems.length;
    const overallPercent =
      COURSE_STATS.totalLessons > 0
        ? Math.round((solvedTotal / COURSE_STATS.totalLessons) * 100)
        : 0;

    return {
      totalChapters: COURSE_STATS.totalChapters,
      completedChapters,
      totalLessons: COURSE_STATS.totalLessons,
      solvedTotal,
      overallPercent,
      codingTotal: COURSE_STATS.codingCount,
      codingSolved,
      theoryTotal: COURSE_STATS.theoryCount,
      theorySolved,
      easyTotal: COURSE_STATS.easyCount,
      easySolved,
      mediumTotal: COURSE_STATS.mediumCount,
      mediumSolved,
      hardTotal: COURSE_STATS.hardCount,
      hardSolved,
      attemptedCount: attemptedProblems.filter((id) => !solvedSet.has(id)).length,
      bookmarkedCount: bookmarkedProblems.length,
      currentStreak: computeStreak(activityDates),
      activeDays: activityDates.length,
      chapterBreakdown,
      nextUnsolvedId,
    };
  }, [solvedSet, solvedProblems.length, attemptedProblems, bookmarkedProblems.length, activityDates]);

  return {
    hydrated,
    activeView,
    selectView,
    currentProblemId,
    selectProblem,
    solvedProblems,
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
    snapshot,
    applySnapshot,
    stats,
  };
}
