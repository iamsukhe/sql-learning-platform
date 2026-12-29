'use client';

import React, { useRef, useEffect, useMemo } from 'react';
import { Play, CheckSquare, RotateCcw, Code } from 'lucide-react';
import { TableSchema } from '../data/problems';

const SQL_KEYWORDS = new Set([
  'select', 'from', 'where', 'join', 'on', 'left', 'right', 'inner', 'outer', 'cross', 'full',
  'group', 'order', 'by', 'having', 'limit', 'offset', 'insert', 'into', 'values',
  'update', 'set', 'delete', 'create', 'table', 'view', 'drop', 'alter', 'add', 'column',
  'primary', 'key', 'foreign', 'references', 'as', 'and', 'or', 'not', 'distinct',
  'in', 'like', 'regexp', 'between', 'exists', 'is', 'null', 'case', 'when', 'then', 'else', 'end',
  'with', 'over', 'partition', 'union', 'all', 'except', 'intersect', 'asc', 'desc',
  'count', 'sum', 'avg', 'min', 'max', 'round', 'cast', 'coalesce', 'ifnull', 'group_concat',
  'upper', 'lower', 'substr', 'substring', 'instr', 'trim', 'rtrim', 'ltrim', 'length', 'replace',
  'row_number', 'rank', 'dense_rank', 'lag', 'lead', 'ntile',
  'date', 'time', 'datetime', 'strftime', 'julianday', 'current_date', 'current_time',
  'begin', 'transaction', 'commit', 'rollback', 'savepoint', 'to',
  'auto_increment', 'autoincrement', 'unique', 'default', 'check',
  'int', 'integer', 'text', 'varchar', 'char', 'date', 'real', 'double', 'float', 'numeric', 'boolean',
]);

const TOKEN_REGEX =
  /(--.*|\/\*[\s\S]*?\*\/|'[^']*'|"[^"]*"|\b[a-zA-Z_][a-zA-Z0-9_]*\b|[-+*/%=<>&|!]+|\b\d+(?:\.\d+)?\b|[^\s\w]+|\s+)/g;

const highlightSql = (code: string): React.ReactNode[] => {
  const tokens = code.match(TOKEN_REGEX) || [code];

  return tokens.map((token, idx) => {
    if (token.startsWith('--') || token.startsWith('/*')) {
      return (
        <span key={idx} className="text-slate-500 italic">
          {token}
        </span>
      );
    }

    if (
      (token.startsWith("'") && token.endsWith("'")) ||
      (token.startsWith('"') && token.endsWith('"'))
    ) {
      return (
        <span key={idx} className="text-emerald-400 font-semibold">
          {token}
        </span>
      );
    }

    if (SQL_KEYWORDS.has(token.toLowerCase())) {
      return (
        <span key={idx} className="text-cyan-400 font-bold">
          {token}
        </span>
      );
    }

    if (/^\d+(?:\.\d+)?$/.test(token)) {
      return (
        <span key={idx} className="text-amber-400">
          {token}
        </span>
      );
    }

    if (/^[-+*/%=<>&|!]+$/.test(token)) {
      return (
        <span key={idx} className="text-pink-400 font-semibold">
          {token}
        </span>
      );
    }

    return <span key={idx}>{token}</span>;
  });
};

const QUICK_KEYWORDS = [
  'SELECT',
  'FROM',
  'WHERE',
  'JOIN',
  'LEFT JOIN',
  'ON',
  'GROUP BY',
  'HAVING',
  'ORDER BY',
  'LIMIT',
  'DISTINCT',
  'AS',
  'AND',
  'OR',
  'COUNT(*)',
  'SUM()',
  'AVG()',
];

interface SqlEditorProps {
  value: string;
  onChange: (val: string) => void;
  onRun: () => void;
  onSubmit: () => void;
  onReset: () => void;
  schemas: TableSchema[];
  isEvaluating: boolean;
}

