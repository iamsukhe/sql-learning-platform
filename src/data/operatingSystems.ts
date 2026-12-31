import type { OsDiagramType } from '../components/OsDiagram';
import { osChaptersPart1 } from './operatingSystemsPart1';
import { osChaptersPart2 } from './operatingSystemsPart2';

export type OsDifficulty = 'Beginner' | 'Intermediate' | 'Advanced';

export interface OsLesson {
  id: string;
  title: string;
  lectureLabel: string;
  difficulty: OsDifficulty;
  estimatedMinutes: number;
  diagram?: OsDiagramType;
  description: string;
  takeaways: string[];
  selfCheck: string[];
}

export interface OsChapter {
  id: string;
  title: string;
  lessons: OsLesson[];
}

export const osChapters: OsChapter[] = [...osChaptersPart1, ...osChaptersPart2];
export const osLessons: OsLesson[] = osChapters.flatMap((ch) => ch.lessons);

export interface OsLessonMeta {
  lesson: OsLesson;
  globalIndex: number;
  chapterId: string;
  chapterTitle: string;
  chapterIndex: number;
  lessonIndexInChapter: number;
  chapterLessonCount: number;
}

export const osLessonMetaMap: ReadonlyMap<string, OsLessonMeta> = (() => {
  const map = new Map<string, OsLessonMeta>();
  let globalIndex = 0;
  osChapters.forEach((ch, chIdx) => {
    ch.lessons.forEach((lesson, lessonIdx) => {
      map.set(lesson.id, {
        lesson,
        globalIndex,
        chapterId: ch.id,
        chapterTitle: ch.title,
        chapterIndex: chIdx + 1,
        lessonIndexInChapter: lessonIdx + 1,
        chapterLessonCount: ch.lessons.length,
      });
      globalIndex++;
    });
  });
  return map;
})();

export const OS_COURSE_STATS = {
  totalChapters: osChapters.length,
  totalLessons: osLessons.length,
  beginnerCount: osLessons.filter((l) => l.difficulty === 'Beginner').length,
  intermediateCount: osLessons.filter((l) => l.difficulty === 'Intermediate').length,
  advancedCount: osLessons.filter((l) => l.difficulty === 'Advanced').length,
  diagramCount: osLessons.filter((l) => Boolean(l.diagram)).length,
  totalMinutes: osLessons.reduce((sum, l) => sum + l.estimatedMinutes, 0),
} as const;
