'use client';

import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  Play,
  Square,
  RotateCcw,
  Trash2,
  Terminal,
  BookOpen,
  HelpCircle,
  Code2,
  CheckCircle2,
  ArrowRight,
  Clock,
  ExternalLink,
  Copy,
  Check,
  AlertCircle,
  Info,
  AlertTriangle,
} from 'lucide-react';
import { JsLesson } from '../data/javascript';
import { jsPlaygroundsByEpisode, JsPlaygroundExample } from '../data/javascriptPlaygrounds';
import { parseInlineCode } from './MarkdownRenderer';
import { toggleLineComment } from '../utils/editorComment';

type LogLevel = 'log' | 'info' | 'warn' | 'error' | 'table';

interface ConsoleEntry {
  id: number;
  level: LogLevel;
  args: string[];
  elapsedMs: number;
}

interface JsPlaygroundProps {
  lesson: JsLesson;
  isSolved: boolean;
  hasNext: boolean;
  onMarkSolved: (id: string) => void;
  onUnmarkSolved: (id: string) => void;
  onNextLesson: () => void;
}

const JS_KEYWORDS = new Set([
  'var', 'let', 'const', 'function', 'return', 'if', 'else', 'for', 'while', 'do',
  'switch', 'case', 'break', 'continue', 'default', 'try', 'catch', 'finally', 'throw',
  'new', 'this', 'super', 'class', 'extends', 'typeof', 'instanceof', 'in', 'of',
  'async', 'await', 'yield', 'void', 'delete', 'true', 'false', 'null', 'undefined',
  'import', 'export', 'from', 'debugger',
]);

const JS_BUILTINS = new Set([
  'console', 'window', 'document', 'Promise', 'setTimeout', 'clearTimeout',
  'setInterval', 'clearInterval', 'queueMicrotask', 'Math', 'Date', 'Array',
  'Object', 'String', 'Number', 'Boolean', 'Error', 'TypeError', 'ReferenceError',
  'SyntaxError', 'JSON', 'Map', 'Set', 'Symbol', 'performance', 'fetch',
]);

// Single-line quotes prevent unclosed strings from bleeding green across lines
const JS_TOKEN_REGEX =
  /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|`(?:\\[\s\S]|[^`])*`|'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|\b[a-zA-Z_$][a-zA-Z0-9_$]*\b|\b\d+(?:\.\d+)?\b|[^\s\w]+|\s+)/g;

function highlightJs(code: string): React.ReactNode[] {
  const tokens = code.match(JS_TOKEN_REGEX) || [code];
  return tokens.map((token, idx) => {
    if (token.startsWith('//') || token.startsWith('/*')) {
      return (
        <span key={idx} className="text-slate-500 italic">
          {token}
        </span>
      );
    }
    if (
      (token.startsWith("'") && token.endsWith("'")) ||
      (token.startsWith('"') && token.endsWith('"')) ||
      (token.startsWith('`') && token.endsWith('`'))
    ) {
      return (
        <span key={idx} className="text-emerald-400">
          {token}
        </span>
      );
    }
    if (JS_KEYWORDS.has(token)) {
      return (
        <span key={idx} className="text-cyan-400 font-bold">
          {token}
        </span>
      );
    }
    if (JS_BUILTINS.has(token)) {
      return (
        <span key={idx} className="text-amber-400 font-semibold">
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
    return (
      <span key={idx} className="text-slate-200">
        {token}
      </span>
    );
  });
}

function buildSandboxSrcDoc(userCode: string, runId: number): string {
  const safeCodeJson = JSON.stringify(userCode).replace(/<\//g, '<\\/');
  return `<!DOCTYPE html>