const SqlEditor = React.memo(function SqlEditor({
  value,
  onChange,
  onRun,
  onSubmit,
  onReset,
  schemas,
  isEvaluating,
}: SqlEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const lineNumbersRef = useRef<HTMLDivElement>(null);

  const handleScroll = (e: React.UIEvent<HTMLTextAreaElement>) => {
    const textarea = e.currentTarget;
    if (backdropRef.current) {
      backdropRef.current.scrollTop = textarea.scrollTop;
      backdropRef.current.scrollLeft = textarea.scrollLeft;
    }
    if (lineNumbersRef.current) {
      lineNumbersRef.current.scrollTop = textarea.scrollTop;
    }
  };

  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    if (backdropRef.current) {
      backdropRef.current.scrollTop = textarea.scrollTop;
      backdropRef.current.scrollLeft = textarea.scrollLeft;
    }
    if (lineNumbersRef.current) {
      lineNumbersRef.current.scrollTop = textarea.scrollTop;
    }
  }, [value]);

  const highlighted = useMemo(() => highlightSql(value), [value]);

  const lineCount = useMemo(() => Math.max(value.split('\n').length, 1), [value]);
  const lineNumbers = useMemo(
    () => Array.from({ length: lineCount }, (_, i) => i + 1),
    [lineCount]
  );

  const tableNames = useMemo(() => schemas.map((s) => s.name), [schemas]);
  const columnNames = useMemo(
    () => Array.from(new Set(schemas.flatMap((s) => s.columns.map((c) => c.name)))),
    [schemas]
  );

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Cmd/Ctrl + Shift + Enter => Submit
    if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key === 'Enter') {
      e.preventDefault();
      if (!isEvaluating) onSubmit();
      return;
    }
    // Cmd/Ctrl + Enter => Run
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      if (!isEvaluating) onRun();
      return;
    }

    if (e.key === 'Tab') {
      e.preventDefault();
      const textarea = textareaRef.current;
      if (!textarea) return;

      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;

      const newValue = value.substring(0, start) + '  ' + value.substring(end);
      onChange(newValue);

      requestAnimationFrame(() => {
        textarea.selectionStart = textarea.selectionEnd = start + 2;
      });
    }
  };

  const insertSuggestion = (text: string) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;

    const newValue = value.substring(0, start) + text + value.substring(end);
    onChange(newValue);
    textarea.focus();

    requestAnimationFrame(() => {
      textarea.selectionStart = textarea.selectionEnd = start + text.length;
    });
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-lg shadow-lg overflow-hidden flex flex-col h-full">
      {/* Editor Header / Toolbar */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-slate-950/50 border-b border-slate-800 min-h-[48px] gap-2">
        <div className="flex items-center gap-2 font-semibold text-slate-200 text-sm">
          <Code size={16} className="text-cyan-400" />
          <span>SQL Editor</span>
          <span className="hidden xl:inline text-[10px] font-normal text-slate-500 bg-slate-950 px-2 py-0.5 rounded border border-slate-800/80">
            ⌘/Ctrl+Enter Run • ⇧+⌘/Ctrl+Enter Submit
          </span>
        </div>

        <div className="flex gap-1.5 sm:gap-2 shrink-0">
          <button
            className="px-2.5 py-1.5 rounded text-xs font-semibold bg-slate-950 border border-slate-800 text-slate-400 hover:bg-slate-800 hover:text-slate-100 flex items-center gap-1 transition-colors cursor-pointer"
            onClick={onReset}
            title="Reset code to default template"
          >
            <RotateCcw size={13} />
            <span className="hidden sm:inline">Reset</span>
          </button>

          <button
            className="px-2.5 py-1.5 rounded text-xs font-semibold bg-slate-950 border border-slate-800 text-slate-300 hover:bg-slate-800 hover:text-slate-100 disabled:opacity-50 flex items-center gap-1 transition-colors cursor-pointer"
            onClick={onRun}
            disabled={isEvaluating}
            title="Run Query (Ctrl/Cmd + Enter)"
          >
            <Play size={13} className="fill-current text-cyan-400" />
            <span>Run</span>
          </button>

          <button
            className="px-3.5 py-1.5 rounded text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-500 disabled:opacity-50 flex items-center gap-1 transition-colors cursor-pointer"
            onClick={onSubmit}
            disabled={isEvaluating}
            title="Evaluate against all test cases (Ctrl/Cmd + Shift + Enter)"
          >
            <CheckSquare size={13} />
            <span>{isEvaluating ? 'Checking...' : 'Submit'}</span>
          </button>
        </div>
      </div>

      {/* Editor Main Content Area */}
      <div className="flex flex-1 font-mono text-sm bg-slate-950/40 relative overflow-hidden">
        {/* Scroll-synced Line Numbers */}
        <div
          ref={lineNumbersRef}
          className="py-4 px-3 text-right text-slate-600 bg-slate-900/40 border-r border-slate-800 select-none min-w-[42px] z-20 overflow-hidden"
        >
          {lineNumbers.map((num) => (
            <div key={num} className="h-[22.4px] leading-[22.4px] text-xs font-mono">
              {num}
            </div>
          ))}
        </div>

        {/* Highlight Backdrop + Transparent Textarea */}
        <div className="relative flex-1 h-full overflow-hidden">
          <div
            ref={backdropRef}
            className="absolute inset-0 p-4 font-mono text-sm leading-[22.4px] text-slate-300 pointer-events-none overflow-hidden whitespace-pre border-0 m-0 z-0 select-none"
            aria-hidden="true"
          >
            {highlighted}
            {/* Trailing newline ensures backdrop height stays synced with textarea */}
            {'\n'}
          </div>

          <textarea
            ref={textareaRef}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            onScroll={handleScroll}
            wrap="off"
            className="absolute inset-0 p-4 bg-transparent border-0 resize-none outline-none text-transparent caret-slate-200 leading-[22.4px] font-mono overflow-auto whitespace-pre z-10 selection:bg-slate-800/80"
            spellCheck={false}
            placeholder="-- Write your SQL query here"
          />
        </div>
      </div>

      {/* Quick Suggestions Bar */}
      <div className="px-3 py-2 bg-slate-900 border-t border-slate-800 flex items-center gap-2 overflow-hidden">
        <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider shrink-0">
          Insert:
        </span>
        <div className="flex gap-1.5 overflow-x-auto pb-0.5 select-none">
          {tableNames.map((name) => (
            <button
              key={`tbl-${name}`}
              onClick={() => insertSuggestion(name)}
              className="text-[10px] bg-cyan-950/40 border border-cyan-800/40 text-cyan-400 px-2 py-0.5 rounded cursor-pointer font-semibold hover:bg-cyan-950/80 transition-colors shrink-0"
              title="Insert table name"
            >
              {name}
            </button>
          ))}
          {columnNames.map((col) => (
            <button
              key={`col-${col}`}
              onClick={() => insertSuggestion(col)}
              className="text-[10px] bg-slate-950 border border-slate-800 text-slate-300 px-2 py-0.5 rounded cursor-pointer hover:bg-slate-800 hover:text-slate-100 transition-colors shrink-0"
              title="Insert column name"
            >
              {col}
            </button>
          ))}
          {QUICK_KEYWORDS.map((word) => (
            <button
              key={`kw-${word}`}
              onClick={() => insertSuggestion(word.endsWith(')') ? word : word + ' ')}
              className="text-[10px] bg-slate-950 border border-slate-800 text-slate-500 px-2 py-0.5 rounded cursor-pointer font-mono hover:bg-slate-800 hover:text-slate-300 transition-colors shrink-0"
            >
              {word}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
});

export default SqlEditor;
