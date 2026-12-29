import { sdChapters, sdLessons, sdLessonMetaMap, SdDifficulty } from '../data/systemDesign';
import { formatDuration, formatHoursPerDay, getTodayIso } from './studyPlan';

export type SdStudyPlanId = 'rapid' | '1-month' | '2-month' | '3-month';

export interface SdStudyPlanConfig {
  id: SdStudyPlanId;
  name: string;
  tagline: string;
  totalDays: number;
  dailyHoursLabel: string;
  recommendedFor: string;
  badge: string;
  practiceMultiplier: number; // extra hands-on / whiteboard practice time factor
}

export const SD_STUDY_PLANS: SdStudyPlanConfig[] = [
  {
    id: 'rapid',
    name: 'Rapid Learning',
    tagline: 'Intensive 2-week crash course covering all 14 chapters & 16 projects',
    totalDays: 14,
    dailyHoursLabel: '~3–3.5 hrs/day',
    recommendedFor: 'Upcoming interviews & fast revision',
    badge: 'Fastest',
    practiceMultiplier: 1.0,
  },
  {
    id: '1-month',
    name: '1-Month Plan',
    tagline: 'Focused 30-day sprint across every topic, Big Tech architecture & case study',
    totalDays: 30,
    dailyHoursLabel: '~1.5–2 hrs/day',
    recommendedFor: 'Solid foundation in 30 days',
    badge: 'Popular',
    practiceMultiplier: 1.2,
  },
  {
    id: '2-month',
    name: '2-Month Plan',
    tagline: 'Balanced 60-day schedule (~1 topic/day) pairing theory with whiteboard practice',
    totalDays: 60,
    dailyHoursLabel: '~1.2 hrs/day',
    recommendedFor: 'Working engineers & college schedule',
    badge: 'Balanced',
    practiceMultiplier: 1.5,
  },
  {
    id: '3-month',
    name: '3-Month Plan',
    tagline: 'Complete 12-week mastery (2h weekdays / 4h weekends) with full labs & mocks',
    totalDays: 90,
    dailyHoursLabel: '~1.5–2 hrs/day',
    recommendedFor: 'Full interview mastery & architecture depth',
    badge: 'Complete',
    practiceMultiplier: 2.0,
  },
];

export interface SdScheduledItem {
  id: string;
  title: string;
  difficulty: SdDifficulty;
  category: 'Concept' | 'Architecture' | 'Case Study' | 'Interview';
  chapterId: string;
  chapterTitle: string;
  chapterIndex: number;
  estimatedMinutes: number;
  isReviewOrLab?: boolean;
  activityNote?: string;
}

export interface SdStudyDay {
  dayNumber: number;
  weekNumber: number;
  dateIso: string;
  dateLabel: string;
  focusTitle: string;
  studyActivity: string;
  chaptersCovered: string[];
  lessons: SdScheduledItem[];
  estimatedMinutes: number;
}

export interface GeneratedSdStudyPlan {
  config: SdStudyPlanConfig;
  startDateIso: string;
  endDateIso: string;
  totalMinutes: number;
  avgMinutesPerDay: number;
  totalWeeks: number;
  totalCoreLessons: number;
  days: SdStudyDay[];
}

export const SD_CORE_MINUTES = sdLessons.reduce((sum, l) => sum + l.estimatedMinutes, 0);

function addDaysIso(startIso: string, offsetDays: number): { iso: string; label: string } {
  const [y, m, d] = startIso.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, (d || 1) + offsetDays);
  const iso = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
  const label = dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  return { iso, label };
}

const ALL_SD_ITEMS: SdScheduledItem[] = sdLessons.map((l) => {
  const meta = sdLessonMetaMap.get(l.id);
  return {
    id: l.id,
    title: l.title,
    difficulty: l.difficulty,
    category: l.category,
    chapterId: meta?.chapterId || '',
    chapterTitle: meta?.chapterTitle || '',
    chapterIndex: meta?.chapterIndex || 1,
    estimatedMinutes: l.estimatedMinutes,
  };
});

/**
 * Generates a complete day-by-day System Design study plan that includes 100% of all 13 chapters
 * and all 42 lessons with zero skipped topics.
 * - For 14-day & 30-day plans: partitions all 42 lessons evenly by study minutes.
 * - For 60-day & 90-day plans: maps all 42 core lessons evenly across the timeline and enriches
 *   intermediate days with Hands-On Practice, Architecture Whiteboard & Active Recall labs tied
 *   directly to the current chapter's lessons so every day has a concrete actionable study block.
 */
