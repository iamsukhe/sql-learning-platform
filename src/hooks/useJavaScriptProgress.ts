'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { jsChapters, jsLessons, JS_COURSE_STATS } from '../data/javascript';
import type { JsProgressSnapshot } from '../services/cloudSync';

const JS_STORAGE_KEYS = {
  solved: 'dbmsquest-js-solved',
  bookmarked: 'dbmsquest-js-bookmarked',
  activityDates: 'dbmsquest-js-activity-dates',
  currentLesson: 'dbmsquest-js-current-lesson',
  studyPlan: 'dbmsquest-js-study-plan',
} as const;

const validJsIds = new Set(jsLessons.map((l) => l.id));

function todayDateKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function computeStreak(dates: string[]): number {
  if (dates.length === 0) return 0;
  const set = new Set(dates);
  const now = new Date();
  const cursor = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const fmt = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  if (!set.has(fmt(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
    if (!set.has(fmt(cursor))) return 0;
  }
  let streak = 0;
  while (set.has(fmt(cursor))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function useJavaScriptProgress() {
  const [solvedIds, setSolvedIds] = useState<string[]>([]);
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>([]);
  const [activityDates, setActivityDates] = useState<string[]>([]);
  const [currentLessonId, setCurrentLessonId] = useState<string>(jsLessons[0].id);
  const [hydrated, setHydrated] = useState<boolean>(false);

  useEffect(() => {
    const parsedSolved = safeParse<string[]>(
      localStorage.getItem(JS_STORAGE_KEYS.solved),
      []
    ).filter((id) => validJsIds.has(id));
    const parsedBookmarked = safeParse<string[]>(
      localStorage.getItem(JS_STORAGE_KEYS.bookmarked),
      []
    ).filter((id) => validJsIds.has(id));
    const parsedDates = safeParse<string[]>(
      localStorage.getItem(JS_STORAGE_KEYS.activityDates),
      []
    );
    const savedCurrent = localStorage.getItem(JS_STORAGE_KEYS.currentLesson);

    queueMicrotask(() => {
      setSolvedIds(Array.from(new Set(parsedSolved)));
      setBookmarkedIds(Array.from(new Set(parsedBookmarked)));
      setActivityDates(Array.from(new Set(parsedDates)));
      if (savedCurrent && validJsIds.has(savedCurrent)) {
        setCurrentLessonId(savedCurrent);
      }
      setHydrated(true);
    });
  }, []);

  const recordActivity = useCallback(() => {
    const today = todayDateKey();
    setActivityDates((prev) => {
      if (prev.includes(today)) return prev;
      const next = [...prev, today];
      try {
        localStorage.setItem(JS_STORAGE_KEYS.activityDates, JSON.stringify(next));
      } catch {}
      return next;
    });
  }, []);

  const selectLesson = useCallback((id: string) => {
    if (!validJsIds.has(id)) return;
    setCurrentLessonId(id);
    try {
      localStorage.setItem(JS_STORAGE_KEYS.currentLesson, id);
    } catch {}
  }, []);

  const markSolved = useCallback(
    (id: string) => {
      recordActivity();
      setSolvedIds((prev) => {
        if (prev.includes(id)) return prev;
        const next = [...prev, id];
        try {
          localStorage.setItem(JS_STORAGE_KEYS.solved, JSON.stringify(next));
        } catch {}
        return next;
      });
    },
    [recordActivity]
  );

  const unmarkSolved = useCallback((id: string) => {
    setSolvedIds((prev) => {
      if (!prev.includes(id)) return prev;
      const next = prev.filter((item) => item !== id);
      try {
        localStorage.setItem(JS_STORAGE_KEYS.solved, JSON.stringify(next));
      } catch {}
      return next;
    });
  }, []);

  const toggleSolved = useCallback(
    (id: string) => {
      if (solvedIds.includes(id)) unmarkSolved(id);
      else markSolved(id);
    },
    [solvedIds, markSolved, unmarkSolved]
  );

  const toggleBookmark = useCallback((id: string) => {
    setBookmarkedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem(JS_STORAGE_KEYS.bookmarked, JSON.stringify(next));
      } catch {}
      return next;
    });
  }, []);

  const resetProgress = useCallback(() => {
    setSolvedIds([]);
    setBookmarkedIds([]);
    setActivityDates([]);
    setCurrentLessonId(jsLessons[0].id);
    for (const key of Object.values(JS_STORAGE_KEYS)) {
      try {
        localStorage.removeItem(key);
      } catch {}
    }
  }, []);

  const applySnapshot = useCallback((snap: JsProgressSnapshot) => {
    const nextSolved = Array.from(
      new Set((snap.solvedIds || []).filter((id) => validJsIds.has(id)))
    );
    const nextBookmarked = Array.from(
      new Set((snap.bookmarkedIds || []).filter((id) => validJsIds.has(id)))
    );
    const nextDates = Array.from(new Set(snap.activityDates || []));
    const nextCurrent =
      snap.currentLessonId && validJsIds.has(snap.currentLessonId)
        ? snap.currentLessonId
        : jsLessons[0].id;

    setSolvedIds(nextSolved);
    setBookmarkedIds(nextBookmarked);
    setActivityDates(nextDates);
    setCurrentLessonId(nextCurrent);

    try {
      localStorage.setItem(JS_STORAGE_KEYS.solved, JSON.stringify(nextSolved));
      localStorage.setItem(JS_STORAGE_KEYS.bookmarked, JSON.stringify(nextBookmarked));
      localStorage.setItem(JS_STORAGE_KEYS.activityDates, JSON.stringify(nextDates));
      localStorage.setItem(JS_STORAGE_KEYS.currentLesson, nextCurrent);
    } catch {}
  }, []);

  const snapshot: JsProgressSnapshot = useMemo(
    () => ({
      solvedIds,
      bookmarkedIds,
      activityDates,
      currentLessonId,
    }),
    [solvedIds, bookmarkedIds, activityDates, currentLessonId]
  );

  const solvedSet = useMemo(() => new Set(solvedIds), [solvedIds]);
  const bookmarkedSet = useMemo(() => new Set(bookmarkedIds), [bookmarkedIds]);

  const stats = useMemo(() => {
    let season1Solved = 0;
    let season2Solved = 0;
    let beginnerSolved = 0;
    let intermediateSolved = 0;
    let advancedSolved = 0;
    let nextUnsolvedId: string | null = null;

    for (const l of jsLessons) {
      if (solvedSet.has(l.id)) {
        if (l.season === 'Season 1') season1Solved++;
        else season2Solved++;
        if (l.difficulty === 'Beginner') beginnerSolved++;
        else if (l.difficulty === 'Intermediate') intermediateSolved++;
        else advancedSolved++;
      } else if (!nextUnsolvedId) {
        nextUnsolvedId = l.id;
      }
    }

    let completedChapters = 0;
    for (const ch of jsChapters) {
      if (ch.lessons.length > 0 && ch.lessons.every((l) => solvedSet.has(l.id))) {
        completedChapters++;
      }
    }

    const solvedTotal = solvedIds.length;
    const overallPercent =
      JS_COURSE_STATS.totalLessons > 0
        ? Math.round((solvedTotal / JS_COURSE_STATS.totalLessons) * 100)
        : 0;

    return {
      totalChapters: JS_COURSE_STATS.totalChapters,
      completedChapters,
      totalLessons: JS_COURSE_STATS.totalLessons,
      solvedTotal,
      overallPercent,
      season1Total: JS_COURSE_STATS.season1Count,
      season1Solved,
      season2Total: JS_COURSE_STATS.season2Count,
      season2Solved,
      beginnerTotal: JS_COURSE_STATS.beginnerCount,
      beginnerSolved,
      intermediateTotal: JS_COURSE_STATS.intermediateCount,
      intermediateSolved,
      advancedTotal: JS_COURSE_STATS.advancedCount,
      advancedSolved,
      totalImages: JS_COURSE_STATS.totalImages,
      bookmarkedCount: bookmarkedIds.length,
      currentStreak: computeStreak(activityDates),
      nextUnsolvedId,
    };
  }, [solvedSet, solvedIds.length, bookmarkedIds.length, activityDates]);

  return {
    hydrated,
    currentLessonId,
    selectLesson,
    solvedSet,
    bookmarkedSet,
    markSolved,
    unmarkSolved,
    toggleSolved,
    toggleBookmark,
    resetProgress,
    snapshot,
    applySnapshot,
    stats,
  };
}
