'use client';

import React, { useRef, useEffect, useMemo, useState, useCallback } from 'react';
import { Play, CheckSquare, RotateCcw, Code } from 'lucide-react';
import { TableSchema } from '../data/problems';
import { toggleLineComment } from '../utils/editorComment';

const SQL_FUNCTIONS = new Set([
  'count', 'sum', 'avg', 'min', 'max', 'round', 'cast', 'coalesce', 'ifnull', 'group_concat',
  'upper', 'lower', 'substr', 'substring', 'instr', 'trim', 'rtrim', 'ltrim', 'length', 'replace',
  'row_number', 'rank', 'dense_rank', 'lag', 'lead', 'ntile',
  'date', 'time', 'datetime', 'strftime', 'julianday', 'current_date', 'current_time',
]);

const SQL_KEYWORDS = new Set([
  'select', 'from', 'where', 'join', 'on', 'left', 'right', 'inner', 'outer', 'cross', 'full',
  'group', 'order', 'by', 'having', 'limit', 'offset', 'insert', 'into', 'values',
  'update', 'set', 'delete', 'create', 'table', 'view', 'drop', 'alter', 'add', 'column',
  'primary', 'key', 'foreign', 'references', 'as', 'and', 'or', 'not', 'distinct',
  'in', 'like', 'regexp', 'between', 'exists', 'is', 'null', 'case', 'when', 'then', 'else', 'end',
  'with', 'over', 'partition', 'union', 'all', 'except', 'intersect', 'asc', 'desc',
  'begin', 'transaction', 'commit', 'rollback', 'savepoint', 'to',
  'auto_increment', 'autoincrement', 'unique', 'default', 'check',
  'int', 'integer', 'text', 'varchar', 'char', 'real', 'double', 'float', 'numeric', 'boolean',
  ...SQL_FUNCTIONS,
]);

type CompletionKind = 'table' | 'column' | 'function' | 'keyword';

interface CompletionItem {
  label: string;
  insertText: string;
  kind: CompletionKind;
  detail?: string;
  /** Optional cursor offset backwards from end of insertText (e.g., 1 to place caret inside `()`) */
  cursorBack?: number;
}

const AUTOCOMPLETE_KEYWORDS: CompletionItem[] = [
  'SELECT', 'FROM', 'WHERE', 'DISTINCT', 'ORDER BY', 'GROUP BY', 'HAVING',
  'INNER JOIN', 'LEFT JOIN', 'RIGHT JOIN', 'CROSS JOIN', 'JOIN', 'ON',
  'AND', 'OR', 'NOT', 'IN', 'BETWEEN', 'LIKE', 'REGEXP', 'IS NULL', 'IS NOT NULL',
  'AS', 'ASC', 'DESC', 'LIMIT', 'OFFSET', 'UNION', 'UNION ALL', 'EXCEPT', 'INTERSECT',
  'CASE WHEN', 'THEN', 'ELSE', 'END', 'WITH', 'OVER', 'PARTITION BY', 'EXISTS',
  'INSERT INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE FROM',
  'CREATE TABLE', 'CREATE VIEW', 'ALTER TABLE', 'ADD COLUMN', 'DROP TABLE',
  'PRIMARY KEY', 'FOREIGN KEY', 'REFERENCES', 'NOT NULL', 'UNIQUE', 'DEFAULT', 'CHECK',
  'BEGIN TRANSACTION', 'COMMIT', 'ROLLBACK', 'ROLLBACK TO SAVEPOINT', 'SAVEPOINT',
].map((kw) => ({ label: kw, insertText: kw, kind: 'keyword', detail: 'SQL' }));