<html>
<head><meta charset="utf-8" /></head>
<body>
<script>
(function () {
  var RUN_ID = ${runId};
  var START = performance.now();

  function formatVal(val, depth, seen) {
    if (depth === undefined) depth = 0;
    if (!seen) seen = new WeakSet();
    if (val === undefined) return 'undefined';
    if (val === null) return 'null';
    if (typeof val === 'string') return depth === 0 ? val : JSON.stringify(val);
    if (typeof val === 'number') {
      if (Number.isNaN(val)) return 'NaN';
      if (Object.is(val, -0)) return '-0';
      return String(val);
    }
    if (typeof val === 'boolean' || typeof val === 'bigint' || typeof val === 'symbol') {
      return String(val);
    }
    if (typeof val === 'function') {
      var fnName = val.name ? val.name : 'anonymous';
      return 'ƒ ' + fnName + '()';
    }
    if (val instanceof Error) {
      return val.name + ': ' + val.message;
    }
    if (val === window) {
      return 'Window { globalThis }';
    }
    if (typeof Promise !== 'undefined' && val instanceof Promise) {
      return 'Promise { <pending> }';
    }
    if (typeof val === 'object') {
      if (seen.has(val)) return '[Circular]';
      if (depth >= 3) return Array.isArray(val) ? '[Array(' + val.length + ')]' : '{...}';
      seen.add(val);
      if (Array.isArray(val)) {
        if (val.length === 0) return '[]';
        var items = val.map(function (v) { return formatVal(v, depth + 1, seen); });
        var inline = '[' + items.join(', ') + ']';
        if (inline.length <= 72) return inline;
        return '[\\n  ' + items.join(',\\n  ') + '\\n]';
      }
      var keys = Object.keys(val);
      if (keys.length === 0) return '{}';
      var pairs = keys.map(function (k) {
        return k + ': ' + formatVal(val[k], depth + 1, seen);
      });
      var inlineObj = '{ ' + pairs.join(', ') + ' }';
      if (inlineObj.length <= 72) return inlineObj;
      return '{\\n  ' + pairs.join(',\\n  ') + '\\n}';
    }
    return String(val);
  }

  function send(type, payload) {
    try {
      parent.postMessage(
        Object.assign(
          {
            source: 'devquest-js-playground',
            runId: RUN_ID,
            type: type,
            elapsedMs: Math.max(0, Math.round(performance.now() - START)),
          },
          payload || {}
        ),
        '*'
      );
    } catch (e) {}
  }

  ['log', 'info', 'warn', 'error'].forEach(function (level) {
    console[level] = function () {
      var args = [];
      for (var i = 0; i < arguments.length; i++) {
        args.push(formatVal(arguments[i], 0));
      }
      send('console', { level: level, args: args });
    };
  });

  console.table = function (data) {
    send('console', { level: 'table', args: [formatVal(data, 0)] });
  };

  console.clear = function () {
    send('clear', {});
  };

  window.onerror = function (msg, _src, line, _col, err) {
    var text = err && err.name ? err.name + ': ' + err.message : String(msg);
    if (line && typeof line === 'number') {
      text += ' (line ' + line + ')';
    }
    send('console', { level: 'error', args: [text] });
    return true;
  };

  window.addEventListener('unhandledrejection', function (event) {
    var reason = event.reason;
    var text =
      reason instanceof Error
        ? 'Uncaught (in promise) ' + reason.name + ': ' + reason.message
        : 'Uncaught (in promise) ' + formatVal(reason, 0);
    send('console', { level: 'error', args: [text] });
    event.preventDefault();
  });

  try {
    var s = document.createElement('script');
    s.textContent = ${safeCodeJson};
    document.body.appendChild(s);
  } catch (err) {
    send('console', {
      level: 'error',
      args: [err && err.name ? err.name + ': ' + err.message : String(err)],
    });
  } finally {
    send('done', { syncDurationMs: Number((performance.now() - START).toFixed(1)) });
  }
})();
</script>
</body>
</html>`;
}

function getFallbackExample(lesson: JsLesson): JsPlaygroundExample {
  return {
    id: `${lesson.id}-default`,
    label: 'Playground',
    code: `// ${lesson.title}\nconsole.log("Experiment with JavaScript code here!");`,
    summary: `Run and test concepts from ${lesson.title} directly in the browser console.`,
    steps: lesson.takeaways.map((t, idx) => ({
      phase: `Step ${idx + 1}`,
      title: `Key Concept ${idx + 1}`,
      detail: t,
    })),
    expectedLogs: ['Experiment with JavaScript code here!'],
  };
}

