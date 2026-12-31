'use client';

import React, { useMemo } from 'react';
import ErdViewer from './ErdViewer';
import SystemDesignDiagram, { SdDiagramType } from './SystemDesignDiagram';

export function parseInlineCode(text: string): React.ReactNode[] {
  const parts = text.split(
    /(\[[^\]]+\]\(https?:\/\/[^)]+\)|\*\*`[^`]+`\*\*|`[^`]+`|\*\*(?:[^*]|\*(?!\*))+?\*\*|\$[^$0-9][^$]*?\$|\*[^*\s][^*]*?\*|(?<!\w)_[^_\s][^_]*?_(?!\w))/
  );
  return parts.map((part, idx) => {
    if (!part) return null;
    if (part.startsWith('[') && part.includes('](') && part.endsWith(')')) {
      const m = part.match(/^\[([^\]]+)\]\((https?:\/\/[^)]+)\)$/);
      if (m) {
        return (
          <a
            key={idx}
            href={m[2]}
            target="_blank"
            rel="noopener noreferrer"
            className="text-cyan-400 hover:underline font-semibold"
          >
            {m[1]}
          </a>
        );
      }
    }
    if (part.startsWith('**`') && part.endsWith('`**') && part.length > 6) {
      return (
        <code
          key={idx}
          className="bg-slate-950 border border-slate-800 text-cyan-400 px-1.5 py-0.5 rounded font-mono text-[11px] font-bold whitespace-nowrap"
        >
          {part.slice(3, -3)}
        </code>
      );
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={idx}
          className="bg-slate-950 border border-slate-800 text-cyan-400 px-1.5 py-0.5 rounded font-mono text-[11px] font-semibold whitespace-nowrap"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-bold text-slate-200">
          {parseInlineCode(part.slice(2, -2))}
        </strong>
      );
    }
    if (part.startsWith('$') && part.endsWith('$') && part.length > 2) {
      const mathContent = part.slice(1, -1);
      const formatted = mathContent
        .replace(/\\rightarrow/g, '→')
        .replace(/\\cap/g, '∩')
        .replace(/\\emptyset/g, '∅')
        .replace(/\\subseteq/g, '⊆')
        .replace(/\\log/g, 'log')
        .replace(/\\/g, '');
      return (
        <span
          key={idx}
          className="font-serif italic text-cyan-300 font-semibold px-1 py-0.5 bg-slate-950/60 border border-slate-900 rounded mx-0.5 text-xs whitespace-nowrap"
        >
          {formatted}
        </span>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && !part.startsWith('**') && part.length > 2) {
      return (
        <em key={idx} className="italic text-slate-300 font-medium">
          {part.slice(1, -1)}
        </em>
      );
    }
    if (part.startsWith('_') && part.endsWith('_') && !part.startsWith('__') && part.length > 2) {
      return (
        <em key={idx} className="italic text-slate-300 font-medium">
          {part.slice(1, -1)}
        </em>
      );
    }
    return part;
  });
}