const AUTOCOMPLETE_FUNCTIONS: CompletionItem[] = [
  { label: 'COUNT(*)', insertText: 'COUNT(*)', kind: 'function', detail: 'Aggregate' },
  { label: 'COUNT()', insertText: 'COUNT()', kind: 'function', detail: 'Aggregate', cursorBack: 1 },
  { label: 'SUM()', insertText: 'SUM()', kind: 'function', detail: 'Aggregate', cursorBack: 1 },
  { label: 'AVG()', insertText: 'AVG()', kind: 'function', detail: 'Aggregate', cursorBack: 1 },
  { label: 'MIN()', insertText: 'MIN()', kind: 'function', detail: 'Aggregate', cursorBack: 1 },
  { label: 'MAX()', insertText: 'MAX()', kind: 'function', detail: 'Aggregate', cursorBack: 1 },
  { label: 'ROUND()', insertText: 'ROUND()', kind: 'function', detail: 'Math', cursorBack: 1 },
  { label: 'COALESCE()', insertText: 'COALESCE()', kind: 'function', detail: 'Nulls', cursorBack: 1 },
  { label: 'IFNULL()', insertText: 'IFNULL()', kind: 'function', detail: 'Nulls', cursorBack: 1 },
  { label: 'UPPER()', insertText: 'UPPER()', kind: 'function', detail: 'String', cursorBack: 1 },
  { label: 'LOWER()', insertText: 'LOWER()', kind: 'function', detail: 'String', cursorBack: 1 },
  { label: 'SUBSTR()', insertText: 'SUBSTR()', kind: 'function', detail: 'String', cursorBack: 1 },
  { label: 'LENGTH()', insertText: 'LENGTH()', kind: 'function', detail: 'String', cursorBack: 1 },
  { label: 'TRIM()', insertText: 'TRIM()', kind: 'function', detail: 'String', cursorBack: 1 },
  { label: 'REPLACE()', insertText: 'REPLACE()', kind: 'function', detail: 'String', cursorBack: 1 },
  { label: 'INSTR()', insertText: 'INSTR()', kind: 'function', detail: 'String', cursorBack: 1 },
  { label: 'GROUP_CONCAT()', insertText: 'GROUP_CONCAT()', kind: 'function', detail: 'Aggregate', cursorBack: 1 },
  { label: 'DATE()', insertText: 'DATE()', kind: 'function', detail: 'Date/Time', cursorBack: 1 },
  { label: 'TIME()', insertText: 'TIME()', kind: 'function', detail: 'Date/Time', cursorBack: 1 },
  { label: 'DATETIME()', insertText: 'DATETIME()', kind: 'function', detail: 'Date/Time', cursorBack: 1 },
  { label: 'STRFTIME()', insertText: "STRFTIME('%Y-%m-%d', )", kind: 'function', detail: 'Date/Time', cursorBack: 1 },
  { label: 'JULIANDAY()', insertText: 'JULIANDAY()', kind: 'function', detail: 'Date/Time', cursorBack: 1 },
  { label: 'ROW_NUMBER() OVER()', insertText: 'ROW_NUMBER() OVER()', kind: 'function', detail: 'Window', cursorBack: 1 },
  { label: 'RANK() OVER()', insertText: 'RANK() OVER()', kind: 'function', detail: 'Window', cursorBack: 1 },
  { label: 'DENSE_RANK() OVER()', insertText: 'DENSE_RANK() OVER()', kind: 'function', detail: 'Window', cursorBack: 1 },
  { label: 'LAG() OVER()', insertText: 'LAG() OVER()', kind: 'function', detail: 'Window', cursorBack: 8 },
  { label: 'LEAD() OVER()', insertText: 'LEAD() OVER()', kind: 'function', detail: 'Window', cursorBack: 8 },
];

const KIND_BADGE: Record<CompletionKind, { short: string; cls: string }> = {
  table: { short: 'TBL', cls: 'bg-cyan-950 text-cyan-400 border-cyan-500/30' },
  column: { short: 'COL', cls: 'bg-emerald-950 text-emerald-400 border-emerald-500/30' },
  function: { short: 'FN', cls: 'bg-amber-950 text-amber-400 border-amber-500/30' },
  keyword: { short: 'KW', cls: 'bg-slate-950 text-slate-400 border-slate-700' },
};

