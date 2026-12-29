'use client';

import React, { useState } from 'react';
import {
  HelpCircle,
  CheckCircle2,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Lightbulb,
  Table2,
  Eye,
  Copy,
  Check,
  AlertCircle,
  FileText,
  ArrowUpDown,
} from 'lucide-react';
import { Problem, ProblemMeta, COURSE_STATS } from '../data/problems';
import { QueryResult } from '../utils/dbEngine';
import MarkdownRenderer, { parseInlineCode } from './MarkdownRenderer';

interface ProblemDescriptionProps {
  problem: Problem;
  meta?: ProblemMeta;
  isSolved: boolean;
  isBookmarked: boolean;
  expectedPreview: QueryResult | null;
  loadingPreview: boolean;
  hasPrev: boolean;
  hasNext: boolean;
  onPrev: () => void;
  onNext: () => void;
  onUncomplete: (id: string) => void;
  onToggleBookmark: (id: string) => void;
  onUseSolution: (sql: string) => void;
}

const DIFFICULTY_BADGE: Record<'Easy' | 'Medium' | 'Hard', string> = {
  Easy: 'bg-emerald-950/40 text-emerald-400 border-emerald-500/30',
  Medium: 'bg-amber-950/40 text-amber-400 border-amber-500/30',
  Hard: 'bg-rose-950/40 text-rose-400 border-rose-500/30',
};

