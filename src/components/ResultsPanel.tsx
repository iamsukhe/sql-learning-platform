'use client';

import React from 'react';
import { QueryResult, EvaluationResult, ResultSet } from '../utils/dbEngine';
import {
  Play,
  Database,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ArrowRight,
  Info,
} from 'lucide-react';
import { parseInlineCode } from './MarkdownRenderer';

interface ResultsPanelProps {
  seedTables: { [tableName: string]: QueryResult };
  runResult: QueryResult | null;
  submissionResult: EvaluationResult | null;
  activeTab: 'input' | 'output' | 'tests';
  setActiveTab: (tab: 'input' | 'output' | 'tests') => void;
  isLoading: boolean;
  explanation?: string;
  hasNextLesson?: boolean;
  onNextLesson?: () => void;
}

function SingleTable({ columns, rows }: ResultSet) {
  if (!columns || columns.length === 0) {
    return (
      <div className="p-4 text-center border border-dashed border-slate-800 rounded text-slate-500 text-xs">
        Empty result (0 columns, 0 rows)
      </div>
    );
  }

  return (
    <div className="overflow-x-auto border border-slate-800/80 rounded max-w-full">
      <table className="w-full border-collapse font-mono text-xs text-left">
        <thead>
          <tr className="bg-slate-900/80 border-b border-slate-800">
            {columns.map((col, i) => (
              <th key={i} className="text-slate-400 p-2.5 font-semibold whitespace-nowrap">
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="text-center text-slate-500 italic p-4">
                No rows returned
              </td>
            </tr>
          ) : (
            rows.map((row, rIdx) => (
              <tr
                key={rIdx}
                className="hover:bg-slate-800/10 border-b border-slate-900/60 last:border-b-0"
              >
                {row.map((val, cIdx) => (
                  <td key={cIdx} className="p-2.5 text-slate-200 whitespace-nowrap">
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
    </div>
  );
}

function SqlResultView({ result }: { result: QueryResult }) {
  if (result.error) {
    return (
      <div className="p-3.5 rounded border text-xs font-semibold flex items-start gap-2 bg-red-950/20 border-red-500/20 text-red-400">
        <AlertTriangle size={15} className="shrink-0 mt-0.5" />
        <div className="break-words">
          <strong>SQL Error:</strong> {result.error}
        </div>
      </div>
    );
  }

  if (result.ddlSummary) {
    return (
      <div className="flex flex-col gap-2.5">
        <div className="p-2.5 rounded border text-xs flex items-center gap-2 bg-cyan-950/20 border-cyan-500/25 text-cyan-300">
          <Info size={14} className="shrink-0" />
          <span>{result.ddlSummary}</span>
        </div>
        <SingleTable columns={result.columns} rows={result.rows} />
      </div>
    );
  }

  // Multi-SELECT result sets
  if (result.resultSets && result.resultSets.length > 1) {
    return (
      <div className="flex flex-col gap-4">
        {result.resultSets.map((rs, idx) => (
          <div key={idx} className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400">
              <span>Result Set {idx + 1}</span>
              <span className="font-mono text-slate-500">
                {rs.rows.length} row{rs.rows.length === 1 ? '' : 's'}
              </span>
            </div>
            <SingleTable columns={rs.columns} rows={rs.rows} />
          </div>
        ))}
      </div>
    );
  }

  return <SingleTable columns={result.columns} rows={result.rows} />;
}

const ResultsPanel = React.memo(function ResultsPanel({
  seedTables,
  runResult,
  submissionResult,
  activeTab,
  setActiveTab,
  isLoading,
  explanation,
  hasNextLesson,
  onNextLesson,
}: ResultsPanelProps) {
  const passedCount = submissionResult
    ? submissionResult.testCases.filter((t) => t.passed).length
    : 0;
  const totalTests = submissionResult ? submissionResult.testCases.length : 0;

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-lg shadow-lg overflow-hidden flex flex-col h-full">
      {/* Tabs list */}
      <div className="flex border-b border-slate-800 bg-slate-950/30 px-2 shrink-0">
        <button
          className={`px-4 py-2.5 font-semibold text-slate-400 hover:text-slate-200 border-b-2 border-transparent transition-all text-xs cursor-pointer ${
            activeTab === 'input' ? '!text-cyan-400 !border-cyan-500' : ''
          }`}
          onClick={() => setActiveTab('input')}
        >
          Input Tables ({Object.keys(seedTables).length})
        </button>
        <button
          className={`px-4 py-2.5 font-semibold text-slate-400 hover:text-slate-200 border-b-2 border-transparent transition-all text-xs cursor-pointer ${
            activeTab === 'output' ? '!text-cyan-400 !border-cyan-500' : ''
          }`}
          onClick={() => setActiveTab('output')}
        >
          Console Output
        </button>
        <button
          className={`px-4 py-2.5 font-semibold text-slate-400 hover:text-slate-200 border-b-2 border-transparent transition-all text-xs cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'tests' ? '!text-cyan-400 !border-cyan-500' : ''
          }`}
          onClick={() => setActiveTab('tests')}
        >
          <span>Test Cases</span>
          {submissionResult && (
            <span
              className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                submissionResult.success
                  ? 'bg-emerald-950/50 text-emerald-400'
                  : 'bg-red-950/50 text-red-400'
              }`}
            >
              {passedCount}/{totalTests}
            </span>
          )}
        </button>
      </div>

      {/* Tab panel contents */}
      <div className="p-4 flex-1 overflow-y-auto bg-slate-900/20 select-text">
        {isLoading && (
          <div className="flex flex-col items-center justify-center h-full gap-3 text-slate-400">
            <div className="w-7 h-7 border-[3px] border-slate-800 border-t-cyan-500 rounded-full animate-spin" />
            <span className="text-xs text-slate-500">Running SQL queries...</span>
          </div>
        )}

        {!isLoading && activeTab === 'input' && (
          <div className="flex flex-col gap-4">
            {Object.keys(seedTables).length === 0 ? (
              <div className="py-8 text-center text-slate-500 text-xs">
                This exercise starts with an empty database — write your DDL query (e.g.{' '}
                <code className="text-cyan-400">CREATE TABLE</code>) to build the table.
              </div>
            ) : (
              Object.entries(seedTables).map(([tableName, data]) => (
                <div key={tableName} className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 font-semibold text-xs text-slate-300">
                      <Database size={13} className="text-cyan-400" />
                      <span>Table: {tableName}</span>
                    </div>
                    <span className="text-[10px] font-mono text-slate-500">
                      {data.rows.length} row{data.rows.length === 1 ? '' : 's'}
                    </span>
                  </div>
                  <SqlResultView result={data} />
                </div>
              ))
            )}
          </div>
        )}

        {!isLoading && activeTab === 'output' && (
          <div className="h-full">
            {!runResult ? (
              <div className="flex flex-col items-center justify-center h-full text-slate-500 gap-2.5 py-6">
                <Play size={26} className="text-slate-600" />
                <span className="text-xs text-slate-500">
                  Run your SQL query (or press Ctrl/⌘ + Enter) to preview output here
                </span>
              </div>
            ) : (
              <div>
                <div className="flex justify-between items-center mb-3">
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Result Set
                  </span>
                  {runResult.timeMs !== undefined && (
                    <span className="text-[10px] text-slate-500 font-mono">
                      Executed in {runResult.timeMs}ms
                    </span>
                  )}
                </div>
                <SqlResultView result={runResult} />
              </div>
            )}
          </div>
        )}

        {!isLoading && activeTab === 'tests' && (
          <div>
            {!submissionResult ? (
              <div className="flex flex-col items-center justify-center h-full text-slate-500 gap-2.5 py-6">
                <CheckCircle2 size={26} className="text-slate-600" />
                <span className="text-xs text-slate-500">
                  Submit your SQL query to evaluate against all test cases
                </span>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {/* Status Summary */}
                <div
                  className={`p-3.5 rounded border flex flex-wrap items-center justify-between gap-3 text-xs ${
                    submissionResult.success
                      ? 'bg-emerald-950/20 border-emerald-500/25 text-emerald-400'
                      : 'bg-red-950/20 border-red-500/25 text-red-400'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    {submissionResult.success ? (
                      <CheckCircle2 size={18} className="shrink-0 mt-0.5" />
                    ) : (
                      <XCircle size={18} className="shrink-0 mt-0.5" />
                    )}
                    <div>
                      <strong className="font-semibold text-slate-200">
                        {submissionResult.success
                          ? 'Accepted! All test cases passed.'
                          : 'Not Quite Right'}
                      </strong>
                      <div className="text-slate-400 mt-0.5">
                        {submissionResult.success
                          ? 'Your SQL solution matched all expected outputs.'
                          : 'Review the detailed error and output comparison below to debug your query.'}
                      </div>
                    </div>
                  </div>

                  {submissionResult.success && hasNextLesson && onNextLesson && (
                    <button
                      onClick={onNextLesson}
                      className="px-3 py-1.5 rounded bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer hover:from-cyan-400 hover:to-blue-500 transition-all shrink-0"
                    >
                      <span>Next Lesson</span>
                      <ArrowRight size={13} />
                    </button>
                  )}
                </div>

                {submissionResult.success && explanation && (
                  <div className="p-4 bg-slate-950/60 border border-slate-800 rounded-lg text-xs leading-relaxed font-sans">
                    <h4 className="font-semibold text-cyan-400 mb-1.5 flex items-center gap-1.5">
                      <CheckCircle2 size={14} className="text-cyan-400" />
                      Explanation
                    </h4>
                    <div className="text-slate-300 font-serif text-[13px] leading-relaxed mt-1">
                      {parseInlineCode(explanation)}
                    </div>
                  </div>
                )}

                {/* Test Cases List */}
                <div className="flex flex-col gap-2.5">
                  {submissionResult.testCases.map((tc, idx) => (
                    <div
                      key={idx}
                      className="border border-slate-800 rounded bg-slate-950/10 overflow-hidden"
                    >
                      <div className="px-3.5 py-2.5 flex justify-between items-center bg-slate-950/40 border-b border-slate-900">
                        <span className="font-semibold text-xs text-slate-300">{tc.name}</span>
                        {tc.passed ? (
                          <span className="text-emerald-400 text-xs font-semibold flex items-center gap-1">
                            <CheckCircle2 size={13} /> Passed
                          </span>
                        ) : (
                          <span className="text-red-400 text-xs font-semibold flex items-center gap-1">
                            <XCircle size={13} /> Failed
                          </span>
                        )}
                      </div>

                      {!tc.passed && (
                        <div className="p-4 bg-slate-950/20 flex flex-col gap-4">
                          {tc.error && (
                            <div className="text-xs text-red-400 font-medium px-3 py-2 bg-red-950/20 rounded border-l-3 border-red-500">
                              {tc.error}
                            </div>
                          )}

                          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                            <div className="flex flex-col gap-1.5 min-w-0">
                              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                                Your Output
                              </div>
                              <SqlResultView result={tc.userResult} />
                            </div>

                            <div className="flex flex-col gap-1.5 min-w-0">
                              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                                Expected Output
                              </div>
                              <SqlResultView result={tc.expectedResult} />
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
});

export default ResultsPanel;
