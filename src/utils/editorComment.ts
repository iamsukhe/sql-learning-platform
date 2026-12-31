/**
 * VS Code-style line comment toggle for textarea-based code editors.
 * Supports single-line cursor and multi-line selections, preserving indentation
 * and keeping the caret / selection cleanly aligned after toggling.
 */
export function toggleLineComment(
  value: string,
  selectionStart: number,
  selectionEnd: number,
  prefix: '--' | '//'
): {
  nextValue: string;
  nextSelectionStart: number;
  nextSelectionEnd: number;
} {
  const escaped = prefix === '--' ? '--' : '\\/\\/';
  const commentedRegex = new RegExp(`^(\\s*)${escaped} ?`);

  // Find the start of the first selected line
  const blockStart = value.lastIndexOf('\n', Math.max(0, selectionStart - 1)) + 1;

  // If selection ends right at col 0 of a subsequent line, don't include that trailing line
  let effectiveEnd = selectionEnd;
  if (selectionEnd > selectionStart && value[selectionEnd - 1] === '\n') {
    effectiveEnd = selectionEnd - 1;
  }

  const nextNewline = value.indexOf('\n', effectiveEnd);
  const blockEnd = nextNewline === -1 ? value.length : nextNewline;

  const block = value.slice(blockStart, blockEnd);
  const lines = block.split('\n');

  const nonEmptyLines = lines.filter((line) => line.trim().length > 0);
  const targetLines = nonEmptyLines.length > 0 ? nonEmptyLines : lines;
  const allCommented = targetLines.every((line) => commentedRegex.test(line));

  let firstLineDelta = 0;
  let totalDelta = 0;

  let transformedLines: string[];

  if (allCommented) {
    transformedLines = lines.map((line, idx) => {
      if (!commentedRegex.test(line)) return line;
      const replaced = line.replace(commentedRegex, '$1');
      const delta = replaced.length - line.length;
      if (idx === 0) firstLineDelta = delta;
      totalDelta += delta;
      return replaced;
    });
  } else {
    // Use minimum indentation among non-empty lines (or current line's indent if single empty line)
    const minIndent =
      nonEmptyLines.length > 0
        ? Math.min(...nonEmptyLines.map((l) => l.match(/^\s*/)?.[0].length ?? 0))
        : (lines[0].match(/^\s*/)?.[0].length ?? 0);

    transformedLines = lines.map((line, idx) => {
      if (lines.length > 1 && line.trim().length === 0) return line;
      const indent = line.slice(0, minIndent);
      const rest = line.slice(minIndent);
      const replaced = `${indent}${prefix} ${rest}`;
      const delta = replaced.length - line.length;
      if (idx === 0) firstLineDelta = delta;
      totalDelta += delta;
      return replaced;
    });
  }

  const nextBlock = transformedLines.join('\n');
  const nextValue = value.slice(0, blockStart) + nextBlock + value.slice(blockEnd);

  const isCollapsed = selectionStart === selectionEnd;
  const nextSelectionStart = Math.max(blockStart, selectionStart + firstLineDelta);
  const nextSelectionEnd = isCollapsed
    ? nextSelectionStart
    : Math.max(nextSelectionStart, selectionEnd + totalDelta);

  return {
    nextValue,
    nextSelectionStart,
    nextSelectionEnd,
  };
}
