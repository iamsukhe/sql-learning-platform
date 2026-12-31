export interface TableColumn {
  name: string;
  type: string;
  key?: 'PK' | 'FK';
  references?: string; // e.g. "Employee.id"
}

export interface TableSchema {
  name: string;
  columns: TableColumn[];
}

export interface TheoryQuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface Problem {
  id: string;
  title: string;
  type: 'coding' | 'theory';
  difficulty: 'Easy' | 'Medium' | 'Hard';
  description: string;

  // Progressive hints for coding questions
  hints?: string[];

  // For theory / study lessons
  takeaways?: string[];
  selfCheck?: string[];
  quiz?: TheoryQuizQuestion[];

  // For coding questions
  schema?: TableSchema[];
  seedSql?: string;
  expectedQuery?: string;
  defaultCode?: string;
  ordered?: boolean;
  testCases?: {
    name: string;
    seedSql: string;
  }[];

  // Solution explanation
  explanation?: string;

  // Deprecated/Optional (MCQ support)
  question?: string;
  options?: string[];
  correctOptionIndex?: number;
}

export interface Chapter {
  id: string;
  title: string;
  lessons: Problem[];
}

import basicsChapters from './problems/basics.json';
import codechefChapters from './problems/codechef.json';
import hackerrankChapters from './problems/hackerrank.json';
import leetcodeChapters from './problems/leetcode.json';

export const chapters: Chapter[] = [
  ...(basicsChapters as Chapter[]),
  ...(codechefChapters as Chapter[]),
  ...(hackerrankChapters as Chapter[]),
  ...(leetcodeChapters as Chapter[]),
];

export const problems: Problem[] = chapters.flatMap((ch) => ch.lessons);

// Precomputed O(1) lookup maps for optimized rendering & navigation
export interface ProblemMeta {
  problem: Problem;
  globalIndex: number;
  chapterId: string;
  chapterTitle: string;
  chapterIndex: number; // 1-based
  lessonIndexInChapter: number; // 1-based
  chapterLessonCount: number;
}

export const problemMetaMap: ReadonlyMap<string, ProblemMeta> = (() => {
  const map = new Map<string, ProblemMeta>();
  let globalIndex = 0;
  chapters.forEach((ch, chIdx) => {
    ch.lessons.forEach((lesson, lessonIdx) => {
      map.set(lesson.id, {
        problem: lesson,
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

export const COURSE_STATS = {
  totalChapters: chapters.length,
  totalLessons: problems.length,
  codingCount: problems.filter((p) => p.type === 'coding').length,
  theoryCount: problems.filter((p) => p.type === 'theory').length,
  easyCount: problems.filter((p) => p.difficulty === 'Easy').length,
  mediumCount: problems.filter((p) => p.difficulty === 'Medium').length,
  hardCount: problems.filter((p) => p.difficulty === 'Hard').length,
} as const;
