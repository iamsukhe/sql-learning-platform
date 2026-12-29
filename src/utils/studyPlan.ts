import { chapters, problems, problemMetaMap, Problem } from '../data/problems';

export type StudyPlanId = 'rapid' | '1-month' | '2-month' | '3-month';

export interface StudyPlanConfig {
  id: StudyPlanId;
  name: string;
  shortLabel: string;
  tagline: string;
  totalDays: number;
  recommendedFor: string;
  badge: string;
}

export const STUDY_PLANS: StudyPlanConfig[] = [
  {
    id: 'rapid',
    name: 'Rapid Learning',
    shortLabel: 'Rapid (14 Days)',
    tagline: 'Intensive 2-week sprint for upcoming exams or interviews',
    totalDays: 14,
    recommendedFor: 'Interview prep & fast revision',
    badge: 'Fastest',
  },
  {
    id: '1-month',
    name: '1-Month Plan',
    shortLabel: '1 Month (30 Days)',
    tagline: 'Focused daily track to master SQL & DBMS in 30 days',
    totalDays: 30,
    recommendedFor: 'Consistent daily learners',
    badge: 'Popular',
  },
  {
    id: '2-month',
    name: '2-Month Plan',
    shortLabel: '2 Months (60 Days)',
    tagline: 'Balanced pace alongside college or full-time work',
    totalDays: 60,
    recommendedFor: 'Students & working devs',
    badge: 'Balanced',
  },
  {
    id: '3-month',
    name: '3-Month Plan',
    shortLabel: '3 Months (90 Days)',
    tagline: 'Relaxed deep-mastery plan with light daily sessions',
    totalDays: 90,
    recommendedFor: 'Beginners & thorough study',
    badge: 'Relaxed',
  },
];

export interface ScheduledLesson {
  id: string;
  title: string;
  type: 'coding' | 'theory';
  difficulty: 'Easy' | 'Medium' | 'Hard';
  chapterId: string;
  chapterTitle: string;
  chapterIndex: number;
  estimatedMinutes: number;
}

export interface StudyDay {
  dayNumber: number; // 1-based
  weekNumber: number; // 1-based
  dateIso: string; // YYYY-MM-DD
  dateLabel: string; // e.g. "Dec 28"
  focusTitle: string; // Primary chapter(s) covered
  chaptersCovered: string[];
  lessons: ScheduledLesson[];
  estimatedMinutes: number;
  codingCount: number;
  theoryCount: number;
}

export interface GeneratedStudyPlan {
  config: StudyPlanConfig;
  startDateIso: string;
  endDateIso: string;
  totalMinutes: number;
  avgMinutesPerDay: number;
  avgLessonsPerDay: number;
  totalWeeks: number;
  days: StudyDay[];
}

/**
 * Estimate realistic study time in minutes for a single lesson
 */
export function estimateLessonMinutes(problem: Problem): number {
  if (problem.type === 'theory') {
    const readMins = Math.max(3, Math.round(problem.description.length / 550) + 2);
    return Math.min(12, readMins);
  }
  if (problem.difficulty === 'Easy') return 8;
  if (problem.difficulty === 'Medium') return 14;
  return 20;
}

export function formatDuration(minutes: number): string {
  const rounded = Math.max(1, Math.round(minutes));
  const hrs = Math.floor(rounded / 60);
  const mins = rounded % 60;
  if (hrs === 0) return `${mins}m`;
  if (mins === 0) return `${hrs}h`;
  return `${hrs}h ${mins}m`;
}

export function formatHoursPerDay(minutes: number): string {
  const hrs = minutes / 60;
  if (hrs < 1) return `${Math.round(minutes)} min/day`;
  return `${hrs.toFixed(1).replace(/\.0$/, '')} hrs/day`;
}

export function getTodayIso(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function addDaysIso(startIso: string, offsetDays: number): { iso: string; label: string } {
  const [y, m, d] = startIso.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, (d || 1) + offsetDays);
  const iso = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
  const label = dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  return { iso, label };
}

// Precompute scheduled lesson list once (preserving exact Chapter 1 -> Chapter 42 order)
const ALL_SCHEDULED_LESSONS: ScheduledLesson[] = problems.map((p) => {
  const meta = problemMetaMap.get(p.id);
  return {
    id: p.id,
    title: p.title,
    type: p.type,
    difficulty: p.difficulty,
    chapterId: meta?.chapterId || '',
    chapterTitle: meta?.chapterTitle || '',
    chapterIndex: meta?.chapterIndex || 1,
    estimatedMinutes: estimateLessonMinutes(p),
  };
});

export const TOTAL_COURSE_MINUTES = ALL_SCHEDULED_LESSONS.reduce(
  (sum, l) => sum + l.estimatedMinutes,
  0
);

/**
 * Partition all 324 lessons across `totalDays` in exact sequential order,
 * balanced by estimated study minutes so every day has a realistic, steady workload.
 */
