export interface InlineSegment {
  text: string;
  changed: boolean;
}

export interface DiffLine {
  type: 'context' | 'added' | 'removed';
  oldLineNum?: number;
  newLineNum?: number;
  text: string;
  segments?: InlineSegment[];
}

export interface DiffStats {
  added: number;
  removed: number;
  unchanged: number;
}

export interface SplitDiffRow {
  left?: DiffLine;
  right?: DiffLine;
}

/**
 * Tokenize a string into Chinese characters, English words/numbers, or punctuation
 * for clean inline diff highlighting.
 */
function tokenizeInline(str: string): string[] {
  return str.match(/[A-Za-z0-9_.+-]+|\s+|./gu) || [];
}

/**
 * Compute inline diff segments for a pair of removed/added lines using LCS.
 */
function computeInlineSegments(
  oldText: string,
  newText: string
): { oldSegments: InlineSegment[]; newSegments: InlineSegment[] } {
  const a = tokenizeInline(oldText);
  const b = tokenizeInline(newText);
  const n = a.length;
  const m = b.length;

  // Guard against extremely long lines
  if (n * m > 250000) {
    return {
      oldSegments: [{ text: oldText, changed: true }],
      newSegments: [{ text: newText, changed: true }],
    };
  }

  const dp: Uint16Array[] = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      if (a[i] === b[j]) {
        dp[i][j] = dp[i + 1][j + 1] + 1;
      } else {
        dp[i][j] = dp[i + 1][j] >= dp[i][j + 1] ? dp[i + 1][j] : dp[i][j + 1];
      }
    }
  }

  const oldRaw: InlineSegment[] = [];
  const newRaw: InlineSegment[] = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) {
      oldRaw.push({ text: a[i], changed: false });
      newRaw.push({ text: b[j], changed: false });
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      oldRaw.push({ text: a[i], changed: true });
      i++;
    } else {
      newRaw.push({ text: b[j], changed: true });
      j++;
    }
  }
  while (i < n) {
    oldRaw.push({ text: a[i], changed: true });
    i++;
  }
  while (j < m) {
    newRaw.push({ text: b[j], changed: true });
    j++;
  }

  const merge = (segs: InlineSegment[]): InlineSegment[] => {
    const merged: InlineSegment[] = [];
    for (const s of segs) {
      if (merged.length > 0 && merged[merged.length - 1].changed === s.changed) {
        merged[merged.length - 1].text += s.text;
      } else {
        merged.push({ ...s });
      }
    }
    return merged;
  };

  return {
    oldSegments: merge(oldRaw),
    newSegments: merge(newRaw),
  };
}

/**
 * Compute git-style line-by-line diff with inline change highlights for modified blocks.
 */
export function computeLineDiff(oldText: string, newText: string): {
  lines: DiffLine[];
  stats: DiffStats;
} {
  const oldLines = oldText.split('\n');
  const newLines = newText.split('\n');
  const n = oldLines.length;
  const m = newLines.length;

  const dp: number[][] = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      if (oldLines[i] === newLines[j]) {
        dp[i][j] = dp[i + 1][j + 1] + 1;
      } else {
        dp[i][j] = dp[i + 1][j] >= dp[i][j + 1] ? dp[i + 1][j] : dp[i][j + 1];
      }
    }
  }

  const lines: DiffLine[] = [];
  let i = 0;
  let j = 0;
  let oldNum = 1;
  let newNum = 1;
  let added = 0;
  let removed = 0;
  let unchanged = 0;

  while (i < n && j < m) {
    if (oldLines[i] === newLines[j]) {
      lines.push({
        type: 'context',
        oldLineNum: oldNum++,
        newLineNum: newNum++,
        text: oldLines[i],
      });
      unchanged++;
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      lines.push({
        type: 'removed',
        oldLineNum: oldNum++,
        text: oldLines[i],
      });
      removed++;
      i++;
    } else {
      lines.push({
        type: 'added',
        newLineNum: newNum++,
        text: newLines[j],
      });
      added++;
      j++;
    }
  }

  while (i < n) {
    lines.push({
      type: 'removed',
      oldLineNum: oldNum++,
      text: oldLines[i],
    });
    removed++;
    i++;
  }

  while (j < m) {
    lines.push({
      type: 'added',
      newLineNum: newNum++,
      text: newLines[j],
    });
    added++;
    j++;
  }

  // Pair contiguous removed/added blocks to compute inline highlights
  let idx = 0;
  while (idx < lines.length) {
    if (lines[idx].type === 'removed') {
      const remStart = idx;
      while (idx < lines.length && lines[idx].type === 'removed') idx++;
      const remEnd = idx;
      const addStart = idx;
      while (idx < lines.length && lines[idx].type === 'added') idx++;
      const addEnd = idx;

      const pairCount = Math.min(remEnd - remStart, addEnd - addStart);
      for (let k = 0; k < pairCount; k++) {
        const remLine = lines[remStart + k];
        const addLine = lines[addStart + k];
        const { oldSegments, newSegments } = computeInlineSegments(remLine.text, addLine.text);
        remLine.segments = oldSegments;
        addLine.segments = newSegments;
      }
    } else {
      idx++;
    }
  }

  return {
    lines,
    stats: { added, removed, unchanged },
  };
}

/**
 * Filter diff lines to only show changed hunks with N lines of surrounding context.
 */
export type HunkItem =
  | { kind: 'line'; line: DiffLine }
  | { kind: 'separator'; hiddenCount: number };

export function buildContextHunks(lines: DiffLine[], contextRadius = 2): HunkItem[] {
  const visible = new Array<boolean>(lines.length).fill(false);
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].type !== 'context') {
      const start = Math.max(0, i - contextRadius);
      const end = Math.min(lines.length - 1, i + contextRadius);
      for (let k = start; k <= end; k++) {
        visible[k] = true;
      }
    }
  }

  const result: HunkItem[] = [];
  let hiddenRun = 0;
  for (let i = 0; i < lines.length; i++) {
    if (visible[i]) {
      if (hiddenRun > 0) {
        result.push({ kind: 'separator', hiddenCount: hiddenRun });
        hiddenRun = 0;
      }
      result.push({ kind: 'line', line: lines[i] });
    } else {
      hiddenRun++;
    }
  }
  if (hiddenRun > 0) {
    result.push({ kind: 'separator', hiddenCount: hiddenRun });
  }
  return result;
}

/**
 * Convert unified DiffLine[] into side-by-side SplitDiffRow[] for split diff view.
 */
export function buildSplitRows(lines: DiffLine[]): SplitDiffRow[] {
  const rows: SplitDiffRow[] = [];
  let idx = 0;
  while (idx < lines.length) {
    if (lines[idx].type === 'context') {
      rows.push({ left: lines[idx], right: lines[idx] });
      idx++;
    } else {
      const removed: DiffLine[] = [];
      const added: DiffLine[] = [];
      while (idx < lines.length && lines[idx].type === 'removed') {
        removed.push(lines[idx++]);
      }
      while (idx < lines.length && lines[idx].type === 'added') {
        added.push(lines[idx++]);
      }
      const maxLen = Math.max(removed.length, added.length);
      for (let k = 0; k < maxLen; k++) {
        rows.push({
          left: removed[k],
          right: added[k],
        });
      }
    }
  }
  return rows;
}