export function generateSdStudyPlan(
  planId: SdStudyPlanId,
  startDateIso: string
): GeneratedSdStudyPlan {
  const config = SD_STUDY_PLANS.find((p) => p.id === planId) || SD_STUDY_PLANS[1];
  const totalDays = config.totalDays;
  const totalLessons = ALL_SD_ITEMS.length;
  const days: SdStudyDay[] = [];

  if (totalDays <= totalLessons) {
    // 14-day (Rapid) and 30-day (1-Month): distribute all 42 lessons sequentially balanced by minutes
    let cursor = 0;
    let remainingMinutes = SD_CORE_MINUTES;

    for (let d = 0; d < totalDays; d++) {
      const remainingDays = totalDays - d;
      const remainingLessons = totalLessons - cursor;
      const targetMinutes = remainingMinutes / remainingDays;
      const dayItems: SdScheduledItem[] = [];
      let dayMins = 0;

      if (d === totalDays - 1) {
        while (cursor < totalLessons) {
          const item = ALL_SD_ITEMS[cursor++];
          dayItems.push(item);
          dayMins += item.estimatedMinutes;
        }
      } else {
        const maxTake = Math.max(1, remainingLessons - (remainingDays - 1));
        while (dayItems.length < maxTake && cursor < totalLessons) {
          const nextItem = ALL_SD_ITEMS[cursor];
          if (
            dayItems.length > 0 &&
            dayMins + nextItem.estimatedMinutes - targetMinutes > targetMinutes - dayMins
          ) {
            break;
          }
          dayItems.push(nextItem);
          dayMins += nextItem.estimatedMinutes;
          cursor++;
        }
      }

      remainingMinutes = Math.max(0, remainingMinutes - dayMins);
      const uniqueChapters = Array.from(new Set(dayItems.map((i) => i.chapterTitle)));
      const shortTitles = uniqueChapters.map((t) => t.replace(/^Chapter\s+\d+:\s*/, ''));
      const focusTitle =
        shortTitles.length === 1
          ? shortTitles[0]
          : `${shortTitles[0]} + ${shortTitles.length - 1} more`;

      const scaledMinutes = Math.round(dayMins * config.practiceMultiplier);
      const { iso, label } = addDaysIso(startDateIso, d);

      days.push({
        dayNumber: d + 1,
        weekNumber: Math.floor(d / 7) + 1,
        dateIso: iso,
        dateLabel: label,
        focusTitle,
        studyActivity:
          planId === 'rapid'
            ? 'Read theory, study diagrams & answer self-check prompts'
            : 'Concept deep-dive + draw architecture diagram from memory',
        chaptersCovered: uniqueChapters,
        lessons: dayItems,
        estimatedMinutes: scaledMinutes,
      });
    }
  } else {
    // 60-day (2-Month) & 90-day (3-Month): assign every one of the 42 lessons to its own focused day,
    // and interleave Hands-On Lab / Whiteboard Design / Revision days referencing the recent chapter lessons.
    const lessonDayMap = new Map<number, SdScheduledItem>();
    for (let i = 0; i < totalLessons; i++) {
      // Spread indices 0..41 cleanly across 0..(totalDays - 2) leaving final day for Mock Interview/Review
      const dayIdx = Math.floor((i * (totalDays - 1)) / totalLessons);
      lessonDayMap.set(dayIdx, ALL_SD_ITEMS[i]);
    }

    let lastLesson: SdScheduledItem = ALL_SD_ITEMS[0];
    let lastChapterLessons: SdScheduledItem[] = [];

    for (let d = 0; d < totalDays; d++) {
      const { iso, label } = addDaysIso(startDateIso, d);
      const assigned = lessonDayMap.get(d);

      if (assigned) {
        if (lastLesson.chapterId !== assigned.chapterId) {
          lastChapterLessons = [];
        }
        lastLesson = assigned;
        lastChapterLessons = [...lastChapterLessons, assigned];

        const shortChapter = assigned.chapterTitle.replace(/^Chapter\s+\d+:\s*/, '');
        const extraPracticeMins = planId === '3-month' ? 45 : 25;

        days.push({
          dayNumber: d + 1,
          weekNumber: Math.floor(d / 7) + 1,
          dateIso: iso,
          dateLabel: label,
          focusTitle: `${shortChapter}: ${assigned.title}`,
          studyActivity:
            assigned.category === 'Case Study'
              ? 'Full 45-min whiteboard design + requirements, schema, HLD & trade-offs'
              : '40m theory + 30m architecture diagram + self-check questions',
          chaptersCovered: [assigned.chapterTitle],
          lessons: [assigned],
          estimatedMinutes: assigned.estimatedMinutes + extraPracticeMins,
        });
      } else {
        // Dedicated Hands-On Implementation / Whiteboard / Weekly Revision day linked to recent lesson(s)
        const isWeekend = (d + 1) % 7 === 0 || (d + 1) % 7 === 6;
        const shortChapter = lastLesson.chapterTitle.replace(/^Chapter\s+\d+:\s*/, '');
        const labTitle =
          d === totalDays - 1
            ? 'Final Full Mock Interview & End-to-End Architecture Review'
            : isWeekend
            ? `Weekend Whiteboard Lab & Revision — ${shortChapter}`
            : `Hands-On Practice & Recall — ${shortChapter}`;

        const labNote =
          d === totalDays - 1
            ? 'Run a timed 60-min mock design picking 2 projects from Chapter 12'
            : isWeekend
            ? 'Redraw diagrams from scratch, review trade-offs & build a mini-prototype'
            : 'Re-read takeaways, practice self-check questions & implement a small demo';

        const reviewLesson: SdScheduledItem = {
          ...lastLesson,
          isReviewOrLab: true,
          activityNote: labNote,
        };

        days.push({
          dayNumber: d + 1,
          weekNumber: Math.floor(d / 7) + 1,
          dateIso: iso,
          dateLabel: label,
          focusTitle: labTitle,
          studyActivity: labNote,
          chaptersCovered: [lastLesson.chapterTitle],
          lessons: lastChapterLessons.length > 0 ? [reviewLesson] : [reviewLesson],
          estimatedMinutes: isWeekend
            ? planId === '3-month'
              ? 180
              : 105
            : planId === '3-month'
            ? 90
            : 60,
        });
      }
    }
  }

  const totalMinutes = days.reduce((sum, d) => sum + d.estimatedMinutes, 0);
  const endDateIso = days.length > 0 ? days[days.length - 1].dateIso : startDateIso;

  return {
    config,
    startDateIso,
    endDateIso,
    totalMinutes,
    avgMinutesPerDay: Math.round(totalMinutes / totalDays),
    totalWeeks: Math.ceil(totalDays / 7),
    totalCoreLessons: totalLessons,
    days,
  };
}

