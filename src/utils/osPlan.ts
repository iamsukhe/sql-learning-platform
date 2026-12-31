import { osChapters, osLessons, OsLesson } from '../data/operatingSystems';

export type OsTrackId = 'rapid-7d' | '2-weeks' | '1-month' | '2-months';

export interface OsTrackConfig {
  id: OsTrackId;
  name: string;
  badge: string;
  durationDays: number;
  tagline: string;
  recommendedDailyHours: string;
  bestFor: string;
}

export const OS_STUDY_TRACKS: OsTrackConfig[] = [
  {
    id: 'rapid-7d',
    name: 'Rapid 7-Day Sprint',
    badge: '7 Days',
    durationDays: 7,
    tagline: 'Interview week crash course — 100% of all 32 CodeHelp OS lessons.',
    recommendedDailyHours: '1.5 – 2 hrs / day',
    bestFor: 'Upcoming placement exams or SDE interviews next week',
  },
  {
    id: '2-weeks',
    name: '2-Week Focused Plan',
    badge: '14 Days',
    durationDays: 14,
    tagline: 'Master 2–3 lectures daily with diagrams, numericals & PDF revision.',
    recommendedDailyHours: '45 – 60 mins / day',
    bestFor: 'Fast, thorough mastery alongside DSA prep',
  },
  {
    id: '1-month',
    name: '1-Month Complete Track',
    badge: '30 Days',
    durationDays: 30,
    tagline: '1–2 lectures per day with zero rush and full retention.',
    recommendedDailyHours: '25 – 35 mins / day',
    bestFor: 'College students & working engineers building strong CS fundamentals',
  },
  {
    id: '2-months',
    name: '2-Month Deep Mastery',
    badge: '60 Days',
    durationDays: 60,
    tagline: 'Relaxed pace with dedicated revision days for scheduling, deadlocks & paging.',
    recommendedDailyHours: '15 – 20 mins / day',
    bestFor: 'Light daily habit with zero burnout',
  },
];

export interface OsPlanLessonItem {
  lesson: OsLesson;
  chapterTitle: string;
  minutes: number;
}

export interface OsStudyDay {
  dayNumber: number;
  dateISO: string;
  dateLabel: string;
  isRevisionDay: boolean;
  items: OsPlanLessonItem[];
  totalMinutes: number;
  focusChapters: string[];
}

export interface GeneratedOsPlan {
  track: OsTrackConfig;
  startDateISO: string;
  endDateLabel: string;
  totalLessons: number;
  totalMinutes: number;
  avgDailyMinutes: number;
  days: OsStudyDay[];
}

const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const SHORT_WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function addDays(base: Date, offset: number): Date {
  const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + offset);
  return d;
}

function toISODate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function formatDateLabel(d: Date): string {
  return `${SHORT_WEEKDAYS[d.getDay()]}, ${SHORT_MONTHS[d.getMonth()]} ${d.getDate()}`;
}

export function todayISO(): string {
  return toISODate(new Date());
}

export function formatMinutes(mins: number): string {
  if (mins <= 0) return '0m';
  const h = Math.floor(mins / 60);
  const m = Math.round(mins % 60);
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

export function generateOsStudyPlan(
  trackId: OsTrackId,
  startDateISO: string
): GeneratedOsPlan {
  const track = OS_STUDY_TRACKS.find((t) => t.id === trackId) || OS_STUDY_TRACKS[1];
  const [y, m, d] = startDateISO.split('-').map((n) => parseInt(n, 10));
  const startDate = !y || !m || !d ? new Date() : new Date(y, m - 1, d);

  const flatItems: OsPlanLessonItem[] = [];
  for (const ch of osChapters) {
    for (const lesson of ch.lessons) {
      flatItems.push({
        lesson,
        chapterTitle: ch.title,
        minutes: lesson.estimatedMinutes,
      });
    }
  }

  const totalMinutes = flatItems.reduce((sum, item) => sum + item.minutes, 0);
  const totalDays = track.durationDays;

  const days: OsStudyDay[] = [];
  let cursor = 0;

  for (let dayIdx = 0; dayIdx < totalDays; dayIdx++) {
    const dateObj = addDays(startDate, dayIdx);
    const remainingDays = totalDays - dayIdx;
    const remainingItems = flatItems.length - cursor;

    const items: OsPlanLessonItem[] = [];

    if (remainingItems > 0) {
      if (totalDays > flatItems.length) {
        const shouldAssignLesson =
          dayIdx === 0 ||
          Math.floor(((dayIdx + 1) * flatItems.length) / totalDays) >
            Math.floor((dayIdx * flatItems.length) / totalDays);
        if (shouldAssignLesson && cursor < flatItems.length) {
          items.push(flatItems[cursor++]);
        }
      } else {
        const countToday = Math.ceil(remainingItems / remainingDays);
        for (let k = 0; k < countToday && cursor < flatItems.length; k++) {
          items.push(flatItems[cursor++]);
        }
      }
    }

    const dayMinutes = items.reduce((sum, item) => sum + item.minutes, 0);
    const focusChapters = Array.from(new Set(items.map((i) => i.chapterTitle)));

    days.push({
      dayNumber: dayIdx + 1,
      dateISO: toISODate(dateObj),
      dateLabel: formatDateLabel(dateObj),
      isRevisionDay: items.length === 0,
      items,
      totalMinutes: dayMinutes > 0 ? dayMinutes : 15,
      focusChapters,
    });
  }

  const endDate = addDays(startDate, totalDays - 1);

  return {
    track,
    startDateISO: toISODate(startDate),
    endDateLabel: formatDateLabel(endDate),
    totalLessons: osLessons.length,
    totalMinutes,
    avgDailyMinutes: Math.round(totalMinutes / totalDays),
    days,
  };
}
