'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { sdChapters, sdLessons, SD_COURSE_STATS } from '../data/systemDesign';
import type { SdProgressSnapshot } from '../services/cloudSync';

const SD_STORAGE_KEYS = {
  solved: 'dbmsquest-sd-solved',
  bookmarked: 'dbmsquest-sd-bookmarked',
  activityDates: 'dbmsquest-sd-activity-dates',
  currentLesson: 'dbmsquest-sd-current-lesson',
  studyPlan: 'dbmsquest-sd-study-plan',
  expandedChapters: 'dbmsquest-sd-expanded-chapters',
} as const;

const validSdLessonIds = new Set(sdLessons.map((l) => l.id));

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

export function useSystemDesignProgress() {
  const [solvedIds, setSolvedIds] = useState<string[]>([]);
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>([]);
  const [activityDates, setActivityDates] = useState<string[]>([]);
  const [currentLessonId, setCurrentLessonId] = useState<string>(sdLessons[0].id);
  const [hydrated, setHydrated] = useState<boolean>(false);

  useEffect(() => {
    const parsedSolved = safeParse<string[]>(
      localStorage.getItem(SD_STORAGE_KEYS.solved),
      []
    ).filter((id) => validSdLessonIds.has(id));
    const parsedBookmarked = safeParse<string[]>(
      localStorage.getItem(SD_STORAGE_KEYS.bookmarked),
      []
    ).filter((id) => validSdLessonIds.has(id));
    const parsedDates = safeParse<string[]>(
      localStorage.getItem(SD_STORAGE_KEYS.activityDates),
      []
    );
    const savedCurrent = localStorage.getItem(SD_STORAGE_KEYS.currentLesson);

    queueMicrotask(() => {
      setSolvedIds(Array.from(new Set(parsedSolved)));
      setBookmarkedIds(Array.from(new Set(parsedBookmarked)));
      setActivityDates(Array.from(new Set(parsedDates)));
      if (savedCurrent && validSdLessonIds.has(savedCurrent)) {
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
        localStorage.setItem(SD_STORAGE_KEYS.activityDates, JSON.stringify(next));
      } catch {}
      return next;
    });
  }, []);

  const selectLesson = useCallback((id: string) => {
    if (!validSdLessonIds.has(id)) return;
    setCurrentLessonId(id);
    try {
      localStorage.setItem(SD_STORAGE_KEYS.currentLesson, id);
    } catch {}
  }, []);

  const markSolved = useCallback(
    (id: string) => {
      recordActivity();
      setSolvedIds((prev) => {
        if (prev.includes(id)) return prev;
        const next = [...prev, id];
        try {
          localStorage.setItem(SD_STORAGE_KEYS.solved, JSON.stringify(next));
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
        localStorage.setItem(SD_STORAGE_KEYS.solved, JSON.stringify(next));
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
        localStorage.setItem(SD_STORAGE_KEYS.bookmarked, JSON.stringify(next));
      } catch {}
      return next;
    });
  }, []);

  const resetProgress = useCallback(() => {
    setSolvedIds([]);
    setBookmarkedIds([]);
    setActivityDates([]);
    setCurrentLessonId(sdLessons[0].id);
    for (const key of Object.values(SD_STORAGE_KEYS)) {
      try {
        localStorage.removeItem(key);
      } catch {}
    }
  }, []);

  const applySnapshot = useCallback((snap: SdProgressSnapshot) => {
    const nextSolved = Array.from(
      new Set((snap.solvedIds || []).filter((id) => validSdLessonIds.has(id)))
    );
    const nextBookmarked = Array.from(
      new Set((snap.bookmarkedIds || []).filter((id) => validSdLessonIds.has(id)))
    );
    const nextDates = Array.from(new Set(snap.activityDates || []));
    const nextCurrent =
      snap.currentLessonId && validSdLessonIds.has(snap.currentLessonId)
        ? snap.currentLessonId
        : sdLessons[0].id;

    setSolvedIds(nextSolved);
    setBookmarkedIds(nextBookmarked);
    setActivityDates(nextDates);
    setCurrentLessonId(nextCurrent);

    try {
      localStorage.setItem(SD_STORAGE_KEYS.solved, JSON.stringify(nextSolved));
      localStorage.setItem(SD_STORAGE_KEYS.bookmarked, JSON.stringify(nextBookmarked));
      localStorage.setItem(SD_STORAGE_KEYS.activityDates, JSON.stringify(nextDates));
      localStorage.setItem(SD_STORAGE_KEYS.currentLesson, nextCurrent);
    } catch {}
  }, []);

  const snapshot: SdProgressSnapshot = useMemo(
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
    let beginnerSolved = 0;
    let intermediateSolved = 0;
    let advancedSolved = 0;
    let caseStudySolved = 0;
    let nextUnsolvedId: string | null = null;

    for (const l of sdLessons) {
      if (solvedSet.has(l.id)) {
        if (l.difficulty === 'Beginner') beginnerSolved++;
        else if (l.difficulty === 'Intermediate') intermediateSolved++;
        else advancedSolved++;
        if (l.category === 'Case Study') caseStudySolved++;
      } else if (!nextUnsolvedId) {
        nextUnsolvedId = l.id;
      }
    }

    let completedChapters = 0;
    for (const ch of sdChapters) {
      if (ch.lessons.length > 0 && ch.lessons.every((l) => solvedSet.has(l.id))) {
        completedChapters++;
      }
    }

    const solvedTotal = solvedIds.length;
    const overallPercent =
      SD_COURSE_STATS.totalLessons > 0
        ? Math.round((solvedTotal / SD_COURSE_STATS.totalLessons) * 100)
        : 0;

    return {
      totalChapters: SD_COURSE_STATS.totalChapters,
      completedChapters,
      totalLessons: SD_COURSE_STATS.totalLessons,
      solvedTotal,
      overallPercent,
      beginnerTotal: SD_COURSE_STATS.beginnerCount,
      beginnerSolved,
      intermediateTotal: SD_COURSE_STATS.intermediateCount,
      intermediateSolved,
      advancedTotal: SD_COURSE_STATS.advancedCount,
      advancedSolved,
      caseStudyTotal: SD_COURSE_STATS.caseStudyCount,
      caseStudySolved,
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