export const SD_PHASE_ROADMAP = [
  {
    phase: 'Month 1 / Phase 1',
    title: 'Fundamentals & Storage',
    chapters: 'Chapters 1–3',
    count: sdChapters.slice(0, 3).reduce((s, c) => s + c.lessons.length, 0),
    topics: 'Networking, DNS, HTTP/TCP, REST/GraphQL/gRPC, SQL vs NoSQL, Indexing & Replication',
  },
  {
    phase: 'Month 2 / Phase 2',
    title: 'Scalability & Async Systems',
    chapters: 'Chapters 4–8',
    count: sdChapters.slice(3, 8).reduce((s, c) => s + c.lessons.length, 0),
    topics: 'Scaling, Capacity Math, Load Balancing, Redis/CDN Caching, Sharding, Kafka/RabbitMQ',
  },
  {
    phase: 'Month 3 / Phase 3',
    title: 'Distributed & Cloud Architecture',
    chapters: 'Chapters 9–11',
    count: sdChapters.slice(8, 11).reduce((s, c) => s + c.lessons.length, 0),
    topics: 'CAP, Consistency, Circuit Breakers, Sagas, Microservices, Docker/K8s/Azure, HLD vs LLD',
  },
  {
    phase: 'Month 4 / Phase 4',
    title: 'Real-World Projects, Big Tech & Interviews',
    chapters: 'Chapters 12–14',
    count: sdChapters.slice(11).reduce((s, c) => s + c.lessons.length, 0),
    topics: '16 System Designs (URL Shortener → Google Docs, S3, Uber, ChatGPT), Netflix/Discord/Kafka Deep Dives & Interview Prep',
  },
];

export { formatDuration, formatHoursPerDay, getTodayIso };