// Single-line string literals prevent unclosed quotes from bleeding green across comments/statements
const TOKEN_REGEX =
  /(--[^\n]*|\/\*[\s\S]*?\*\/|'(?:''|[^'\n])*'|"(?:""|[^"\n])*"|\b[a-zA-Z_][a-zA-Z0-9_]*\b|\b\d+(?:\.\d+)?\b|[-+*/%=<>&|!]+|[^\s\w]+|\s+)/g;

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
      (token.startsWith("'") && token.endsWith("'") && token.length >= 2) ||
      (token.startsWith('"') && token.endsWith('"') && token.length >= 2)
    ) {
      return (
        <span key={idx} className="text-emerald-400">
          {token}
        </span>
      );
    }

    const lower = token.toLowerCase();
    if (SQL_FUNCTIONS.has(lower)) {
      return (
        <span key={idx} className="text-amber-400 font-semibold">
          {token}
        </span>
      );
    }

    if (SQL_KEYWORDS.has(lower)) {
      return (
        <span key={idx} className="text-cyan-400 font-bold">
          {token}
        </span>
      );
    }

    if (/^\d+(?:\.\d+)?$/.test(token)) {
      return (
        <span key={idx} className="text-rose-400">
          {token}
        </span>
      );
    }

    if (/^[-+*/%=<>&|!]+$/.test(token)) {
      return (
        <span key={idx} className="text-cyan-300 font-semibold">
          {token}
        </span>
      );
    }

    return (
      <span key={idx} className="text-slate-200">
        {token}
      </span>
    );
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

/**
 * Extract table aliases declared in the current SQL query (e.g. `FROM Employees e` or `JOIN Orders AS o`)
 */
function extractTableAliases(sql: string, schemas: TableSchema[]): Map<string, TableSchema> {
  const byLowerName = new Map(schemas.map((s) => [s.name.toLowerCase(), s]));
  const aliasMap = new Map<string, TableSchema>();

  for (const s of schemas) {
    aliasMap.set(s.name.toLowerCase(), s);
  }

  const aliasRegex = /\b(?:FROM|JOIN|UPDATE|INTO)\s+([a-zA-Z_][a-zA-Z0-9_]*)(?:\s+(?:AS\s+)?([a-zA-Z_][a-zA-Z0-9_]*))?/gi;
  let match: RegExpExecArray | null;
  while ((match = aliasRegex.exec(sql)) !== null) {
    const tblName = match[1]?.toLowerCase();
    const alias = match[2]?.toLowerCase();
    const schema = tblName ? byLowerName.get(tblName) : undefined;
    if (schema && alias && !SQL_KEYWORDS.has(alias)) {
      aliasMap.set(alias, schema);
    }
  }
  return aliasMap;
}

/**
 * Returns true if cursor is currently inside a single/double-quoted string or line comment
 * (evaluates the active line cleanly so an apostrophe inside an earlier `-- comment` never breaks autocomplete).
 */
function isInsideStringOrComment(textBeforeCursor: string): boolean {
  const currentLine = textBeforeCursor.split('\n').pop() || '';
  let inSingle = false;
  let inDouble = false;
  for (let i = 0; i < currentLine.length; i++) {
    const ch = currentLine[i];
    if (ch === "'" && !inDouble) {
      inSingle = !inSingle;
    } else if (ch === '"' && !inSingle) {
      inDouble = !inDouble;
    } else if (ch === '-' && currentLine[i + 1] === '-' && !inSingle && !inDouble) {
      return true;
    }
  }
  return inSingle || inDouble;
}

interface SqlEditorProps {
  value: string;
  onChange: (val: string) => void;
  onRun: () => void;
  onSubmit: () => void;
  onReset: () => void;
  schemas: TableSchema[];
  isEvaluating: boolean;
}

