import React from 'react';
import { Scale, Award, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { ScoringRubricSection } from '../components/ScoringRubricSection';
import { RulesArchiveDiff } from '../components/RulesArchiveDiff';

export const RubricPage: React.FC = () => {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      {/* 1. Header */}
      <div className="space-y-4 text-center max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
          <Scale className="w-3.5 h-3.5" />
          <span>客观量化 · 严谨治学</span>
        </div>
        <h1 className="font-serif text-4xl sm:text-5xl font-bold text-slate-900 tracking-tight">
          望岳奖学金评审规则
        </h1>
        <p className="font-serif text-slate-600 text-base sm:text-lg leading-relaxed">
          不以单一奖牌论英雄，以技术独立性、解决真实问题、工程动手能力为唯一准绳
        </p>
      </div>

      {/* 2. Review Mechanism Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-2 shadow-xs">
          <div className="flex items-center gap-2 text-blue-700 font-serif font-bold text-base">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>独立性强校验</span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed font-sans">
            所有进入终审的项目均须接受评委一对一面对面质询或线上实机答辩，深入追问架构设计、软硬件选型与代码细节，确保成果100%自主完成。
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-2 shadow-xs">
          <div className="flex items-center gap-2 text-blue-700 font-serif font-bold text-base">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>源码复现与真机演示</span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed font-sans">
            提倡硬核实干，拒绝空洞概念。硬件项目需实机联调运行，软件项目需提供可编译代码仓库与执行录像，严谨验证系统的健壮性。
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-2 shadow-xs">
          <div className="flex items-center gap-2 text-blue-700 font-serif font-bold text-base">
            <Scale className="w-4 h-4 shrink-0" />
            <span>多维矩阵综合评分</span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed font-sans">
            自第七届起建立六维度客观评审模型，并每年在收到申请后结合当年技术发展动态微调，学术界与工业界校友导师独立打分，兼顾科学前沿探索与校内实用赋能。
          </p>
        </div>
      </div>

      {/* 3. Interactive Yearly Scoring Rubric (2023-2026) & Two-Year Diff */}
      <ScoringRubricSection />

      {/* 4. Award Tiers Philosophy */}
      <div className="rounded-3xl bg-gradient-to-br from-blue-700 via-blue-800 to-blue-950 text-white p-8 sm:p-12 shadow-xl border border-blue-400/30 space-y-6 relative overflow-hidden">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-200">
          <Award className="w-4 h-4 text-amber-300" />
          <span>三大奖项阶梯</span>
        </div>
        <h2 className="font-serif text-2xl sm:text-3xl font-bold text-white">
          评奖哲学：宁缺毋滥，激励卓越
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
          <div className="p-5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 space-y-2">
            <span className="font-serif font-bold text-amber-300 text-base">凌绝望岳奖</span>
            <p className="text-xs text-blue-100/90 leading-relaxed font-sans">
              最高荣誉。要求项目 75% 以上由团队成员自主完成，项目高度完整，有深刻思考、突破性创新与技术难度。若当年无项目达到标准，该奖项坚决轮空，奖金额度进入下一年累积奖励。
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 space-y-2">
            <span className="font-serif font-bold text-emerald-300 text-base">坚韧登岳奖</span>
            <p className="text-xs text-blue-100/90 leading-relaxed font-sans">
              二等奖。要求项目 50% 以上自主完成，项目相对完整，在技术深度、创新解法、工程难度或系统复杂度上至少呈现一个令人眼前一亮的突出亮点。
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 space-y-2">
            <span className="font-serif font-bold text-sky-200 text-base">凭高临岳奖</span>
            <p className="text-xs text-blue-100/90 leading-relaxed font-sans">
              三等奖 / 入围鼓励。要求项目 50% 以上自主完成，具备良好的完成度与动手记录，鼓励探索、包容试错，支持年轻极客扬帆起航。
            </p>
          </div>
        </div>
      </div>

      {/* 5. Collapsible Per-Year Official Rules & Diff Archive */}
      <RulesArchiveDiff />
    </div>
  );
};
