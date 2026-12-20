import React, { useState, useMemo } from 'react';
import { SCORING_RUBRICS_DESC, YearlyScoringRubric } from '../data/scoringRubrics';
import {
  computeLineDiff,
  buildContextHunks,
  buildSplitRows,
  DiffLine,
} from '../utils/textDiff';
import {
  Scale,
  Info,
  FileText,
  GitCompare,
  ArrowLeftRight,
  AlignJustify,
  Columns2,
  Filter,
  ChevronRight,
} from 'lucide-react';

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

export const ScoringRubricSection: React.FC = () => {
  const [mode, setMode] = useState<'single' | 'diff'>('single');
  const [selectedYear, setSelectedYear] = useState<string>(SCORING_RUBRICS_DESC[0].year);
  const [baseYear, setBaseYear] = useState<string>('2025');
  const [targetYear, setTargetYear] = useState<string>('2026');
  const [onlyChanges, setOnlyChanges] = useState<boolean>(false);
  const [layout, setLayout] = useState<'unified' | 'split'>('unified');

  const currentRubric: YearlyScoringRubric = useMemo(
    () =>
      SCORING_RUBRICS_DESC.find((r) => r.year === selectedYear) ||
      SCORING_RUBRICS_DESC[0],
    [selectedYear]
  );

  const prevRubric: YearlyScoringRubric | undefined = useMemo(() => {
    const idx = SCORING_RUBRICS_DESC.findIndex((r) => r.year === selectedYear);
    return idx >= 0 && idx < SCORING_RUBRICS_DESC.length - 1
      ? SCORING_RUBRICS_DESC[idx + 1]
      : undefined;
  }, [selectedYear]);

  const baseRubric: YearlyScoringRubric = useMemo(
    () =>
      SCORING_RUBRICS_DESC.find((r) => r.year === baseYear) ||
      SCORING_RUBRICS_DESC[1],
    [baseYear]
  );

  const targetRubric: YearlyScoringRubric = useMemo(
    () =>
      SCORING_RUBRICS_DESC.find((r) => r.year === targetYear) ||
      SCORING_RUBRICS_DESC[0],
    [targetYear]
  );

  const diffResult = useMemo(
    () => computeLineDiff(baseRubric.fullText, targetRubric.fullText),
    [baseRubric, targetRubric]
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
    <div className="space-y-6">
      {/* Header + Mode Switcher */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-600">
            <Scale className="w-4 h-4" />
            <span>核心评价体系 · 历年打分细节</span>
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900">
            六维度综合评审量规体系 (Rubric)
          </h2>
          <p className="text-sm text-slate-600 font-serif">
            所有指标从高到低为 5 到 1 分，支持按年份查看评选要求与打分细节，或对比任意两年的标准演变：
          </p>
        </div>

        <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200 self-start md:self-auto shrink-0">
          <button
            type="button"
            onClick={() => setMode('single')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              mode === 'single'
                ? 'bg-white text-blue-700 shadow-xs border border-slate-200/80'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>按年查看</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('diff')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              mode === 'diff'
                ? 'bg-white text-blue-700 shadow-xs border border-slate-200/80'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <GitCompare className="w-3.5 h-3.5" />
            <span>两年对比 (Diff)</span>
          </button>
        </div>
      </div>

      {/* Dynamic Adjustment Notice */}
      <div className="rounded-2xl border border-amber-200 bg-amber-50/75 px-5 py-4 flex items-start gap-3">
        <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
        <p className="text-xs sm:text-sm text-amber-950/90 leading-relaxed font-sans">
          <span className="font-semibold">动态调整提醒：</span>
          望岳奖学金的评分标准并非固定不变，评审委员会每年会在收到全部申请后，结合当年技术发展（例如 AI 编程工具的演进）与申报作品实际情况进行调整；各年度的评选要求也有所不同。请结合具体届别查看对应打分细节，或使用「两年对比」查看标准变化。
        </p>
      </div>

      {/* ================= SINGLE YEAR VIEW ================= */}
      {mode === 'single' && (
        <div className="space-y-6">
          {/* Year Selector (Reverse Chronological: 2026 -> 2023) */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {SCORING_RUBRICS_DESC.map((item) => {
                const active = item.year === selectedYear;
                return (
                  <button
                    key={item.year}
                    type="button"
                    onClick={() => setSelectedYear(item.year)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-semibold transition-all cursor-pointer border ${
                      active
                        ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                        : 'bg-white text-slate-600 border-slate-200 hover:border-blue-300 hover:text-blue-700'
                    }`}
                  >
                    {item.year}年（第{item.editionNumber}届）
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {prevRubric && (
                <button
                  type="button"
                  onClick={() => openDiffWith(prevRubric.year, currentRubric.year)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 transition-colors cursor-pointer"
                >
                  <GitCompare className="w-3.5 h-3.5" />
                  <span>与 {prevRubric.year} 年对比</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              )}
              {currentRubric.year !== '2026' && (
                <button
                  type="button"
                  onClick={() => openDiffWith(currentRubric.year, '2026')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white text-slate-700 hover:bg-slate-100 border border-slate-200 transition-colors cursor-pointer"
                >
                  <GitCompare className="w-3.5 h-3.5" />
                  <span>与 2026 年对比</span>
                </button>
              )}
            </div>
          </div>

          {/* Award Requirements Card */}
          <div className="rounded-2xl border border-blue-100 bg-blue-50/40 p-5 space-y-2">
            <h3 className="font-serif font-bold text-sm sm:text-base text-blue-950">
              {currentRubric.year} 年评选要求
            </h3>
            <div className="space-y-1.5 text-xs sm:text-sm text-slate-700 leading-relaxed font-sans">
              {currentRubric.awardRequirements.map((req, idx) => (
                <p key={idx}>{req}</p>
              ))}
            </div>
          </div>

          {/* 6-Dimension Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {currentRubric.dimensions.map((dim, idx) => (
              <div
                key={`${currentRubric.year}-${idx}`}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs hover:border-blue-300 transition-all flex flex-col"
              >
                <div className="space-y-1.5 pb-4 md:min-h-[5.25rem]">
                  <h3 className="font-serif font-bold text-lg text-slate-900">{dim.title}</h3>
                  {dim.note && (
                    <p className="text-xs text-slate-600 leading-relaxed font-serif">{dim.note}</p>
                  )}
                </div>

                <div className="space-y-2 pt-4 border-t border-slate-100 text-xs flex-1">
                  {dim.levels.map((lvl, lidx) => (
                    <div
                      key={lidx}
                      className="flex items-start gap-2.5 p-2.5 rounded-lg bg-slate-50 border border-slate-100"
                    >
                      <span className="font-mono font-bold text-blue-700 shrink-0 pt-0.5">
                        {lvl.score}
                      </span>
                      <span className="text-slate-700 font-sans leading-relaxed">{lvl.text}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ================= TWO-YEAR DIFF VIEW ================= */}
      {mode === 'diff' && (
        <div className="space-y-4">
          {/* Controls */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-rose-700 font-mono">BASE (-)</span>
                <select
                  value={baseYear}
                  onChange={(e) => setBaseYear(e.target.value)}
                  className="text-xs font-mono font-semibold text-slate-800 bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 focus:outline-hidden focus:border-blue-500 cursor-pointer"
                >
                  {SCORING_RUBRICS_DESC.map((r) => (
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
                  {SCORING_RUBRICS_DESC.map((r) => (
                    <option key={r.year} value={r.year}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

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

          {/* Diff Panel */}
          <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
            <div className="px-4 py-2.5 bg-slate-900 text-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
              <div className="flex items-center gap-2 overflow-x-auto">
                <span className="text-slate-400">diff --git</span>
                <span className="text-rose-300">a/{baseRubric.year}-评分标准.txt</span>
                <span className="text-emerald-300">b/{targetRubric.year}-评分标准.txt</span>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span className="text-emerald-300 font-semibold">+{diffResult.stats.added}</span>
                <span className="text-rose-300 font-semibold">-{diffResult.stats.removed}</span>
                <span className="text-slate-400">={diffResult.stats.unchanged} 未变</span>
              </div>
            </div>

            {diffResult.stats.added === 0 && diffResult.stats.removed === 0 ? (
              <div className="p-10 text-center space-y-1.5">
                <p className="text-sm font-serif font-semibold text-slate-700">
                  {baseRubric.label} 与 {targetRubric.label} 的评分标准完全一致，无差异变更。
                </p>
                <p className="text-xs text-slate-400">
                  提示：2023–2025 年保持同一套标准，2026 年针对 AI 时代进行了大幅升级（可选择 2025 → 2026 查看变化）。
                </p>
              </div>
            ) : layout === 'unified' ? (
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
                  const isHeader = line.text.startsWith('## ') || line.text.startsWith('### ');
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
              <div className="overflow-x-auto text-xs leading-relaxed font-sans divide-y divide-slate-100/80">
                <div className="grid grid-cols-1 md:grid-cols-2 bg-slate-50 border-b border-slate-200 font-mono text-[11px] text-slate-600 font-semibold">
                  <div className="px-3 py-1.5 border-b md:border-b-0 md:border-r border-slate-200">
                    {baseRubric.label}（基准版本）
                  </div>
                  <div className="px-3 py-1.5">{targetRubric.label}（目标版本）</div>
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
                            : left.text.startsWith('## ') || left.text.startsWith('### ')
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
                            : right.text.startsWith('## ') || right.text.startsWith('### ')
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
  );
};