function PreviewTable({ columns, rows }: { columns: string[]; rows: (string | number | boolean | Uint8Array | null)[][] }) {
  return (
    <div className="overflow-x-auto border border-slate-800 rounded max-w-full">
      <table className="w-full border-collapse font-mono text-xs text-left">
        <thead>
          <tr className="bg-slate-950/80 border-b border-slate-800">
            {columns.map((col, idx) => (
              <th key={idx} className="text-cyan-400 px-3 py-2 font-semibold whitespace-nowrap">
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="text-center text-slate-500 italic p-3">
                0 rows returned
              </td>
            </tr>
          ) : (
            rows.slice(0, 15).map((row, rIdx) => (
              <tr key={rIdx} className="border-b border-slate-900/60 last:border-b-0 hover:bg-slate-800/10">
                {row.map((val, cIdx) => (
                  <td key={cIdx} className="px-3 py-2 text-slate-200 whitespace-nowrap">
                    {val === null ? (
                      <span className="text-red-400 font-semibold text-[10px] bg-red-950/30 px-1 py-0.5 rounded border border-red-500/10">
                        NULL
                      </span>
                    ) : (
                      String(val)
                    )}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
      {rows.length > 15 && (
        <div className="px-3 py-1.5 text-[10px] text-slate-500 bg-slate-950/50 border-t border-slate-800">
          Showing first 15 of {rows.length} rows
        </div>
      )}
    </div>
  );
}

const ProblemDescription = React.memo(function ProblemDescription({
  problem,
  meta,
  isSolved,
  isBookmarked,
  expectedPreview,
  loadingPreview,
  hasPrev,
  hasNext,
  onPrev,
  onNext,
  onUncomplete,
  onToggleBookmark,
  onUseSolution,
}: ProblemDescriptionProps) {
  const [activeSubTab, setActiveSubTab] = useState<'description' | 'example' | 'hints' | 'solution'>('description');
  const [revealedHints, setRevealedHints] = useState<number>(0);
  const [solutionRevealed, setSolutionRevealed] = useState<boolean>(false);
  const [copiedSolution, setCopiedSolution] = useState<boolean>(false);

  const hints = problem.hints || [];

  const handleCopySolution = () => {
    if (!problem.expectedQuery) return;
    navigator.clipboard?.writeText(problem.expectedQuery);
    setCopiedSolution(true);
    setTimeout(() => setCopiedSolution(false), 1800);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-lg shadow-lg overflow-hidden flex flex-col h-auto max-h-[460px] lg:max-h-none lg:h-full shrink-0 lg:shrink">
      {/* Header with Breadcrumb, Title, Badges, Prev/Next */}
      <div className="px-4 py-2.5 bg-slate-950/50 border-b border-slate-800 flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <HelpCircle size={15} className="text-cyan-400 shrink-0" />
            <span className="font-semibold text-slate-200 text-sm truncate" title={problem.title}>
              {problem.title}
            </span>
            <span
              className={`text-[10px] font-bold px-2 py-0.5 rounded border shrink-0 ${DIFFICULTY_BADGE[problem.difficulty]}`}
            >
              {problem.difficulty}
            </span>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {isSolved && (
              <button
                onClick={() => onUncomplete(problem.id)}
                className="px-2 py-1 bg-emerald-950/40 border border-emerald-500/30 hover:border-red-500/40 hover:bg-red-950/20 text-emerald-400 hover:text-red-400 rounded text-[10px] font-semibold flex items-center gap-1 transition-all cursor-pointer group"
                title="Mark as Incomplete"
              >
                <CheckCircle2 size={11} className="group-hover:hidden" />
                <span className="group-hover:hidden">Solved</span>
                <span className="hidden group-hover:inline">Unmark</span>
              </button>
            )}
            <button
              onClick={() => onToggleBookmark(problem.id)}
              className={`p-1.5 rounded border transition-colors cursor-pointer ${
                isBookmarked
                  ? 'bg-amber-950/30 border-amber-500/40 text-amber-400'
                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-amber-400'
              }`}
              title={isBookmarked ? 'Remove Bookmark' : 'Bookmark for Review'}
            >
              <Bookmark size={13} className={isBookmarked ? 'fill-current' : ''} />
            </button>
            <button
              onClick={onPrev}
              disabled={!hasPrev}
              className="p-1.5 rounded bg-slate-950 border border-slate-800 text-slate-400 hover:text-slate-100 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors"
              title="Previous Lesson"
            >
              <ChevronLeft size={13} />
            </button>
            <button
              onClick={onNext}
              disabled={!hasNext}
              className="p-1.5 rounded bg-slate-950 border border-slate-800 text-slate-400 hover:text-slate-100 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors"
              title="Next Lesson"
            >
              <ChevronRight size={13} />
            </button>
          </div>
        </div>

        {/* Breadcrumb + Sub-tabs */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-800/50">
          <div className="flex items-center gap-1">
            {(
              [
                { id: 'description', label: 'Problem', icon: FileText },
                { id: 'example', label: 'Example Output', icon: Table2 },
                { id: 'hints', label: `Hints (${hints.length})`, icon: Lightbulb },
                { id: 'solution', label: 'Solution', icon: Eye },
              ] as const
            ).map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveSubTab(id)}
                className={`px-2.5 py-1 rounded text-[11px] font-semibold flex items-center gap-1 cursor-pointer transition-colors ${
                  activeSubTab === id
                    ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/30'
                    : 'text-slate-400 hover:text-slate-200 border border-transparent'
                }`}
              >
                <Icon size={12} />
                <span>{label}</span>
              </button>
            ))}
          </div>

          {meta && (
            <span className="text-[10px] text-slate-500 font-medium hidden sm:inline">
              Ch {meta.chapterIndex}/{COURSE_STATS.totalChapters} • Lesson {meta.lessonIndexInChapter}/{meta.chapterLessonCount}
            </span>
          )}
        </div>
      </div>

      {/* Tab Body */}
      <div className="p-5 flex-1 overflow-y-auto select-text">
        {activeSubTab === 'description' && (
          <div className="font-serif text-[13px] text-slate-300 leading-relaxed tracking-wide">
            {problem.ordered && (
              <div className="mb-3 px-3 py-1.5 rounded bg-cyan-950/25 border border-cyan-500/20 text-[11px] text-cyan-300 font-sans flex items-center gap-1.5">
                <ArrowUpDown size={12} className="shrink-0" />
                <span>Row order is checked for this question — make sure to include the requested `ORDER BY`.</span>
              </div>
            )}
            <MarkdownRenderer content={problem.description} />
          </div>
        )}

        {activeSubTab === 'example' && (
          <div className="flex flex-col gap-4 font-sans">
            <div className="text-xs text-slate-400 leading-relaxed">
              Live expected output computed directly from this problem&apos;s sample dataset (shown in the{' '}
              <strong className="text-slate-200">Input Tables</strong> tab). Your query should produce this exact result:
            </div>

            {loadingPreview ? (
              <div className="flex items-center gap-2 py-6 justify-center text-xs text-slate-500">
                <div className="w-4 h-4 border-2 border-slate-700 border-t-cyan-400 rounded-full animate-spin" />
                <span>Computing live expected output...</span>
              </div>
            ) : !expectedPreview || expectedPreview.error ? (
              <div className="p-4 rounded border border-slate-800 bg-slate-950/40 text-xs text-slate-400">
                Expected preview is unavailable for this problem. Check the Problem description for details.
              </div>
            ) : expectedPreview.ddlSummary ? (
              <div className="flex flex-col gap-3">
                <div className="p-3 rounded bg-cyan-950/20 border border-cyan-500/20 text-xs text-cyan-300">
                  <strong>DDL Schema Check:</strong> Your statement should create/update the database objects shown below:
                </div>
                <PreviewTable columns={expectedPreview.columns} rows={expectedPreview.rows} />
              </div>
            ) : expectedPreview.resultSets && expectedPreview.resultSets.length > 1 ? (
              <div className="flex flex-col gap-4">
                <div className="text-[11px] text-amber-400 bg-amber-950/20 border border-amber-500/20 rounded px-3 py-2">
                  This problem expects <strong>{expectedPreview.resultSets.length} separate query results</strong> (separated by semicolons <code>;</code>).
                </div>
                {expectedPreview.resultSets.map((rs, idx) => (
                  <div key={idx} className="flex flex-col gap-1.5">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Expected Result Set {idx + 1} ({rs.rows.length} row{rs.rows.length === 1 ? '' : 's'})
                    </div>
                    <PreviewTable columns={rs.columns} rows={rs.rows} />
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span className="font-bold uppercase tracking-wider">Expected Result</span>
                  <span className="font-mono">
                    {expectedPreview.columns.length} col{expectedPreview.columns.length === 1 ? '' : 's'} •{' '}
                    {expectedPreview.rows.length} row{expectedPreview.rows.length === 1 ? '' : 's'}
                  </span>
                </div>
                <PreviewTable columns={expectedPreview.columns} rows={expectedPreview.rows} />
              </div>
            )}
          </div>
        )}

        {activeSubTab === 'hints' && (
          <div className="flex flex-col gap-3.5 font-sans">
            <p className="text-xs text-slate-400 leading-relaxed">
              Stuck on this query? Reveal progressive hints one at a time to nudge yourself toward the solution without giving it away.
            </p>

            {hints.length === 0 ? (
              <div className="p-4 rounded border border-slate-800 bg-slate-950/40 text-xs text-slate-500">
                No hints available for this problem.
              </div>
            ) : (
              <>
                {hints.map((hintText, idx) => {
                  const isRevealed = idx < revealedHints;
                  return (
                    <div
                      key={idx}
                      className="rounded-lg border border-slate-800 bg-slate-950/40 overflow-hidden"
                    >
                      <div className="px-3.5 py-2.5 flex items-center justify-between bg-slate-950/60 border-b border-slate-800/60">
                        <span className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                          <Lightbulb size={13} />
                          Hint {idx + 1} {idx === 0 ? '— Approach' : '— SQL Clauses & Columns'}
                        </span>
                        {!isRevealed && (
                          <button
                            onClick={() => setRevealedHints(idx + 1)}
                            className="px-2.5 py-1 rounded bg-amber-500/15 border border-amber-500/30 text-amber-300 hover:bg-amber-500/25 text-[11px] font-semibold cursor-pointer transition-colors"
                          >
                            Reveal Hint {idx + 1}
                          </button>
                        )}
                      </div>
                      {isRevealed ? (
                        <div className="p-3.5 text-xs text-slate-300 leading-relaxed">
                          {parseInlineCode(hintText)}
                        </div>
                      ) : (
                        <div className="p-3.5 text-[11px] text-slate-500 italic">
                          Click &ldquo;Reveal Hint {idx + 1}&rdquo; when you need a nudge.
                        </div>
                      )}
                    </div>
                  );
                })}
              </>
            )}
          </div>
        )}

        {activeSubTab === 'solution' && (
          <div className="flex flex-col gap-4 font-sans">
            {!solutionRevealed ? (
              <div className="p-5 rounded-lg border border-slate-800 bg-slate-950/50 flex flex-col items-center text-center gap-3">
                <Eye size={24} className="text-cyan-400" />
                <div>
                  <h4 className="text-xs font-bold text-slate-200">Reference Solution &amp; Explanation</h4>
                  <p className="text-xs text-slate-400 mt-1 max-w-sm leading-relaxed">
                    Try solving the query or checking the Hints tab first. Ready to see the reference solution?
                  </p>
                </div>
                <button
                  onClick={() => setSolutionRevealed(true)}
                  className="px-3.5 py-1.5 rounded bg-cyan-500/15 border border-cyan-500/40 text-cyan-300 hover:bg-cyan-500/25 text-xs font-semibold cursor-pointer transition-colors"
                >
                  Reveal Reference Solution
                </button>
              </div>
            ) : (
              <>
                {problem.expectedQuery && (
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-400">
                        Reference SQL Query
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={handleCopySolution}
                          className="px-2 py-1 rounded bg-slate-950 border border-slate-800 text-slate-300 hover:text-cyan-400 text-[10px] font-semibold flex items-center gap-1 cursor-pointer transition-colors"
                        >
                          {copiedSolution ? <Check size={11} className="text-emerald-400" /> : <Copy size={11} />}
                          {copiedSolution ? 'Copied' : 'Copy'}
                        </button>
                        <button
                          onClick={() => onUseSolution(problem.expectedQuery!)}
                          className="px-2 py-1 rounded bg-cyan-950/40 border border-cyan-500/30 text-cyan-400 hover:bg-cyan-950/70 text-[10px] font-semibold cursor-pointer transition-colors"
                        >
                          Load in Editor
                        </button>
                      </div>
                    </div>
                    <pre className="bg-slate-950 border border-slate-800 rounded-lg p-3.5 font-mono text-xs text-cyan-300 overflow-x-auto leading-relaxed">
                      <code>{problem.expectedQuery}</code>
                    </pre>
                  </div>
                )}

                {problem.explanation && (
                  <div className="p-4 rounded-lg bg-slate-950/50 border border-slate-800 flex flex-col gap-1.5">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                      Explanation
                    </span>
                    <div className="text-slate-300 leading-relaxed font-serif text-[13px]">
                      {parseInlineCode(problem.explanation)}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>

      {/* Footer Disclaimer */}
      <div className="px-4 py-2 bg-slate-950/30 border-t border-slate-800/60 text-[10px] text-slate-500 leading-normal flex items-start gap-2 select-none">
        <AlertCircle size={12} className="text-slate-500 shrink-0 mt-0.5" />
        <span>
          <strong>Free Learning Platform:</strong> Questions and notes are curated for educational SQL &amp; DBMS practice.
        </span>
      </div>
    </div>
  );
});

export default ProblemDescription;
