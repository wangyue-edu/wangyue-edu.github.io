import React from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { getEdition } from '../data';
import { AwardBadge } from '../components/AwardBadge';
import { InteractiveAlbum } from '../components/InteractiveAlbum';
import { VideoPlayer } from '../components/VideoPlayer';
import {
  Compass,
  FileText,
  Trophy,
  ArrowLeft,
  Users,
  Sparkles,
  ExternalLink,
  ChevronRight,
  Download,
  Film,
  FileDown,
  CheckCircle2,
  FolderDown,
  Calendar
} from 'lucide-react';

export const EditionDetailPage: React.FC = () => {
  const { year } = useParams<{ year: string }>();
  const edition = year ? getEdition(year) : undefined;

  if (!edition) {
    return <Navigate to="/editions" replace />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      {/* Back button */}
      <div>
        <Link
          to="/editions"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-blue-600 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>返回历届华章编年表</span>
        </Link>
      </div>

      {/* Edition Header Banner */}
      <div className="rounded-3xl bg-gradient-to-br from-blue-700 via-blue-800 to-blue-950 text-white p-8 sm:p-12 shadow-xl border border-blue-400/30 space-y-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-xs font-bold px-3 py-1 rounded-full bg-white/20 text-white border border-white/30 backdrop-blur-md">
            {edition.year} 年度 · 第 {edition.editionNumber} 届
          </span>
          <span className="text-xs text-blue-100 font-mono">
            {edition.projects.length > 0 ? `${edition.projects.length} 项申报作品` : '正在开放申报中'}
          </span>
        </div>

        <div className="space-y-2">
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-white">
            {edition.title}
          </h1>
          <p className="font-serif text-base sm:text-lg text-blue-100 font-medium">
            年度主题：{edition.theme}
          </p>
        </div>

        <p className="text-sm sm:text-base text-blue-50 font-serif leading-relaxed max-w-4xl">
          {edition.intro}
        </p>

        {/* Official Documents & Downloads */}
        {edition.downloads && edition.downloads.length > 0 && (
          <div className="pt-4 border-t border-white/20 flex flex-wrap items-center gap-3">
            <span className="text-xs text-blue-200 flex items-center gap-1.5 font-semibold">
              <FileDown className="w-4 h-4 text-amber-300" />
              官方章程与申报资料下载：
            </span>
            {edition.downloads.map((item, idx) => (
              <a
                key={idx}
                href={item.url}
                download={item.filename}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium bg-white/15 hover:bg-white/25 text-white border border-white/25 backdrop-blur-md transition-all shadow-xs"
              >
                <Download className="w-3.5 h-3.5 text-blue-200" />
                <span>{item.title}</span>
                <span className="text-[10px] opacity-75 font-mono">({item.size})</span>
              </a>
            ))}
          </div>
        )}
      </div>

      {/* Official Edition Downloads Card */}
      {edition.downloads && edition.downloads.length > 0 && (
        <div className="rounded-3xl border border-slate-200 bg-white/95 backdrop-blur-sm p-6 sm:p-8 shadow-xs space-y-5">
          <div className="flex items-center justify-between flex-wrap gap-2 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <FileDown className="w-5 h-5 text-blue-600" />
              <h3 className="font-serif text-xl font-bold text-slate-900">
                {edition.year} 届官方章程与申报资料下载
              </h3>
            </div>
            <Link
              to="/downloads"
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-800 transition-colors"
            >
              <span>查看全量历史下载专区</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {edition.downloads.map((item, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl border border-slate-200 bg-slate-50/60 hover:bg-blue-50/40 hover:border-blue-200 transition-all flex flex-col justify-between space-y-3 group"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-blue-100 text-blue-800 font-bold">
                      {item.type.toUpperCase()} 官方文件
                    </span>
                    <span className="text-xs font-mono text-slate-400">{item.size}</span>
                  </div>
                  <h4 className="font-serif font-bold text-sm text-slate-900 group-hover:text-blue-600 transition-colors">
                    {item.title}
                  </h4>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    {item.description}
                  </p>
                </div>
                <div className="pt-2 flex items-center justify-between border-t border-slate-200/60">
                  <span className="text-[11px] font-mono text-slate-400 truncate max-w-[200px]">
                    {item.filename}
                  </span>
                  <a
                    href={item.url}
                    download={item.filename}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 text-white hover:bg-blue-700 transition-all shadow-xs"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>立即下载</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Edition Timeline Card */}
      {edition.timeline && edition.timeline.length > 0 && (
        <div className="rounded-3xl border border-slate-200 bg-white/95 backdrop-blur-sm p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex items-center justify-between flex-wrap gap-2 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-blue-600" />
              <h3 className="font-serif text-xl font-bold text-slate-900">
                {edition.year} 届申报与评选时间线
              </h3>
            </div>
            <span className="text-xs font-mono text-slate-400">
              按时间顺序
            </span>
          </div>

          <ol className="relative border-l-2 border-blue-100 ml-3 space-y-6">
            {edition.timeline.map((step, idx) => (
              <li key={idx} className="pl-7 relative">
                <span
                  className={`absolute -left-[13px] top-0.5 w-6 h-6 rounded-full flex items-center justify-center text-xs font-mono font-bold border-2 border-white shadow-xs ${
                    step.highlight
                      ? 'bg-amber-500 text-white'
                      : 'bg-blue-600 text-white'
                  }`}
                >
                  {idx + 1}
                </span>

                <div
                  className={`rounded-2xl border p-4 sm:p-5 space-y-1.5 transition-colors ${
                    step.highlight
                      ? 'border-amber-200 bg-amber-50/50'
                      : 'border-slate-200/80 bg-slate-50/50'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="font-serif font-bold text-base text-slate-900">
                      {step.stage}
                    </h4>
                    <span
                      className={`text-xs font-mono font-semibold px-2.5 py-0.5 rounded-full border ${
                        step.highlight
                          ? 'bg-amber-100 text-amber-800 border-amber-200'
                          : 'bg-blue-50 text-blue-700 border-blue-200'
                      }`}
                    >
                      {step.date}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-sans">
                    {step.description}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      )}

      {/* Review Summary Alert */}
      {edition.reviewSummary && (
        <div className="rounded-2xl border border-blue-200 bg-blue-50/70 p-6 space-y-2">
          <h3 className="font-serif font-bold text-base text-blue-900 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-blue-600" />
            评审委员会综合评述与授奖记录
          </h3>
          <p className="text-xs sm:text-sm text-slate-700 font-serif leading-relaxed">
            {edition.reviewSummary}
          </p>
        </div>
      )}

      {/* Video Documentary / News Report */}
      {edition.video && (
        <div className="rounded-3xl border border-slate-200 bg-white/95 backdrop-blur-sm p-6 sm:p-8 shadow-sm space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <Film className="w-5 h-5 text-blue-600" />
              <h3 className="font-serif text-xl font-bold text-slate-900">
                {edition.year === '2016' ? '主流媒体专题报道：南通电视台《城市日历》首届现场纪实' : `${edition.year} 届活动影像与纪实视频`}
              </h3>
            </div>
            <span className="text-xs font-mono px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
              视频档案
            </span>
          </div>
          <div className="max-w-3xl mx-auto pt-2">
            <VideoPlayer video={edition.video} />
          </div>
        </div>
      )}

      {/* Interactive Photo Album */}
      {edition.gallery && edition.gallery.length > 0 && (
        <InteractiveAlbum
          items={edition.gallery}
          title={edition.year === '2016' ? '首届活动现场纪实相册 (2016)' : `${edition.year} 现场纪实与实物档案`}
          defaultCategory={edition.year === '2016' ? '宣讲' : undefined}
        />
      )}

      {/* Projects List */}
      <div className="space-y-6">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-blue-600" />
            <h2 className="font-serif text-2xl font-bold text-slate-900">
              {edition.projects.length > 0
                ? `本届全部申报与获奖作品（${edition.projects.length} 项）`
                : '申报与评奖动态'}
            </h2>
          </div>
        </div>

        {edition.projects.length === 0 ? (
          <div className="rounded-3xl border border-blue-200 bg-gradient-to-br from-blue-50/90 to-indigo-50/70 p-8 sm:p-12 text-center space-y-5 shadow-xs">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-md">
              <Sparkles className="w-7 h-7 text-amber-300 animate-pulse" />
            </div>
            <div className="space-y-2 max-w-2xl mx-auto">
              <h3 className="font-serif text-2xl font-bold text-slate-900">
                2026 第十届望岳奖学金申报火热进行中
              </h3>
              <p className="font-serif text-sm sm:text-base text-slate-600 leading-relaxed">
                为保护申报学子的知识产权并保障答辩评审的独立客观，作品申报材料不在此公开展示。
                获奖作品名单、真机演示与技术报告将在评审与答辩结束后正式公示发布。
              </p>
            </div>
            <div className="pt-2 flex flex-wrap items-center justify-center gap-4">
              <a
                href="/downloads/editions/2026/2026第十届望岳奖学金评选细则.pdf"
                download="2026第十届望岳奖学金评选细则.pdf"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition-all"
              >
                <Download className="w-4 h-4" />
                <span>下载《第十届评选细则》</span>
              </a>
              <a
                href="/downloads/editions/2026/2026年度第十届望岳奖学金申请表.docx"
                download="2026年度第十届望岳奖学金申请表.docx"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold bg-white hover:bg-blue-50 text-blue-700 border border-blue-200 shadow-xs transition-all"
              >
                <Download className="w-4 h-4" />
                <span>下载《官方申请表 (Word)》</span>
              </a>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {(edition.projects || []).map((project) => (
            <Link
              key={project.id}
              to={`/projects/${project.id}`}
              className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-xs hover:shadow-md hover:border-blue-400 transition-all flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono font-medium text-slate-500">
                    {project.category}
                  </span>
                  <AwardBadge tier={project.awardTier} label={project.award} size="sm" />
                </div>

                <h3 className="font-serif font-bold text-lg text-slate-900 group-hover:text-blue-600 transition-colors leading-snug">
                  {project.title}
                </h3>

                <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                  {project.summary}
                </p>

                {/* Tags */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {(project.tags || []).slice(0, 4).map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-0.5 rounded text-[11px] font-mono bg-blue-50 text-blue-700"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="font-medium text-slate-800">
                  {project.studentName} · {project.class}
                </span>
                <span
                  className={
                    (project.award && project.award.includes('凌绝望岳')) || project.awardTier === 'first'
                      ? 'text-amber-800 font-serif font-bold bg-amber-50 px-2 py-0.5 rounded border border-amber-200 shadow-2xs'
                      : (project.award && project.award.includes('坚韧登岳')) || project.awardTier === 'second'
                      ? 'text-blue-700 font-serif font-medium'
                      : 'text-slate-400 font-serif font-normal'
                  }
                >
                  {project.award}
                </span>
              </div>
            </Link>
          ))}
        </div>
        )}
      </div>
    </div>
  );
};
