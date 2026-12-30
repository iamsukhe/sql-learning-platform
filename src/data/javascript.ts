import rawChapters from './javascript.json';

export type JsDifficulty = 'Beginner' | 'Intermediate' | 'Advanced';

export interface JsLesson {
  id: string;
  title: string;
  season: 'Season 1' | 'Season 2';
  difficulty: JsDifficulty;
  estimatedMinutes: number;
  imageCount: number;
  youtubeUrl?: string | null;
  description: string;
  takeaways: string[];
  selfCheck: string[];
}

export interface JsChapter {
  id: string;
  title: string;
  season: 'Season 1' | 'Season 2';
  lessons: JsLesson[];
}

export const jsChapters: JsChapter[] = rawChapters as JsChapter[];
export const jsLessons: JsLesson[] = jsChapters.flatMap((ch) => ch.lessons);

export interface JsLessonMeta {
  lesson: JsLesson;
  globalIndex: number;
  chapterId: string;
  chapterTitle: string;
  chapterIndex: number;
  lessonIndexInChapter: number;
  chapterLessonCount: number;
}

export const jsLessonMetaMap: ReadonlyMap<string, JsLessonMeta> = (() => {
  const map = new Map<string, JsLessonMeta>();
  let globalIndex = 0;
  jsChapters.forEach((ch, chIdx) => {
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

export const JS_COURSE_STATS = {
  totalChapters: jsChapters.length,
  totalLessons: jsLessons.length,
  season1Count: jsLessons.filter((l) => l.season === 'Season 1').length,
  season2Count: jsLessons.filter((l) => l.season === 'Season 2').length,
  beginnerCount: jsLessons.filter((l) => l.difficulty === 'Beginner').length,
  intermediateCount: jsLessons.filter((l) => l.difficulty === 'Intermediate').length,
  advancedCount: jsLessons.filter((l) => l.difficulty === 'Advanced').length,
  totalImages: jsLessons.reduce((sum, l) => sum + l.imageCount, 0),
  totalMinutes: jsLessons.reduce((sum, l) => sum + l.estimatedMinutes, 0),
} as const;