function renderMarkdownNodes(desc: string): React.ReactNode[] {
  const lines = desc.split('\n');
  const elements: React.ReactNode[] = [];
  let currentTableHeaders: string[] | null = null;
  let currentTableRows: string[][] = [];
  let isInsideTable = false;
  let isInsideCodeBlock = false;
  let codeBlockContent: string[] = [];
  let codeBlockLang = '';
  let isInsideDetails = false;
  let detailsContentLines: string[] = [];
  let detailsSummary = '';

  const renderAccumulatedTable = (key: string | number) => {
    if (!isInsideTable) return null;
    isInsideTable = false;
    const headers = currentTableHeaders;
    const rows = currentTableRows;
    currentTableHeaders = null;
    currentTableRows = [];

    return (
      <div key={key} className="overflow-x-auto border border-slate-800 rounded my-4 max-w-full">
        <table className="w-full border-collapse text-sm text-left">
          {headers && (
            <thead>
              <tr className="bg-slate-950/60 border-b border-slate-800">
                {headers.map((h, i) => (
                  <th key={i} className="text-cyan-400 p-2.5 font-semibold font-sans">
                    {parseInlineCode(h)}
                  </th>
                ))}
              </tr>
            </thead>
          )}
          <tbody>
            {rows.map((row, rIdx) => (
              <tr
                key={rIdx}
                className="hover:bg-slate-800/10 border-b border-slate-900/60 last:border-b-0"
              >
                {row.map((val, cIdx) => (
                  <td key={cIdx} className="p-2.5 text-slate-300 leading-relaxed font-sans">
                    {parseInlineCode(val)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();

    if (trimmed.startsWith('```')) {
      if (isInsideTable) {
        elements.push(renderAccumulatedTable(`table-pre-code-${i}`));
      }

      if (isInsideCodeBlock) {
        isInsideCodeBlock = false;
        if (codeBlockLang.startsWith('erd-')) {
          const erdType = codeBlockLang.slice(4) as
            | 'basic'
            | 'strong-weak'
            | 'attributes'
            | 'relationships'
            | 'symbols'
            | 'specialization'
            | 'generalization'
            | 'aggregation';
          elements.push(<ErdViewer key={`erd-${i}`} type={erdType} />);
        } else if (codeBlockLang.startsWith('sd-')) {
          const sdType = codeBlockLang.slice(3) as SdDiagramType;
          elements.push(<SystemDesignDiagram key={`sd-${i}`} type={sdType} />);
        } else {
          const codeText = codeBlockContent.join('\n');
          elements.push(
            <pre
              key={`code-${i}`}
              className="bg-slate-950/80 border border-slate-800/80 rounded-lg p-4 font-mono text-xs sm:text-sm text-cyan-400 my-4 overflow-x-auto select-text leading-relaxed"
            >
              <code>{codeText}</code>
            </pre>
          );
        }
        codeBlockContent = [];
        codeBlockLang = '';
      } else {
        isInsideCodeBlock = true;
        codeBlockLang = trimmed.slice(3).trim();
      }
      continue;
    }

    if (isInsideCodeBlock) {
      codeBlockContent.push(line);
      continue;
    }

    if (trimmed.match(/^<details\b[^>]*>/i)) {
      isInsideDetails = true;
      detailsContentLines = [];
      detailsSummary = '';
      continue;
    }

    if (isInsideDetails) {
      const summaryMatch = trimmed.match(/^<summary\b[^>]*>(.*?)<\/summary>/i);
      if (summaryMatch) {
        detailsSummary = summaryMatch[1];
        continue;
      }
      if (trimmed.match(/^<\/details>/i)) {
        isInsideDetails = false;
        const subElements = renderMarkdownNodes(detailsContentLines.join('\n'));
        elements.push(
          <details
            key={`details-${i}`}
            className="bg-slate-950/40 border border-slate-800/80 rounded-lg p-3.5 my-4 select-text group"
          >
            <summary className="font-semibold text-xs text-cyan-400 cursor-pointer select-none hover:text-cyan-300 transition-colors list-none [&::-webkit-details-marker]:hidden flex items-center gap-1.5 outline-none">
              <span className="text-[9px] text-slate-500 group-open:rotate-90 transition-transform duration-200">
                ▶
              </span>
              <span>{detailsSummary || 'Reveal Answer'}</span>
            </summary>
            <div className="mt-3.5 pl-3.5 border-l-2 border-slate-800/80 text-sm text-slate-300 leading-relaxed flex flex-col gap-2.5">
              {subElements}
            </div>
          </details>
        );
        continue;
      }
      detailsContentLines.push(line);
      continue;
    }

    if (trimmed.startsWith('|')) {
      isInsideTable = true;
      if (trimmed.includes(':---') || trimmed.match(/^\|[\s:|\-]+$/)) {
        continue;
      }
      const cells = line.split(/(?<!\\)\|/).map((c) => c.trim().replace(/\\\|/g, '|'));
      if (cells[0] === '') cells.shift();
      if (cells[cells.length - 1] === '') cells.pop();

      if (!currentTableHeaders) {
        currentTableHeaders = cells;
      } else {
        currentTableRows.push(cells);
      }
    } else {
      if (isInsideTable) {
        elements.push(renderAccumulatedTable(`table-${i}`));
      }

      if (trimmed === '') {
        elements.push(<div key={i} className="h-2.5" />);
        continue;
      }

      if (trimmed === '---' || trimmed === '***') {
        elements.push(<hr key={i} className="my-5 border-slate-800" />);
        continue;
      }

      // Markdown Image: ![alt](src "optional title")
      const imgMatch = trimmed.match(/^!\[([^\]]*)\]\(([^\s")]+)(?:\s+"([^"]*)")?\)$/);
      if (imgMatch) {
        const [, alt, src, title] = imgMatch;
        elements.push(
          <figure
            key={`img-${i}`}
            className="my-4 p-3 rounded-xl border border-slate-800 bg-slate-950/60 flex flex-col items-center gap-2 shadow-md"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={src}
              alt={alt || title || 'Diagram'}
              title={title || alt}
              loading="lazy"
              className="max-w-full h-auto rounded-lg border border-slate-800/70 bg-white"
            />
            {(alt || title) && (
              <figcaption className="text-[11px] text-slate-400 font-sans text-center">
                {alt || title}
              </figcaption>
            )}
          </figure>
        );
        continue;
      }

      // Blockquote: > quote text
      if (trimmed.startsWith('> ')) {
        elements.push(
          <blockquote
            key={`bq-${i}`}
            className="my-3 pl-3.5 py-2 pr-3 border-l-3 border-cyan-500 bg-cyan-950/30 rounded-r-lg text-slate-300 text-sm italic leading-relaxed"
          >
            {parseInlineCode(trimmed.slice(2).trim())}
          </blockquote>
        );
        continue;
      }

      if (trimmed.startsWith('#### ')) {
        elements.push(
          <h5 key={i} className="mt-4 mb-2 text-slate-200 text-sm font-semibold tracking-wide pb-0.5">
            {parseInlineCode(trimmed.slice(5))}
          </h5>
        );
      } else if (trimmed.startsWith('### ')) {
        elements.push(
          <h4
            key={i}
            className="mt-5 mb-2.5 text-slate-200 text-base font-semibold tracking-wide border-b border-slate-800/40 pb-1"
          >
            {parseInlineCode(trimmed.slice(4))}
          </h4>
        );
      } else if (trimmed.startsWith('## ')) {
        elements.push(
          <h3
            key={i}
            className="mt-6 mb-3 text-slate-100 text-lg font-bold tracking-tight border-b border-slate-800 pb-1.5"
          >
            {parseInlineCode(trimmed.slice(3))}
          </h3>
        );
      } else if (trimmed.startsWith('# ')) {
        elements.push(
          <h2
            key={i}
            className="mt-8 mb-4 text-slate-100 text-xl font-extrabold tracking-tight border-b border-slate-800 pb-2"
          >
            {parseInlineCode(trimmed.slice(2))}
          </h2>
        );
      } else if (trimmed.startsWith('**') && trimmed.endsWith('**') && trimmed.length > 4) {
        elements.push(
          <h4
            key={i}
            className="mt-4 mb-2 text-sm font-semibold uppercase tracking-wider text-cyan-400"
          >
            {parseInlineCode(trimmed.slice(2, -2))}
          </h4>
        );
      } else if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
        const leadingSpaces = line.length - line.trimStart().length;
        const nestedMargin = leadingSpaces >= 4 ? 'ml-10' : leadingSpaces >= 2 ? 'ml-7' : 'ml-4';
        elements.push(
          <li key={i} className={`${nestedMargin} mb-1.5 text-slate-400 text-sm list-disc leading-relaxed pl-1.5`}>
            {parseInlineCode(trimmed.slice(2).trim())}
          </li>
        );
      } else if (trimmed.match(/^\d+\.\s/)) {
        const match = trimmed.match(/^(\d+)\.\s(.*)/);
        const num = match ? match[1] : '1';
        const content = match ? match[2] : trimmed;
        elements.push(
          <div key={i} className="ml-2 mb-2 text-slate-400 text-sm leading-relaxed flex items-start gap-2">
            <span className="text-cyan-500 font-semibold font-mono">{num}.</span>
            <span className="flex-1">{parseInlineCode(content)}</span>
          </div>
        );
      } else if (trimmed.match(/^[a-zA-Z]\.\s/)) {
        const match = trimmed.match(/^([a-zA-Z])\.\s(.*)/);
        const char = match ? match[1] : 'a';
        const content = match ? match[2] : trimmed;
        elements.push(
          <div key={i} className="ml-6 mb-1.5 text-slate-400 text-sm leading-relaxed flex items-start gap-2">
            <span className="text-slate-500 font-semibold font-mono">{char}.</span>
            <span className="flex-1">{parseInlineCode(content)}</span>
          </div>
        );
      } else if (trimmed.match(/^[ivxIVX]+\.\s/)) {
        const match = trimmed.match(/^([ivxIVX]+)\.\s(.*)/);
        const roman = match ? match[1] : 'i';
        const content = match ? match[2] : trimmed;
        elements.push(
          <div key={i} className="ml-10 mb-1.5 text-slate-500 text-sm leading-relaxed flex items-start gap-2">
            <span className="text-slate-600 font-mono">{roman}.</span>
            <span className="flex-1">{parseInlineCode(content)}</span>
          </div>
        );
      } else {
        elements.push(
          <p key={i} className="mb-3 text-slate-400 text-sm leading-relaxed">
            {parseInlineCode(trimmed)}
          </p>
        );
      }
    }
  }

  if (isInsideTable) {
    elements.push(renderAccumulatedTable('table-end'));
  }

  if (isInsideCodeBlock && codeBlockContent.length > 0) {
    elements.push(
      <pre
        key="code-end"
        className="bg-slate-950/80 border border-slate-800/80 rounded-lg p-4 font-mono text-xs sm:text-sm text-cyan-400 my-4 overflow-x-auto select-text leading-relaxed"
      >
        <code>{codeBlockContent.join('\n')}</code>
      </pre>
    );
  }

  return elements;
}

interface MarkdownRendererProps {
  content: string;
}

const MarkdownRenderer = React.memo(function MarkdownRenderer({ content }: MarkdownRendererProps) {
  const rendered = useMemo(() => renderMarkdownNodes(content), [content]);
  return <div className="max-w-[72ch] leading-[1.72]">{rendered}</div>;
});

export default MarkdownRenderer;