export function generateStudyPlan(
  planId: StudyPlanId,
  startDateIso: string
): GeneratedStudyPlan {
  const config = STUDY_PLANS.find((p) => p.id === planId) || STUDY_PLANS[1];
  const totalDays = config.totalDays;
  const totalLessons = ALL_SCHEDULED_LESSONS.length;

  const days: StudyDay[] = [];
  let cursor = 0;
  let remainingMinutes = TOTAL_COURSE_MINUTES;

  for (let d = 0; d < totalDays; d++) {
    const remainingDays = totalDays - d;
    const remainingLessons = totalLessons - cursor;

    // Guarantee at least 1 lesson per remaining day (when possible) and finish cleanly on final day
    const targetMinutes = remainingMinutes / remainingDays;
    const dayLessons: ScheduledLesson[] = [];
    let dayMins = 0;

    if (d === totalDays - 1) {
      while (cursor < totalLessons) {
        const item = ALL_SCHEDULED_LESSONS[cursor++];
        dayLessons.push(item);
        dayMins += item.estimatedMinutes;
      }
    } else {
      const maxTake = Math.max(1, remainingLessons - (remainingDays - 1));
      while (dayLessons.length < maxTake && cursor < totalLessons) {
        const nextItem = ALL_SCHEDULED_LESSONS[cursor];
        // Stop adding if adding this item overshoots target more than stopping here (once we have >= 1 item)
        if (
          dayLessons.length > 0 &&
          dayMins + nextItem.estimatedMinutes - targetMinutes >
            targetMinutes - dayMins
        ) {
          break;
        }
        dayLessons.push(nextItem);
        dayMins += nextItem.estimatedMinutes;
        cursor++;
      }
    }

    remainingMinutes = Math.max(0, remainingMinutes - dayMins);

    const uniqueChapters: string[] = [];
    let codingCount = 0;
    let theoryCount = 0;
    for (const l of dayLessons) {
      if (l.type === 'coding') codingCount++;
      else theoryCount++;
      if (!uniqueChapters.includes(l.chapterTitle)) {
        uniqueChapters.push(l.chapterTitle);
      }
    }

    const shortTitles = uniqueChapters.map((t) =>
      t.replace(/^Chapter\s+\d+:\s*/, '')
    );
    const focusTitle =
      shortTitles.length === 1
        ? shortTitles[0]
        : `${shortTitles[0]} + ${shortTitles.length - 1} more`;

    const { iso, label } = addDaysIso(startDateIso, d);

    days.push({
      dayNumber: d + 1,
      weekNumber: Math.floor(d / 7) + 1,
      dateIso: iso,
      dateLabel: label,
      focusTitle,
      chaptersCovered: uniqueChapters,
      lessons: dayLessons,
      estimatedMinutes: dayMins,
      codingCount,
      theoryCount,
    });
  }

  const endDateIso = days.length > 0 ? days[days.length - 1].dateIso : startDateIso;
  const totalWeeks = Math.ceil(totalDays / 7);

  return {
    config,
    startDateIso,
    endDateIso,
    totalMinutes: TOTAL_COURSE_MINUTES,
    avgMinutesPerDay: Math.round(TOTAL_COURSE_MINUTES / totalDays),
    avgLessonsPerDay: Math.round((totalLessons / totalDays) * 10) / 10,
    totalWeeks,
    days,
  };
}

export const COURSE_PHASE_GUIDE = [
  {
    phase: 'Phase 1',
    title: 'DBMS & Core SQL Foundations',
    chapters: 'Chapters 1–7',
    count: chapters.slice(0, 7).reduce((s, c) => s + c.lessons.length, 0),
    topics: 'Architecture, ER Model, Keys, SELECT, WHERE, Sorting, DDL/DML',
  },
  {
    phase: 'Phase 2',
    title: 'Aggregations, Dates, Joins & Subqueries',
    chapters: 'Chapters 8–12',
    count: chapters.slice(7, 12).reduce((s, c) => s + c.lessons.length, 0),
    topics: 'COUNT/SUM/AVG, GROUP BY, HAVING, Date Functions, Joins, Subqueries',
  },
  {
    phase: 'Phase 3',
    title: 'Transactions, Indexing & Advanced DBMS',
    chapters: 'Chapters 13–20',
    count: chapters.slice(12, 20).reduce((s, c) => s + c.lessons.length, 0),
    topics: 'ACID, Normalization, Indexing, NoSQL, Distributed DB, Window Functions',
  },
  {
    phase: 'Phase 4',
    title: 'Hands-On Projects & Interview Practice Sets',
    chapters: 'Chapters 21–42',
    count: chapters.slice(20).reduce((s, c) => s + c.lessons.length, 0),
    topics: '5 End-to-End Projects, Conceptual Reviews, Sets A, B & C (118 SQL Challenges)',
  },
];