export default function JsPlayground({
  lesson,
  isSolved,
  hasNext,
  onMarkSolved,
  onUnmarkSolved,
  onNextLesson,
}: JsPlaygroundProps) {
  const examples = useMemo<JsPlaygroundExample[]>(() => {
    const found = jsPlaygroundsByEpisode[lesson.id];
    return found && found.length > 0 ? found : [getFallbackExample(lesson)];
  }, [lesson]);

  const [selectedExampleIdx, setSelectedExampleIdx] = useState(0);
  const activeExample = examples[selectedExampleIdx] || examples[0];

  // Store user edits keyed by example ID so switching tabs preserves tweaks
  const [editedCodes, setEditedCodes] = useState<Record<string, string>>({});
  const code = editedCodes[activeExample.id] ?? activeExample.code;

  const [bottomTab, setBottomTab] = useState<'console' | 'explanation' | 'selfcheck'>('console');
  const [logs, setLogs] = useState<ConsoleEntry[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [syncDurationMs, setSyncDurationMs] = useState<number | null>(null);
  const [hasRunOnce, setHasRunOnce] = useState(false);
  const [copied, setCopied] = useState(false);
  const [editorSplitPercent, setEditorSplitPercent] = useState(46);

  const [sandboxFrame, setSandboxFrame] = useState<{ runId: number; srcDoc: string } | null>(null);

  const runIdRef = useRef(0);
  const logSeqRef = useRef(0);
  const panelRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const highlightRef = useRef<HTMLPreElement>(null);
  const lineNumbersRef = useRef<HTMLDivElement>(null);

  // Listen for sandboxed iframe console messages
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      const data = event.data;
      if (!data || data.source !== 'devquest-js-playground') return;
      if (data.runId !== runIdRef.current) return;

      if (data.type === 'clear') {
        setLogs([]);
        return;
      }

      if (data.type === 'console') {
        const entry: ConsoleEntry = {
          id: ++logSeqRef.current,
          level: (data.level as LogLevel) || 'log',
          args: Array.isArray(data.args) ? data.args : [String(data.args ?? '')],
          elapsedMs: typeof data.elapsedMs === 'number' ? data.elapsedMs : 0,
        };
        setLogs((prev) => [...prev, entry]);
      } else if (data.type === 'done') {
        setSyncDurationMs(
          typeof data.syncDurationMs === 'number' ? data.syncDurationMs : data.elapsedMs
        );
        setIsRunning(false);
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  const stopExecution = useCallback(() => {
    runIdRef.current += 1;
    setSandboxFrame(null);
    setIsRunning(false);
  }, []);

  const runCode = useCallback(
    (sourceCode?: string) => {
      const codeToRun = sourceCode ?? code;
      const nextRunId = ++runIdRef.current;
      logSeqRef.current = 0;
      setLogs([]);
      setSyncDurationMs(null);
      setIsRunning(true);
      setHasRunOnce(true);
      setBottomTab('console');
      setSandboxFrame({
        runId: nextRunId,
        srcDoc: buildSandboxSrcDoc(codeToRun, nextRunId),
      });
    },
    [code]
  );

  const handleSelectExample = (idx: number) => {
    stopExecution();
    setSelectedExampleIdx(idx);
    setLogs([]);
    setSyncDurationMs(null);
    setHasRunOnce(false);
  };

  const handleCodeChange = (nextVal: string) => {
    setEditedCodes((prev) => ({ ...prev, [activeExample.id]: nextVal }));
  };

  const handleResetCode = () => {
    stopExecution();
    setEditedCodes((prev) => {
      const next = { ...prev };
      delete next[activeExample.id];
      return next;
    });
    setLogs([]);
    setSyncDurationMs(null);
    setHasRunOnce(false);
  };

  const handleCopyCode = () => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleScroll = () => {
    if (!textareaRef.current) return;
    const { scrollTop, scrollLeft } = textareaRef.current;
    if (highlightRef.current) {
      highlightRef.current.scrollTop = scrollTop;
      highlightRef.current.scrollLeft = scrollLeft;
    }
    if (lineNumbersRef.current) {
      lineNumbersRef.current.scrollTop = scrollTop;
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Cmd/Ctrl + / => Toggle JS line comment (// )
    if ((e.metaKey || e.ctrlKey) && !e.altKey && (e.key === '/' || e.code === 'Slash')) {
      e.preventDefault();
      const el = e.currentTarget;
      const { nextValue, nextSelectionStart, nextSelectionEnd } = toggleLineComment(
        code,
        el.selectionStart,
        el.selectionEnd,
        '//'
      );
      handleCodeChange(nextValue);
      requestAnimationFrame(() => {
        el.selectionStart = nextSelectionStart;
        el.selectionEnd = nextSelectionEnd;
      });
      return;
    }
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      runCode();
      return;
    }
    if (e.key === 'Tab') {
      e.preventDefault();
      const el = e.currentTarget;
      const start = el.selectionStart;
      const end = el.selectionEnd;
      const next = code.slice(0, start) + '  ' + code.slice(end);
      handleCodeChange(next);
      requestAnimationFrame(() => {
        el.selectionStart = el.selectionEnd = start + 2;
      });
    }
  };

  const startSplitResize = (e: React.MouseEvent) => {
    e.preventDefault();
    const startY = e.clientY;
    const container = panelRef.current;
    if (!container) return;
    const totalH = container.getBoundingClientRect().height;
    const startPercent = editorSplitPercent;

    const onMove = (moveEvent: MouseEvent) => {
      const deltaY = moveEvent.clientY - startY;
      setEditorSplitPercent(
        Math.max(24, Math.min(72, startPercent + (deltaY / totalH) * 100))
      );
    };
    const onUp = () => {
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
      document.body.classList.remove('select-none', 'cursor-row-resize');
    };
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
    document.body.classList.add('select-none', 'cursor-row-resize');
  };

  const lineCount = Math.max(code.split('\n').length, 8);
  const highlighted = useMemo(() => highlightJs(code), [code]);

  const errorCount = useMemo(
    () => logs.filter((l) => l.level === 'error').length,
    [logs]
  );

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-lg shadow-lg overflow-hidden flex flex-col shrink-0 lg:shrink lg:h-full">
      {/* Hidden Sandboxed JS Execution Frame */}
      {sandboxFrame && (
        <iframe
          key={sandboxFrame.runId}
          title="JavaScript Playground Sandbox"
          sandbox="allow-scripts"
          srcDoc={sandboxFrame.srcDoc}
          className="hidden"
          aria-hidden="true"
        />
      )}

      {/* Playground Header */}
      <div className="flex items-center justify-between px-3.5 py-2.5 bg-slate-950/60 border-b border-slate-800 min-h-[48px] gap-2 flex-wrap">
        <div className="flex items-center gap-2 min-w-0">
          <Code2 size={15} className="text-cyan-400 shrink-0" />
          <span className="font-semibold text-slate-200 text-sm">JS Playground</span>
          <span className="hidden xl:inline text-[10px] text-slate-500 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
            ⌘/Ctrl+/ Comment • ⌘/Ctrl+Enter Run
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleCopyCode}
            className="p-1.5 rounded bg-slate-950 border border-slate-800 text-slate-400 hover:text-slate-100 cursor-pointer transition-colors"
            title="Copy code"
          >
            {copied ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
          </button>
          <button
            type="button"
            onClick={handleResetCode}
            className="px-2 py-1 rounded bg-slate-950 border border-slate-800 text-slate-400 hover:text-slate-100 text-[11px] font-semibold flex items-center gap-1 cursor-pointer transition-colors"
            title="Reset snippet to default example"
          >
            <RotateCcw size={11} />
            <span className="hidden sm:inline">Reset</span>
          </button>
          {sandboxFrame && (
            <button
              type="button"
              onClick={stopExecution}
              className="px-2 py-1 rounded bg-red-950/60 border border-red-500/35 text-red-400 hover:bg-red-600 hover:text-white text-[11px] font-semibold flex items-center gap-1 cursor-pointer transition-colors"
              title="Stop active timers / sandbox"
            >
              <Square size={10} className="fill-current" />
              <span>Stop</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => runCode()}
            className="px-3 py-1 rounded bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-extrabold text-[11px] flex items-center gap-1 cursor-pointer transition-all shadow-sm"
          >
            <Play size={11} className="fill-current" />
            <span>{isRunning ? 'Running...' : 'Run Code'}</span>
          </button>
        </div>
      </div>

      {/* Multi-Example Selector Strip (when episode has > 1 runnable demo) */}
      {examples.length > 1 && (
        <div className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-950/35 border-b border-slate-800 overflow-x-auto">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 shrink-0 mr-1">
            Examples:
          </span>
          {examples.map((ex, idx) => (
            <button
              key={ex.id}
              type="button"
              onClick={() => handleSelectExample(idx)}
              className={`px-2.5 py-1 rounded text-[11px] font-semibold shrink-0 cursor-pointer transition-colors border ${
                idx === selectedExampleIdx
                  ? 'bg-cyan-950/50 border-cyan-500/50 text-cyan-400'
                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              {idx + 1}. {ex.label}
            </button>
          ))}
        </div>
      )}

      {/* Main Vertical Split: Editor (Top) + Console / Explanation / Self-Check (Bottom) */}
      <div
        ref={panelRef}
        className="flex-1 min-h-[460px] lg:min-h-0 flex flex-col overflow-hidden"
      >
        {/* Code Editor Area */}
        <div
          style={{ height: `${editorSplitPercent}%` }}
          className="relative flex bg-slate-950/70 overflow-hidden shrink-0 min-h-[150px]"
        >
          {/* Line Numbers */}
          <div
            ref={lineNumbersRef}
            aria-hidden="true"
            className="w-10 py-3 pr-2.5 text-right font-mono text-[12px] leading-[1.6] text-slate-600 bg-slate-950/90 border-r border-slate-800/80 select-none overflow-hidden shrink-0"
          >
            {Array.from({ length: lineCount }, (_, i) => (
              <div key={i + 1}>{i + 1}</div>
            ))}
          </div>

          {/* Syntax Highlighted Overlay + Editable Textarea */}
          <div className="relative flex-1 overflow-hidden">
            <pre
              ref={highlightRef}
              aria-hidden="true"
              className="absolute inset-0 m-0 p-3 font-mono text-[12.5px] leading-[1.6] whitespace-pre overflow-hidden pointer-events-none select-none"
            >
              {highlighted}
              {'\n'}
            </pre>
            <textarea
              ref={textareaRef}
              value={code}
              onChange={(e) => handleCodeChange(e.target.value)}
              onScroll={handleScroll}
              onKeyDown={handleKeyDown}
              spellCheck={false}
              autoCapitalize="off"
              autoComplete="off"
              autoCorrect="off"
              aria-label="JavaScript Playground Editor"
              className="absolute inset-0 w-full h-full m-0 p-3 font-mono text-[12.5px] leading-[1.6] whitespace-pre bg-transparent text-transparent caret-cyan-400 resize-none outline-none overflow-auto selection:bg-cyan-500/25"
            />
          </div>
        </div>

        {/* Drag Divider */}
        <div
          onMouseDown={startSplitResize}
          className="h-[10px] bg-slate-950/80 border-y border-slate-800 flex items-center justify-center cursor-row-resize group shrink-0 select-none"
          title="Drag to resize editor & console"
        >
          <div className="h-[2px] w-14 rounded-full bg-slate-700 group-hover:bg-cyan-400 transition-colors" />
        </div>

        {/* Bottom Panel: Tabs + Content */}
        <div className="flex-1 min-h-0 flex flex-col overflow-hidden bg-slate-900">
          {/* Bottom Tabs Header */}
          <div className="flex items-center justify-between px-3 py-1.5 bg-slate-950/50 border-b border-slate-800 gap-2 shrink-0">
            <div className="flex items-center gap-1 overflow-x-auto">
              <button
                type="button"
                onClick={() => setBottomTab('console')}
                className={`px-2.5 py-1 rounded text-[11px] font-bold flex items-center gap-1.5 cursor-pointer shrink-0 transition-colors ${
                  bottomTab === 'console'
                    ? 'bg-cyan-500/20 text-cyan-400'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Terminal size={12} />
                <span>Console Logs</span>
                {logs.length > 0 && (
                  <span
                    className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${
                      errorCount > 0
                        ? 'bg-red-950 text-red-400 border border-red-500/30'
                        : 'bg-slate-950 text-cyan-400 border border-cyan-500/30'
                    }`}
                  >
                    {logs.length}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setBottomTab('explanation')}
                className={`px-2.5 py-1 rounded text-[11px] font-bold flex items-center gap-1.5 cursor-pointer shrink-0 transition-colors ${
                  bottomTab === 'explanation'
                    ? 'bg-cyan-500/20 text-cyan-400'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <BookOpen size={12} />
                <span>Step-by-Step ({activeExample.steps.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setBottomTab('selfcheck')}
                className={`px-2.5 py-1 rounded text-[11px] font-bold flex items-center gap-1.5 cursor-pointer shrink-0 transition-colors ${
                  bottomTab === 'selfcheck'
                    ? 'bg-cyan-500/20 text-cyan-400'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <HelpCircle size={12} />
                <span>Self-Check</span>
              </button>
            </div>

            {bottomTab === 'console' && logs.length > 0 && (
              <div className="flex items-center gap-2 shrink-0">
                {syncDurationMs !== null && (
                  <span className="hidden sm:inline text-[10px] font-mono text-slate-500">
                    sync {syncDurationMs}ms
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => setLogs([])}
                  className="p-1 rounded text-slate-500 hover:text-slate-200 cursor-pointer"
                  title="Clear console output"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            )}
          </div>

          {/* Tab Body */}
          <div className="flex-1 overflow-y-auto p-3.5 select-text">
            {bottomTab === 'console' && (
              <div className="flex flex-col gap-3">
                {!hasRunOnce ? (
                  <div className="flex flex-col gap-3">
                    <div className="p-4 rounded-lg bg-slate-950/60 border border-slate-800 flex flex-col items-start gap-2.5">
                      <div className="flex items-center gap-2 text-xs font-bold text-slate-200">
                        <Terminal size={14} className="text-cyan-400" />
                        <span>Ready to execute: {activeExample.label}</span>
                      </div>
                      <p className="text-xs text-slate-400 leading-relaxed">
                        {parseInlineCode(activeExample.summary)}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => runCode()}
                          className="px-3 py-1.5 rounded bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-extrabold text-xs flex items-center gap-1.5 cursor-pointer"
                        >
                          <Play size={11} className="fill-current" />
                          <span>Run Example Now</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setBottomTab('explanation')}
                          className="px-3 py-1.5 rounded bg-slate-900 border border-slate-800 hover:border-cyan-500/40 text-slate-300 hover:text-cyan-400 font-semibold text-xs flex items-center gap-1.5 cursor-pointer"
                        >
                          <BookOpen size={11} />
                          <span>Read Step-by-Step Trace</span>
                        </button>
                      </div>
                    </div>

                    {/* Preview of expected console logs */}
                    {activeExample.expectedLogs.length > 0 && (
                      <div className="p-3 rounded-lg bg-slate-950/40 border border-slate-800/80">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                          Expected Console Output Preview
                        </div>
                        <div className="flex flex-col gap-1 font-mono text-[11.5px] text-slate-400">
                          {activeExample.expectedLogs.map((line, i) => (
                            <div key={i} className="flex items-start gap-2">
                              <span className="text-slate-600 select-none">&gt;</span>
                              <span className="break-words">{line}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ) : logs.length === 0 ? (
                  <div className="p-4 rounded-lg bg-slate-950/50 border border-slate-800 text-xs text-slate-400 flex items-center gap-2">
                    <Clock size={14} className="text-cyan-400 shrink-0" />
                    <span>
                      {isRunning
                        ? 'Executing script...'
                        : 'Code executed with no console output yet (waiting on async timers or add a console.log()).'}
                    </span>
                  </div>
                ) : (
                  <>
                    {/* Live Console Output Stream */}
                    <div className="rounded-lg bg-slate-950/80 border border-slate-800 overflow-hidden divide-y divide-slate-800/70">
                      {logs.map((entry, idx) => {
                        const rowCls =
                          entry.level === 'error'
                            ? 'bg-red-950/35 text-red-300'
                            : entry.level === 'warn'
                            ? 'bg-amber-950/30 text-amber-300'
                            : entry.level === 'info'
                            ? 'bg-cyan-950/20 text-cyan-200'
                            : 'text-slate-200';

                        const badgeCls =
                          entry.level === 'error'
                            ? 'bg-red-950 text-red-400 border-red-500/40'
                            : entry.level === 'warn'
                            ? 'bg-amber-950 text-amber-400 border-amber-500/40'
                            : entry.level === 'info'
                            ? 'bg-cyan-950 text-cyan-400 border-cyan-500/40'
                            : 'bg-slate-900 text-slate-400 border-slate-700';

                        return (
                          <div
                            key={entry.id}
                            className={`px-3 py-2 flex items-start gap-2 font-mono text-[12px] leading-relaxed ${rowCls}`}
                          >
                            <span className="text-[10px] text-slate-600 w-5 shrink-0 pt-0.5 select-none">
                              #{idx + 1}
                            </span>
                            <span
                              className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded border shrink-0 mt-0.5 flex items-center gap-1 select-none ${badgeCls}`}
                            >
                              {entry.level === 'error' && <AlertCircle size={9} />}
                              {entry.level === 'warn' && <AlertTriangle size={9} />}
                              {entry.level === 'info' && <Info size={9} />}
                              {entry.level}
                            </span>
                            <pre className="m-0 flex-1 whitespace-pre-wrap break-words font-mono text-[12px]">
                              {entry.args.join(' ')}
                            </pre>
                            <span
                              className="text-[10px] text-slate-500 shrink-0 pt-0.5 select-none"
                              title="Elapsed time since Run"
                            >
                              +{entry.elapsedMs}ms
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    {/* Concise Execution Explanation Banner right under the live logs */}
                    <div className="p-3.5 rounded-lg bg-slate-950/50 border border-slate-800 flex flex-col gap-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
                          <BookOpen size={11} />
                          Why This Output Happened
                        </span>
                        <button
                          type="button"
                          onClick={() => setBottomTab('explanation')}
                          className="text-[11px] font-semibold text-cyan-400 hover:underline cursor-pointer"
                        >
                          Full {activeExample.steps.length}-Step Trace →
                        </button>
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        {parseInlineCode(activeExample.summary)}
                      </p>
                    </div>
                  </>
                )}
              </div>
            )}

            {bottomTab === 'explanation' && (
              <div className="flex flex-col gap-3.5">
                <div className="p-3.5 rounded-lg bg-cyan-950/20 border border-cyan-500/25">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-cyan-400 mb-1">
                    Execution Overview — {activeExample.label}
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {parseInlineCode(activeExample.summary)}
                  </p>
                </div>

                {/* Phase-by-Phase Execution Steps */}
                <div className="flex flex-col gap-2.5">
                  {activeExample.steps.map((step, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-lg bg-slate-950/55 border border-slate-800 flex flex-col gap-1.5"
                    >
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="w-5 h-5 rounded-full bg-cyan-950 border border-cyan-500/40 text-cyan-400 text-[10px] font-extrabold flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-amber-400">
                          {step.phase}
                        </span>
                        <span className="text-xs font-bold text-slate-200">{step.title}</span>
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed pl-7">
                        {parseInlineCode(step.detail)}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Expected Logs Box */}
                {activeExample.expectedLogs.length > 0 && (
                  <div className="p-3 rounded-lg bg-slate-950/60 border border-slate-800">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                        Expected Console Output
                      </span>
                      <button
                        type="button"
                        onClick={() => runCode()}
                        className="text-[10px] font-bold text-cyan-400 hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <Play size={10} className="fill-current" />
                        Run Live
                      </button>
                    </div>
                    <div className="flex flex-col gap-1 font-mono text-[11.5px] text-slate-300">
                      {activeExample.expectedLogs.map((line, idx) => (
                        <div key={idx} className="flex items-start gap-2">
                          <span className="text-emerald-500 select-none">&gt;</span>
                          <span className="break-words">{line}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {bottomTab === 'selfcheck' && (
              <div className="flex flex-col gap-4">
                {lesson.youtubeUrl && (
                  <a
                    href={lesson.youtubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-3 rounded-lg bg-slate-950/60 border border-slate-800 hover:border-cyan-500/40 flex items-center justify-between gap-2 text-xs font-semibold text-slate-200 hover:text-cyan-400 transition-colors"
                  >
                    <span className="flex items-center gap-2">
                      <Play size={13} className="text-cyan-400 fill-current" />
                      <span>Watch Original YouTube Lecture</span>
                    </span>
                    <ExternalLink size={13} className="shrink-0" />
                  </a>
                )}

                <div className="p-4 bg-slate-950/40 border border-slate-800 rounded-lg">
                  <h4 className="text-[10px] font-bold uppercase tracking-wider text-cyan-400 mb-2.5 flex items-center gap-1.5">
                    <HelpCircle size={12} className="text-cyan-400" />
                    Interview Self-Check Questions
                  </h4>
                  <ul className="flex flex-col gap-2.5">
                    {lesson.selfCheck.map((q, idx) => (
                      <li
                        key={idx}
                        className="text-xs text-slate-300 leading-relaxed flex items-start gap-2 font-medium"
                      >
                        <span className="text-cyan-500 font-bold mt-0.5">?</span>
                        <span>{parseInlineCode(q)}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="text-[11px] text-slate-500 flex items-center gap-1.5">
                  <Clock size={12} className="text-cyan-400" />
                  <span>Estimated study time: ~{lesson.estimatedMinutes} minutes</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Sticky Episode Completion Footer */}
      <div className="px-3.5 py-2.5 bg-slate-950/60 border-t border-slate-800 flex items-center justify-between gap-2 shrink-0 select-none">
        {isSolved ? (
          <>
            <div className="flex items-center gap-2 text-xs text-emerald-400 font-semibold min-w-0">
              <CheckCircle2 size={15} className="shrink-0" />
              <span className="truncate">Episode Completed</span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onUnmarkSolved(lesson.id)}
                className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 hover:text-red-400 text-slate-300 rounded font-semibold text-[11px] cursor-pointer transition-colors"
              >
                Mark Incomplete
              </button>
              {hasNext && (
                <button
                  type="button"
                  onClick={onNextLesson}
                  className="px-3 py-1.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 rounded font-extrabold text-[11px] flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <span>Next Episode</span>
                  <ArrowRight size={13} />
                </button>
              )}
            </div>
          </>
        ) : (
          <>
            <span className="text-[11px] text-slate-400 flex items-center gap-1.5">
              <Clock size={12} className="text-cyan-400" />
              <span>~{lesson.estimatedMinutes} min</span>
            </span>
            <button
              type="button"
              onClick={() => onMarkSolved(lesson.id)}
              className="px-3.5 py-1.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 rounded font-extrabold text-xs flex items-center gap-1.5 cursor-pointer transition-all"
            >
              <CheckCircle2 size={13} />
              <span>Mark Episode Completed</span>
            </button>
          </>
        )}
      </div>
    </div>
  );
}
