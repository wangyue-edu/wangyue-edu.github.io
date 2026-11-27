import React, { useState, useMemo } from 'react';
import { EDITION_RULES, EditionRule } from '../data/rules';
import {
  computeLineDiff,
  buildContextHunks,
  buildSplitRows,
  DiffLine,
} from '../utils/textDiff';
import {
  FileText,
  GitCompare,
  ArrowLeftRight,
  Copy,
  Check,
  Columns2,
  AlignJustify,
  Filter,
  ChevronRight,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

// Reverse chronological order: 2026 -> 2016
const RULES_DESC: EditionRule[] = [...EDITION_RULES].reverse();

const renderLineContent = (line: DiffLine) => {
  if (!line.segments || line.segments.length === 0) {
    return <span>{line.text || '\u00A0'}</span>;
  }
  const highlightClass =
    line.type === 'added'
      ? 'bg-emerald-200/90 text-emerald-950 rounded-xs px-0.5 font-medium'
      : 'bg-rose-200/90 text-rose-950 rounded-xs px-0.5 font-medium';

  return (
    <>
      {line.segments.map((seg, i) =>
        seg.changed ? (
          <mark key={i} className={highlightClass}>
            {seg.text}
          </mark>
        ) : (
          <span key={i}>{seg.text}</span>
        )
      )}
    </>
  );
};

export const RulesArchiveDiff: React.FC = () => {
  const [expanded, setExpanded] = useState<boolean>(false);
  const [mode, setMode] = useState<'single' | 'diff'>('single');
  const [selectedYear, setSelectedYear] = useState<string>(RULES_DESC[0].year);
  const [baseYear, setBaseYear] = useState<string>('2025');
  const [targetYear, setTargetYear] = useState<string>('2026');
  const [onlyChanges, setOnlyChanges] = useState<boolean>(false);
  const [layout, setLayout] = useState<'unified' | 'split'>('unified');
  const [copied, setCopied] = useState<boolean>(false);

  const currentRule: EditionRule = useMemo(
    () => RULES_DESC.find((r) => r.year === selectedYear) || RULES_DESC[0],
    [selectedYear]
  );

  // Previous chronological edition (older year is next item in RULES_DESC)
  const prevRule: EditionRule | undefined = useMemo(() => {
    const idx = RULES_DESC.findIndex((r) => r.year === selectedYear);
    return idx >= 0 && idx < RULES_DESC.length - 1 ? RULES_DESC[idx + 1] : undefined;
  }, [selectedYear]);

  const baseRule: EditionRule = useMemo(
    () => RULES_DESC.find((r) => r.year === baseYear) || RULES_DESC[1],
    [baseYear]
  );

  const targetRule: EditionRule = useMemo(
    () => RULES_DESC.find((r) => r.year === targetYear) || RULES_DESC[0],
    [targetYear]
  );

  const diffResult = useMemo(
    () => computeLineDiff(baseRule.fullText, targetRule.fullText),
    [baseRule, targetRule]
  );

  const unifiedItems = useMemo(() => {
    if (onlyChanges) {
      return buildContextHunks(diffResult.lines, 2);
    }
    return diffResult.lines.map((line) => ({ kind: 'line' as const, line }));
  }, [diffResult.lines, onlyChanges]);

  const splitRows = useMemo(() => {
    if (!onlyChanges) {
      return buildSplitRows(diffResult.lines).map((row) => ({ kind: 'row' as const, row }));
    }
    const hunks = buildContextHunks(diffResult.lines, 2);
    const out: (
      | { kind: 'row'; row: ReturnType<typeof buildSplitRows>[number] }
      | { kind: 'separator'; hiddenCount: number }
    )[] = [];
    let buffer: DiffLine[] = [];
    const flush = () => {
      if (buffer.length > 0) {
        for (const row of buildSplitRows(buffer)) {
          out.push({ kind: 'row', row });
        }
        buffer = [];
      }
    };
    for (const item of hunks) {
      if (item.kind === 'separator') {
        flush();
        out.push(item);
      } else {
        buffer.push(item.line);
      }
    }
    flush();
    return out;
  }, [diffResult.lines, onlyChanges]);

  const handleCopy = () => {
    navigator.clipboard.writeText(currentRule.fullText);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleSwapYears = () => {
    setBaseYear(targetYear);
    setTargetYear(baseYear);
  };

  const openDiffWith = (from: string, to: string) => {
    setBaseYear(from);
    setTargetYear(to);
    setMode('diff');
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
      {/* Collapsible Header Bar */}
      <button
        type="button"
        onClick={() => setExpanded(!expanded)}
        className="w-full px-6 py-5 flex items-center justify-between gap-4 text-left hover:bg-slate-50/80 transition-colors cursor-pointer"
      >
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-blue-700 font-serif font-bold text-lg">
            <GitCompare className="w-5 h-5 shrink-0" />
            <span>历届评选细则全文查阅与跨届对比（2026–2016）</span>
          </div>
          <p className="text-xs text-slate-500 font-serif">
            按时间倒序收录历届官方细则（仅保留评选标准、AI相关与报告形式），支持任意两届 Git Diff 差异对比。
          </p>
        </div>

        <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200 shrink-0">
          <span>{expanded ? '收起' : '展开查看'}</span>
          {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </span>
      </button>

      {/* Collapsible Content */}
      {expanded && (
        <div className="border-t border-slate-200 p-6 space-y-6 bg-slate-50/30">
          {/* Mode Switcher */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200">
              <button
                type="button"
                onClick={() => setMode('single')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  mode === 'single'
                    ? 'bg-white text-blue-700 shadow-xs border border-slate-200/80'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>按届查看</span>
              </button>
              <button
                type="button"
                onClick={() => setMode('diff')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  mode === 'diff'
                    ? 'bg-white text-blue-700 shadow-xs border border-slate-200/80'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <GitCompare className="w-3.5 h-3.5" />
                <span>跨届对比 (Diff)</span>
              </button>
            </div>

            {mode === 'single' && (
              <div className="flex flex-wrap items-center gap-2">
                {prevRule && (
                  <button
                    type="button"
                    onClick={() => openDiffWith(prevRule.year, currentRule.year)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 transition-colors cursor-pointer"
                  >
                    <GitCompare className="w-3.5 h-3.5" />
                    <span>与 {prevRule.year} 届对比</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                )}
                {currentRule.year !== '2026' && (
                  <button
                    type="button"
                    onClick={() => openDiffWith(currentRule.year, '2026')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white text-slate-700 hover:bg-slate-100 border border-slate-200 transition-colors cursor-pointer"
                  >
                    <GitCompare className="w-3.5 h-3.5" />
                    <span>与 2026 届对比</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white text-slate-600 hover:text-slate-900 border border-slate-200 transition-colors cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span className="text-emerald-700">已复制</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>复制文本</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>

          {/* ================= SINGLE YEAR MODE ================= */}
          {mode === 'single' && (
            <div className="space-y-5">
              {/* Year Selector Bar (Reverse Chronological: 2026 -> 2016) */}
              <div className="flex flex-wrap items-center gap-2">
                {RULES_DESC.map((rule) => {
                  const active = rule.year === selectedYear;
                  return (
                    <button
                      key={rule.year}
                      type="button"
                      onClick={() => setSelectedYear(rule.year)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition-all cursor-pointer border ${
                        active
                          ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                          : 'bg-white text-slate-600 border-slate-200 hover:border-blue-300 hover:text-blue-700'
                      }`}
                    >
                      {rule.year}（第{rule.editionNumber}届）
                    </button>
                  );
                })}
              </div>

              {/* Structured Sections Content */}
              <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-6">
                {currentRule.sections.map((section) => (
                  <div key={section.key} className="space-y-2.5">
                    <h3 className="font-serif font-bold text-base text-slate-900 border-b border-slate-100 pb-2">
                      {section.title}
                    </h3>
                    <div className="space-y-1.5 text-xs sm:text-sm text-slate-700 leading-relaxed font-sans">
                      {section.lines.map((line, lIdx) => {
                        const isBullet = line.startsWith('- ');
                        const isSubHeading = /^\d+\.\s/.test(line);
                        const isClause = /^\d+\.\d+\s/.test(line);
                        return (
                          <div
                            key={lIdx}
                            className={
                              isSubHeading
                                ? 'pt-2 first:pt-0 font-serif font-bold text-slate-900'
                                : isBullet
                                ? 'pl-4 text-slate-700'
                                : isClause
                                ? 'pt-1 first:pt-0 text-slate-800'
                                : 'text-slate-700'
                            }
                          >
                            {line}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ================= DIFF COMPARE MODE ================= */}
          {mode === 'diff' && (
            <div className="space-y-4">
              {/* Diff Controls Bar */}
              <div className="rounded-xl border border-slate-200 bg-white p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                {/* Year Pickers (Reverse Chronological: 2026 -> 2016) */}
                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-rose-700 font-mono">BASE (-)</span>
                    <select
                      value={baseYear}
                      onChange={(e) => setBaseYear(e.target.value)}
                      className="text-xs font-mono font-semibold text-slate-800 bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 focus:outline-hidden focus:border-blue-500 cursor-pointer"
                    >
                      {RULES_DESC.map((r) => (
                        <option key={r.year} value={r.year}>
                          {r.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    type="button"
                    onClick={handleSwapYears}
                    title="交换对比年份"
                    className="p-1.5 rounded-lg bg-slate-100 hover:bg-blue-50 text-slate-600 hover:text-blue-700 border border-slate-200 transition-colors cursor-pointer"
                  >
                    <ArrowLeftRight className="w-4 h-4" />
                  </button>

                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-emerald-700 font-mono">NEW (+)</span>
                    <select
                      value={targetYear}
                      onChange={(e) => setTargetYear(e.target.value)}
                      className="text-xs font-mono font-semibold text-slate-800 bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 focus:outline-hidden focus:border-blue-500 cursor-pointer"
                    >
                      {RULES_DESC.map((r) => (
                        <option key={r.year} value={r.year}>
                          {r.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* View Options */}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setOnlyChanges(!onlyChanges)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                      onlyChanges
                        ? 'bg-blue-50 text-blue-700 border-blue-300 font-semibold'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <Filter className="w-3.5 h-3.5" />
                    <span>{onlyChanges ? '仅看变更行' : '显示全文'}</span>
                  </button>

                  <div className="inline-flex rounded-lg bg-slate-100 p-0.5 border border-slate-200">
                    <button
                      type="button"
                      onClick={() => setLayout('unified')}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium transition-all cursor-pointer ${
                        layout === 'unified'
                          ? 'bg-white text-slate-900 shadow-2xs'
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      <AlignJustify className="w-3.5 h-3.5" />
                      <span>Unified</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setLayout('split')}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium transition-all cursor-pointer ${
                        layout === 'split'
                          ? 'bg-white text-slate-900 shadow-2xs'
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      <Columns2 className="w-3.5 h-3.5" />
                      <span>Split</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Git Diff Window */}
              <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
                {/* Git Header Bar */}
                <div className="px-4 py-2.5 bg-slate-900 text-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                  <div className="flex items-center gap-2 overflow-x-auto">
                    <span className="text-slate-400">diff --git</span>
                    <span className="text-rose-300">a/{baseRule.year}-细则.txt</span>
                    <span className="text-emerald-300">b/{targetRule.year}-细则.txt</span>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-emerald-300 font-semibold">+{diffResult.stats.added}</span>
                    <span className="text-rose-300 font-semibold">-{diffResult.stats.removed}</span>
                    <span className="text-slate-400">={diffResult.stats.unchanged} 未变</span>
                  </div>
                </div>

                {/* Identical notice */}
                {diffResult.stats.added === 0 && diffResult.stats.removed === 0 ? (
                  <div className="p-10 text-center space-y-1.5">
                    <p className="text-sm font-serif font-semibold text-slate-700">
                      {baseRule.label} 与 {targetRule.label} 的细则文本完全一致，无差异变更。
                    </p>
                    <p className="text-xs text-slate-400">请选择其他年份进行对比。</p>
                  </div>
                ) : layout === 'unified' ? (
                  /* Unified Diff View */
                  <div className="overflow-x-auto text-xs leading-relaxed font-sans divide-y divide-slate-100/80">
                    {unifiedItems.map((item, idx) => {
                      if (item.kind === 'separator') {
                        return (
                          <div
                            key={`sep-${idx}`}
                            className="px-4 py-1.5 bg-blue-50/70 text-blue-700 font-mono text-[11px] flex items-center justify-between"
                          >
                            <span>@@ ... 省略 {item.hiddenCount} 行未变更内容 ... @@</span>
                            <button
                              type="button"
                              onClick={() => setOnlyChanges(false)}
                              className="underline hover:text-blue-900 cursor-pointer"
                            >
                              展开全文
                            </button>
                          </div>
                        );
                      }
                      const { line } = item;
                      const isHeader = line.text.startsWith('## ');
                      const rowBg =
                        line.type === 'added'
                          ? 'bg-emerald-50/75 text-emerald-950'
                          : line.type === 'removed'
                          ? 'bg-rose-50/75 text-rose-950'
                          : isHeader
                          ? 'bg-slate-50 text-slate-900 font-semibold'
                          : 'bg-white text-slate-700';

                      const gutterBg =
                        line.type === 'added'
                          ? 'bg-emerald-100/70 text-emerald-700'
                          : line.type === 'removed'
                          ? 'bg-rose-100/70 text-rose-700'
                          : 'bg-slate-50/80 text-slate-400';

                      return (
                        <div key={idx} className={`flex items-stretch ${rowBg}`}>
                          <span
                            className={`w-10 shrink-0 text-right pr-2 py-1.5 font-mono text-[11px] select-none border-r border-slate-200/60 ${gutterBg}`}
                          >
                            {line.oldLineNum ?? ''}
                          </span>
                          <span
                            className={`w-10 shrink-0 text-right pr-2 py-1.5 font-mono text-[11px] select-none border-r border-slate-200/60 ${gutterBg}`}
                          >
                            {line.newLineNum ?? ''}
                          </span>
                          <span
                            className={`w-6 shrink-0 text-center py-1.5 font-mono font-bold select-none ${
                              line.type === 'added'
                                ? 'text-emerald-600'
                                : line.type === 'removed'
                                ? 'text-rose-600'
                                : 'text-slate-300'
                            }`}
                          >
                            {line.type === 'added' ? '+' : line.type === 'removed' ? '-' : ' '}
                          </span>
                          <div className="flex-1 py-1.5 pr-4 whitespace-pre-wrap break-words">
                            {renderLineContent(line)}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  /* Split Side-by-Side Diff View */
                  <div className="overflow-x-auto text-xs leading-relaxed font-sans divide-y divide-slate-100/80">
                    <div className="grid grid-cols-1 md:grid-cols-2 bg-slate-50 border-b border-slate-200 font-mono text-[11px] text-slate-600 font-semibold">
                      <div className="px-3 py-1.5 border-b md:border-b-0 md:border-r border-slate-200">
                        {baseRule.label}（基准版本）
                      </div>
                      <div className="px-3 py-1.5">{targetRule.label}（目标版本）</div>
                    </div>

                    {splitRows.map((item, idx) => {
                      if (item.kind === 'separator') {
                        return (
                          <div
                            key={`sep-${idx}`}
                            className="px-4 py-1.5 bg-blue-50/70 text-blue-700 font-mono text-[11px] flex items-center justify-between"
                          >
                            <span>@@ ... 省略 {item.hiddenCount} 行未变更内容 ... @@</span>
                            <button
                              type="button"
                              onClick={() => setOnlyChanges(false)}
                              className="underline hover:text-blue-900 cursor-pointer"
                            >
                              展开全文
                            </button>
                          </div>
                        );
                      }
                      const { left, right } = item.row;
                      return (
                        <div key={idx} className="grid grid-cols-1 md:grid-cols-2">
                          <div
                            className={`flex items-stretch md:border-r border-slate-200 ${
                              !left
                                ? 'bg-slate-50/70'
                                : left.type === 'removed'
                                ? 'bg-rose-50/75 text-rose-950'
                                : left.text.startsWith('## ')
                                ? 'bg-slate-50 text-slate-900 font-semibold'
                                : 'bg-white text-slate-700'
                            }`}
                          >
                            <span
                              className={`w-9 shrink-0 text-right pr-2 py-1.5 font-mono text-[11px] select-none border-r border-slate-200/60 ${
                                left?.type === 'removed'
                                  ? 'bg-rose-100/70 text-rose-700'
                                  : 'bg-slate-50/80 text-slate-400'
                              }`}
                            >
                              {left?.oldLineNum ?? ''}
                            </span>
                            <span className="w-5 shrink-0 text-center py-1.5 font-mono font-bold select-none text-rose-600">
                              {left?.type === 'removed' ? '-' : ''}
                            </span>
                            <div className="flex-1 py-1.5 pr-3 whitespace-pre-wrap break-words">
                              {left ? renderLineContent(left) : '\u00A0'}
                            </div>
                          </div>

                          <div
                            className={`flex items-stretch ${
                              !right
                                ? 'bg-slate-50/70'
                                : right.type === 'added'
                                ? 'bg-emerald-50/75 text-emerald-950'
                                : right.text.startsWith('## ')
                                ? 'bg-slate-50 text-slate-900 font-semibold'
                                : 'bg-white text-slate-700'
                            }`}
                          >
                            <span
                              className={`w-9 shrink-0 text-right pr-2 py-1.5 font-mono text-[11px] select-none border-r border-slate-200/60 ${
                                right?.type === 'added'
                                  ? 'bg-emerald-100/70 text-emerald-700'
                                  : 'bg-slate-50/80 text-slate-400'
                              }`}
                            >
                              {right?.newLineNum ?? ''}
                            </span>
                            <span className="w-5 shrink-0 text-center py-1.5 font-mono font-bold select-none text-emerald-600">
                              {right?.type === 'added' ? '+' : ''}
                            </span>
                            <div className="flex-1 py-1.5 pr-3 whitespace-pre-wrap break-words">
                              {right ? renderLineContent(right) : '\u00A0'}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