const LINE_HEIGHT_PX = 22.4;
const CHAR_WIDTH_PX = 8.42;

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
  const editorContainerRef = useRef<HTMLDivElement>(null);

  const [suggestions, setSuggestions] = useState<CompletionItem[]>([]);
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const [replaceRange, setReplaceRange] = useState<{ start: number; end: number }>({
    start: 0,
    end: 0,
  });
  const [popupPos, setPopupPos] = useState<{ top: number; left: number }>({ top: 36, left: 16 });

  const closeAutocomplete = useCallback(() => {
    setSuggestions([]);
    setSelectedIndex(0);
  }, []);

  // Build schema completion items
  const schemaItems = useMemo(() => {
    const tableItems: CompletionItem[] = schemas.map((s) => ({
      label: s.name,
      insertText: s.name,
      kind: 'table',
      detail: `${s.columns.length} cols`,
    }));

    const seenCols = new Map<string, CompletionItem>();
    for (const s of schemas) {
      for (const col of s.columns) {
        const key = `${col.name.toLowerCase()}:${s.name.toLowerCase()}`;
        if (!seenCols.has(key)) {
          seenCols.set(key, {
            label: col.name,
            insertText: col.name,
            kind: 'column',
            detail: `${s.name}.${col.type}`,
          });
        }
      }
    }

    return {
      tableItems,
      columnItems: Array.from(seenCols.values()),
    };
  }, [schemas]);

  const computeAutocomplete = useCallback(
    (code: string, cursorPos: number, forceOpen: boolean = false) => {
      const textarea = textareaRef.current;
      const container = editorContainerRef.current;
      const beforeCursor = code.slice(0, cursorPos);

      if (isInsideStringOrComment(beforeCursor)) {
        closeAutocomplete();
        return;
      }

      // Check for dot-qualified column completion: e.g. `e.sal` or `Flights.`
      const dotMatch = beforeCursor.match(/([a-zA-Z_][a-zA-Z0-9_]*)\.([a-zA-Z0-9_]*)$/);
      // Otherwise match current word token being typed
      const wordMatch = beforeCursor.match(/([a-zA-Z_][a-zA-Z0-9_]*)$/);

      let matches: CompletionItem[] = [];
      let tokenStart = cursorPos;

      if (dotMatch) {
        const qualifier = dotMatch[1].toLowerCase();
        const colPrefix = dotMatch[2].toLowerCase();
        tokenStart = cursorPos - dotMatch[2].length;

        const aliasMap = extractTableAliases(code, schemas);
        const targetSchema = aliasMap.get(qualifier);
        if (targetSchema) {
          matches = targetSchema.columns
            .filter((c) => c.name.toLowerCase().includes(colPrefix))
            .sort((a, b) => {
              const aStarts = a.name.toLowerCase().startsWith(colPrefix) ? 0 : 1;
              const bStarts = b.name.toLowerCase().startsWith(colPrefix) ? 0 : 1;
              return aStarts - bStarts || a.name.localeCompare(b.name);
            })
            .map((c) => ({
              label: c.name,
              insertText: c.name,
              kind: 'column' as const,
              detail: `${targetSchema.name} • ${c.type}`,
            }));
        }
      } else if (wordMatch || forceOpen) {
        const rawPrefix = wordMatch ? wordMatch[1] : '';
        const prefix = rawPrefix.toLowerCase();
        tokenStart = cursorPos - rawPrefix.length;

        if (!forceOpen && prefix.length < 1) {
          closeAutocomplete();
          return;
        }

        // Industry standard (DataGrip / VS Code): if the user already finished typing an exact
        // keyword, table name, or column name (e.g. `from`, `select`, `where`, `Bookings`),
        // dismiss auto-popup so pressing Enter inserts a clean newline instead of replacing `from` with `DELETE FROM`!
        if (!forceOpen && prefix.length > 0) {
          const isExactTable = schemaItems.tableItems.some(
            (t) => t.label.toLowerCase() === prefix
          );
          const isExactColumn = schemaItems.columnItems.some(
            (c) => c.label.toLowerCase() === prefix
          );
          const isExactKeyword = SQL_KEYWORDS.has(prefix);
          if (isExactTable || isExactColumn || isExactKeyword) {
            closeAutocomplete();
            return;
          }
        }

        // Check previous keyword before the current token for context-aware ranking
        const beforeToken = beforeCursor.slice(0, tokenStart).trimEnd();
        const expectsTable = /\b(FROM|JOIN|INTO|UPDATE|TABLE)\s*$/i.test(beforeToken);
        const expectsColumn = /\b(SELECT|WHERE|ON|AND|OR|SET|BY|HAVING)\s*$|[,(]\s*$/i.test(
          beforeToken
        );

        const pool: CompletionItem[] = expectsTable
          ? [
              ...schemaItems.tableItems,
              ...AUTOCOMPLETE_KEYWORDS,
              ...schemaItems.columnItems,
              ...AUTOCOMPLETE_FUNCTIONS,
            ]
          : [
              ...schemaItems.columnItems,
              ...schemaItems.tableItems,
              ...AUTOCOMPLETE_KEYWORDS,
              ...AUTOCOMPLETE_FUNCTIONS,
            ];

        // Deduplicate by label + kind while scoring matches using strict prefix-first ranking
        const seen = new Set<string>();
        const scored: { item: CompletionItem; score: number }[] = [];

        for (const item of pool) {
          const dedupKey = `${item.kind}:${item.label.toLowerCase()}`;
          if (seen.has(dedupKey)) continue;

          const lowerLabel = item.label.toLowerCase();
          let matchScore = -1;

          if (!prefix) {
            matchScore = 10;
          } else if (lowerLabel.startsWith(prefix)) {
            // Exact prefix match (e.g. `fro` -> `FROM`, `del` -> `DELETE FROM`)
            matchScore = 0;
          } else if (
            (item.kind === 'table' || item.kind === 'column') &&
            lowerLabel.includes(`_${prefix}`)
          ) {
            // Word-segment match on schema identifiers only (e.g. `id` -> `booking_id`)
            matchScore = 4;
          }

          if (matchScore >= 0) {
            seen.add(dedupKey);
            let contextBoost = 0;
            if (expectsTable && item.kind === 'table') contextBoost = -6;
            else if (expectsColumn && item.kind === 'column') contextBoost = -4;
            else if (expectsColumn && item.kind === 'function') contextBoost = -2;
            else if (!expectsTable && item.kind === 'table') contextBoost = -1;

            scored.push({ item, score: matchScore + contextBoost });
          }
        }

        scored.sort((a, b) => a.score - b.score || a.item.label.length - b.item.label.length);
        matches = scored.slice(0, 8).map((s) => s.item);
      }

      if (matches.length === 0) {
        closeAutocomplete();
        return;
      }

      // Calculate pixel position of caret inside the editor wrapper
      const linesBefore = beforeCursor.split('\n');
      const lineIdx = linesBefore.length - 1;
      const colIdx = linesBefore[lineIdx].length;
      const scrollTop = textarea?.scrollTop || 0;
      const scrollLeft = textarea?.scrollLeft || 0;
      const containerW = container?.clientWidth || 400;
      const containerH = container?.clientHeight || 260;

      const rawTop = 16 + (lineIdx + 1) * LINE_HEIGHT_PX - scrollTop + 4;
      const rawLeft = 16 + colIdx * CHAR_WIDTH_PX - scrollLeft;
      const popupHeight = Math.min(matches.length * 32 + 28, 260);
      const popupWidth = 250;

      // Flip popup above cursor if near bottom edge
      const top =
        rawTop + popupHeight > containerH && rawTop - LINE_HEIGHT_PX - popupHeight > 4
          ? rawTop - LINE_HEIGHT_PX - popupHeight - 6
          : Math.max(8, Math.min(rawTop, containerH - 80));

      const left = Math.max(8, Math.min(rawLeft, Math.max(8, containerW - popupWidth - 12)));

      setPopupPos({ top, left });
      setReplaceRange({ start: tokenStart, end: cursorPos });
      setSuggestions(matches);
      setSelectedIndex(0);
    },
    [schemas, schemaItems, closeAutocomplete]
  );

  const acceptSuggestion = useCallback(
    (item: CompletionItem) => {
      const textarea = textareaRef.current;
      if (!textarea) return;

      const newValue =
        value.slice(0, replaceRange.start) + item.insertText + value.slice(replaceRange.end);
      onChange(newValue);
      closeAutocomplete();

      const nextCursor =
        replaceRange.start + item.insertText.length - (item.cursorBack || 0);

      requestAnimationFrame(() => {
        textarea.focus();
        textarea.selectionStart = textarea.selectionEnd = nextCursor;
      });
    },
    [value, replaceRange, onChange, closeAutocomplete]
  );

  const handleScroll = (e: React.UIEvent<HTMLTextAreaElement>) => {
    const textarea = e.currentTarget;
    if (backdropRef.current) {
      backdropRef.current.scrollTop = textarea.scrollTop;
      backdropRef.current.scrollLeft = textarea.scrollLeft;
    }
    if (lineNumbersRef.current) {
      lineNumbersRef.current.scrollTop = textarea.scrollTop;
    }
    if (suggestions.length > 0) closeAutocomplete();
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

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const nextVal = e.target.value;
    const cursorPos = e.target.selectionStart;
    onChange(nextVal);
    computeAutocomplete(nextVal, cursorPos, false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Cmd/Ctrl + / => Toggle SQL line comment (-- )
    if ((e.metaKey || e.ctrlKey) && !e.altKey && (e.key === '/' || e.code === 'Slash')) {
      e.preventDefault();
      closeAutocomplete();
      const textarea = e.currentTarget;
      const { nextValue, nextSelectionStart, nextSelectionEnd } = toggleLineComment(
        value,
        textarea.selectionStart,
        textarea.selectionEnd,
        '--'
      );
      onChange(nextValue);
      requestAnimationFrame(() => {
        textarea.selectionStart = nextSelectionStart;
        textarea.selectionEnd = nextSelectionEnd;
      });
      return;
    }
    // Cmd/Ctrl + Shift + Enter => Submit
    if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key === 'Enter') {
      e.preventDefault();
      closeAutocomplete();
      if (!isEvaluating) onSubmit();
      return;
    }
    // Cmd/Ctrl + Enter => Run
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      closeAutocomplete();
      if (!isEvaluating) onRun();
      return;
    }
    // Ctrl + Space => Manual Autocomplete Trigger
    if (e.ctrlKey && e.code === 'Space') {
      e.preventDefault();
      const pos = e.currentTarget.selectionStart;
      computeAutocomplete(value, pos, true);
      return;
    }

    // Autocomplete popup keyboard navigation
    if (suggestions.length > 0) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev + 1) % suggestions.length);
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev - 1 + suggestions.length) % suggestions.length);
        return;
      }
      if (e.key === 'Enter' || e.key === 'Tab') {
        e.preventDefault();
        const chosen = suggestions[selectedIndex] || suggestions[0];
        if (chosen) acceptSuggestion(chosen);
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        closeAutocomplete();
        return;
      }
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
    closeAutocomplete();
    textarea.focus();

    const offset = text.endsWith('()') ? 1 : 0;
    requestAnimationFrame(() => {
      textarea.selectionStart = textarea.selectionEnd = start + text.length - offset;
    });
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-lg shadow-lg overflow-hidden flex flex-col h-full">
      {/* Editor Header / Toolbar */}
      <div className="flex items-center justify-between px-3.5 py-2 bg-slate-950/50 border-b border-slate-800 min-h-[48px] gap-2 overflow-hidden">
        <div className="flex items-center gap-2 font-semibold text-slate-200 text-sm min-w-0">
          <Code size={15} className="text-cyan-400 shrink-0" />
          <span className="whitespace-nowrap">SQL Editor</span>
          <span className="hidden 2xl:inline text-[11px] font-normal text-slate-500 bg-slate-950 px-2 py-0.5 rounded border border-slate-800/80 whitespace-nowrap">
            ⌘/Ctrl+/ Comment • ⌘/Ctrl+Enter Run
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            className="h-8 px-2.5 rounded text-xs font-semibold bg-slate-950 border border-slate-800 text-slate-400 hover:bg-slate-800 hover:text-slate-100 flex items-center gap-1 whitespace-nowrap transition-colors cursor-pointer"
            onClick={onReset}
            title="Reset code to default template"
          >
            <RotateCcw size={13} className="shrink-0" />
            <span className="hidden sm:inline">Reset</span>
          </button>

          <button
            className="h-8 px-2.5 rounded text-xs font-semibold bg-slate-950 border border-slate-800 text-slate-300 hover:bg-slate-800 hover:text-slate-100 disabled:opacity-50 flex items-center gap-1 whitespace-nowrap transition-colors cursor-pointer"
            onClick={onRun}
            disabled={isEvaluating}
            title="Run Query (Ctrl/Cmd + Enter)"
          >
            <Play size={13} className="fill-current text-cyan-400 shrink-0" />
            <span>Run</span>
          </button>

          <button
            className="h-8 px-3 rounded text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-500 disabled:opacity-50 flex items-center gap-1 whitespace-nowrap transition-colors cursor-pointer"
            onClick={onSubmit}
            disabled={isEvaluating}
            title="Evaluate against all test cases (Ctrl/Cmd + Shift + Enter)"
          >
            <CheckSquare size={13} className="shrink-0" />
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

        {/* Highlight Backdrop + Transparent Textarea + Floating Autocomplete Popup */}
        <div ref={editorContainerRef} className="relative flex-1 h-full overflow-hidden">
          <div
            ref={backdropRef}
            className="absolute inset-0 p-4 font-mono text-sm leading-[22.4px] text-slate-300 pointer-events-none overflow-hidden whitespace-pre border-0 m-0 z-0 select-none"
            aria-hidden="true"
          >
            {highlighted}
            {'\n'}
          </div>

          <textarea
            ref={textareaRef}
            value={value}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            onScroll={handleScroll}
            onClick={closeAutocomplete}
            onBlur={() => {
              // Slight delay allows mouse click on autocomplete option before closing
              setTimeout(closeAutocomplete, 150);
            }}
            wrap="off"
            className="absolute inset-0 p-4 bg-transparent border-0 resize-none outline-none text-transparent caret-slate-200 leading-[22.4px] font-mono overflow-auto whitespace-pre z-10 selection:bg-slate-800/80"
            spellCheck={false}
            placeholder="-- Write your SQL query here (start typing or press Ctrl+Space for autocomplete)"
          />

          {/* Live Inline SQL Autocomplete Popup */}
          {suggestions.length > 0 && (
            <div
              style={{ top: `${popupPos.top}px`, left: `${popupPos.left}px` }}
              className="absolute z-30 w-[260px] max-w-[90%] bg-slate-900 border border-slate-700 rounded-lg shadow-2xl overflow-hidden font-sans select-none"
              role="listbox"
              aria-label="SQL Autocomplete Suggestions"
            >
              <div className="max-h-[224px] overflow-y-auto divide-y divide-slate-800/60">
                {suggestions.map((item, idx) => {
                  const isActive = idx === selectedIndex;
                  const badge = KIND_BADGE[item.kind];
                  return (
                    <button
                      key={`${item.kind}-${item.label}-${idx}`}
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        acceptSuggestion(item);
                      }}
                      onMouseEnter={() => setSelectedIndex(idx)}
                      className={`w-full px-2.5 py-1.5 flex items-center justify-between gap-2 text-left text-xs cursor-pointer transition-colors ${
                        isActive
                          ? 'bg-cyan-500/20 text-slate-100'
                          : 'text-slate-300 hover:bg-slate-800/50'
                      }`}
                      role="option"
                      aria-selected={isActive}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded border shrink-0 font-mono ${badge.cls}`}
                        >
                          {badge.short}
                        </span>
                        <span className="font-mono font-semibold truncate">{item.label}</span>
                      </div>
                      {item.detail && (
                        <span className="text-[10px] text-slate-500 truncate max-w-[85px] shrink-0">
                          {item.detail}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
              <div className="px-2.5 py-1 bg-slate-950/80 border-t border-slate-800 text-[9px] text-slate-500 flex items-center justify-between">
                <span>↑↓ move • Tab/Enter insert</span>
                <span>Esc close</span>
              </div>
            </div>
          )}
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
