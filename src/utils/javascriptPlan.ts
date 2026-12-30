import { jsLessons, jsLessonMetaMap, JsDifficulty } from '../data/javascript';
import { formatDuration, formatHoursPerDay, getTodayIso } from './studyPlan';

export type JsStudyPlanId = 'rapid' | '14-days' | '1-month' | '2-month';

export interface JsStudyPlanConfig {
  id: JsStudyPlanId;
  name: string;
  tagline: string;
  totalDays: number;
  dailyHoursLabel: string;
  recommendedFor: string;
  badge: string;
}

export const JS_STUDY_PLANS: JsStudyPlanConfig[] = [
  {
    id: 'rapid',
    name: 'Rapid Sprint',
    tagline: 'Complete all 25 episodes (Season 1 + 2) in 7 focused days',
    totalDays: 7,
    dailyHoursLabel: '~1.5 hrs/day',
    recommendedFor: 'Interview crash revision',
    badge: 'Fastest',
  },
  {
    id: '14-days',
    name: '2-Week Plan',
    tagline: '2 episodes/day with code tracing & console practice',
    totalDays: 14,
    dailyHoursLabel: '~45–55 min/day',
    recommendedFor: 'Balanced fast mastery',
    badge: 'Popular',
  },
  {
    id: '1-month',
    name: '1-Month Plan',
    tagline: '1 episode/day + weekly interview recall & practice labs',
    totalDays: 30,
    dailyHoursLabel: '~30–40 min/day',
    recommendedFor: 'Deep understanding with coding practice',
    badge: 'Balanced',
  },
  {
    id: '2-month',
    name: '2-Month Plan',
    tagline: 'Relaxed pace alternating episodes with hands-on exercises',
    totalDays: 60,
    dailyHoursLabel: '~20–30 min/day',
    recommendedFor: 'Beginners & busy schedules',
    badge: 'Relaxed',
  },
];

export interface JsScheduledItem {
  id: string;
  title: string;
  season: 'Season 1' | 'Season 2';
  difficulty: JsDifficulty;
  chapterTitle: string;
  estimatedMinutes: number;
  isReviewOrLab?: boolean;
  activityNote?: string;
}

export interface JsStudyDay {
  dayNumber: number;
  weekNumber: number;
  dateIso: string;
  dateLabel: string;
  focusTitle: string;
  lessons: JsScheduledItem[];
  estimatedMinutes: number;
}

export interface GeneratedJsStudyPlan {
  config: JsStudyPlanConfig;
  startDateIso: string;
  endDateIso: string;
  totalMinutes: number;
  avgMinutesPerDay: number;
  totalWeeks: number;
  days: JsStudyDay[];
}

const ALL_JS_ITEMS: JsScheduledItem[] = jsLessons.map((l) => {
  const meta = jsLessonMetaMap.get(l.id);
  return {
    id: l.id,
    title: l.title,
    season: l.season,
    difficulty: l.difficulty,
    chapterTitle: meta?.chapterTitle || '',
    estimatedMinutes: l.estimatedMinutes,
  };
});

const JS_CORE_MINUTES = ALL_JS_ITEMS.reduce((s, i) => s + i.estimatedMinutes, 0);

function addDaysIso(startIso: string, offsetDays: number): { iso: string; label: string } {
  const [y, m, d] = startIso.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, (d || 1) + offsetDays);
  const iso = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
  const label = dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  return { iso, label };
}

export function generateJsStudyPlan(
  planId: JsStudyPlanId,
  startDateIso: string
): GeneratedJsStudyPlan {
  const config = JS_STUDY_PLANS.find((p) => p.id === planId) || JS_STUDY_PLANS[1];
  const totalDays = config.totalDays;
  const totalLessons = ALL_JS_ITEMS.length;
  const days: JsStudyDay[] = [];

  if (totalDays <= totalLessons) {
    let cursor = 0;
    let remainingMins = JS_CORE_MINUTES;
    for (let d = 0; d < totalDays; d++) {
      const remDays = totalDays - d;
      const remLessons = totalLessons - cursor;
      const target = remainingMins / remDays;
      const items: JsScheduledItem[] = [];
      let mins = 0;

      if (d === totalDays - 1) {
        while (cursor < totalLessons) {
          const it = ALL_JS_ITEMS[cursor++];
          items.push(it);
          mins += it.estimatedMinutes;
        }
      } else {
        const maxTake = Math.max(1, remLessons - (remDays - 1));
        while (items.length < maxTake && cursor < totalLessons) {
          const nxt = ALL_JS_ITEMS[cursor];
          if (items.length > 0 && mins + nxt.estimatedMinutes - target > target - mins) break;
          items.push(nxt);
          mins += nxt.estimatedMinutes;
          cursor++;
        }
      }

      remainingMins = Math.max(0, remainingMins - mins);
      const { iso, label } = addDaysIso(startDateIso, d);
      days.push({
        dayNumber: d + 1,
        weekNumber: Math.floor(d / 7) + 1,
        dateIso: iso,
        dateLabel: label,
        focusTitle:
          items.length === 1
            ? items[0].title
            : `${items[0].title} + ${items.length - 1} more`,
        lessons: items,
        estimatedMinutes: mins,
      });
    }
  } else {
    const lessonDayMap = new Map<number, JsScheduledItem>();
    for (let i = 0; i < totalLessons; i++) {
      const dayIdx = Math.floor((i * (totalDays - 1)) / totalLessons);
      lessonDayMap.set(dayIdx, ALL_JS_ITEMS[i]);
    }
    let lastItem = ALL_JS_ITEMS[0];
    for (let d = 0; d < totalDays; d++) {
      const { iso, label } = addDaysIso(startDateIso, d);
      const assigned = lessonDayMap.get(d);
      if (assigned) {
        lastItem = assigned;
        days.push({
          dayNumber: d + 1,
          weekNumber: Math.floor(d / 7) + 1,
          dateIso: iso,
          dateLabel: label,
          focusTitle: assigned.title,
          lessons: [assigned],
          estimatedMinutes: assigned.estimatedMinutes + 10,
        });
      } else {
        const note =
          d === totalDays - 1
            ? 'Final revision: trace closures, Event Loop, Promises & async/await interview questions'
            : 'Code practice & active recall: run examples in browser DevTools & review diagrams';
        days.push({
          dayNumber: d + 1,
          weekNumber: Math.floor(d / 7) + 1,
          dateIso: iso,
          dateLabel: label,
          focusTitle:
            d === totalDays - 1
              ? 'Final Interview Mock & Full Revision'
              : `Practice & Recall — ${lastItem.title}`,
          lessons: [{ ...lastItem, isReviewOrLab: true, activityNote: note }],
          estimatedMinutes: 25,
        });
      }
    }
  }

  const totalMinutes = days.reduce((s, d) => s + d.estimatedMinutes, 0);
  return {
    config,
    startDateIso,
    endDateIso: days[days.length - 1]?.dateIso || startDateIso,
    totalMinutes,
    avgMinutesPerDay: Math.round(totalMinutes / totalDays),
    totalWeeks: Math.ceil(totalDays / 7),
    days,
  };
}

export { formatDuration, formatHoursPerDay, getTodayIso };
