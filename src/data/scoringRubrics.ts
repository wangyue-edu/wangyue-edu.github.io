export interface ScoringLevel {
  score: string;
  text: string;
}

export interface ScoringDimension {
  title: string;
  note?: string;
  levels: ScoringLevel[];
}

export interface YearlyScoringRubric {
  year: string;
  editionNumber: number;
  label: string;
  awardRequirements: string[];
  dimensions: ScoringDimension[];
  fullText: string;
}

function buildScoringRubric(
  year: string,
  editionNumber: number,
  awardRequirements: string[],
  dimensions: ScoringDimension[]
): YearlyScoringRubric {
  const lines: string[] = [];
  lines.push('## 评选要求');
  for (const req of awardRequirements) {
    lines.push(req);
  }
  lines.push('');
  lines.push('## 评分标准（所有指标从高到低为 5 到 1 分）');
  for (const dim of dimensions) {
    lines.push('');
    lines.push(dim.note ? `### ${dim.title}：${dim.note}` : `### ${dim.title}`);
    for (const lvl of dim.levels) {
      lines.push(`${lvl.score}：${lvl.text}`);
    }
  }

  return {
    year,
    editionNumber,
    label: `${year} · 第${editionNumber}届`,
    awardRequirements,
    dimensions,
    fullText: lines.join('\n'),
  };
}

const LEGACY_2023_2025_REQUIREMENTS: string[] = [
  '凌绝望岳：要求项目 75% 以上由团队成员一人或多人自主完成，项目完整，有思考有创新有难度。',
  '坚韧登岳：要求项目 50% 以上由团队成员一人或多人自主完成，项目相对完整，在深度、创新、难度和复杂程度上至少呈现一个亮点。',
  '凭高临岳：要求项目 50% 以上由团队成员一人或多人自主完成，项目有一定完成度。',
  '如果没有项目满足凌绝望岳条件，该奖项轮空，奖金额度进入下一年累积奖励。',
];

const LEGACY_2023_2025_DIMENSIONS: ScoringDimension[] = [
  {
    title: '独立性',
    note: '独立性评价通过面谈进行。需要获得 5 分必须要参加面谈，也是获得凌绝望岳奖的必要条件。',
    levels: [
      { score: '5分', text: '完全由申请人完成。' },
      {
        score: '3分',
        text: '申请人了解项目所有实现细节，如开源库的选择、硬件元器件的功能等。一些项目部分如设计、机械加工等通过外包或者家长老师帮助完成。',
      },
      { score: '1分', text: '申请人对于项目实现没有任何了解，只能大概描述项目功能。' },
    ],
  },
  {
    title: '完成度',
    note: '凌绝望岳奖通常具备 5 分完成度。',
    levels: [
      { score: '5分', text: '对于软件硬件类项目能完整运行，或者具备深度调研的报告。' },
      { score: '3分', text: '项目功能实现一部分。' },
      { score: '1分', text: '项目仅包含设计。' },
    ],
  },
  {
    title: '创新度',
    note: '5 分较难获得，3 分是获得凌绝望岳的基础条件。',
    levels: [
      {
        score: '5分',
        text: '项目解决了有创新性的需求，目前没有非常标准的解决方案。例如：自己搭建电路组装电磁武器小车；设计创新算法；调研不太常见的社会问题。',
      },
      {
        score: '3分',
        text: '项目利用成熟解决方案解决个性化需求，例如：利用 WordPress 搭建网站，利用已有算法解决实际问题，搭建家庭网络打印机。',
      },
      {
        score: '1分',
        text: '项目直接按照教程搭建或者复制已有成熟方案，例如：将 TensorFlow MNIST 数字识别项目在本地运行展示（但将数字识别项目应用在某个实际场景中创新度为 3）。',
      },
    ],
  },
  {
    title: '难度/深度',
    note: '5 分较难获得，3 分是获得凌绝望岳的基础条件。通常与创新度和复杂度中某一项有较强相关。',
    levels: [
      {
        score: '5分',
        text: '项目所用技术难度超过普通本科生的水平，对某一领域有业界领先理解。例如：自己搭建电路组装电磁武器小车，论文中的新算法自己手写复现，搭建数据处理平台解决数据处理问题，发现系统漏洞等。',
      },
      {
        score: '3分',
        text: '项目所用技术难度超过高中生水平，通常使用标准 SDK 进行开发，能理解所用技术的细节。例如搭建网站，或设计软件。',
      },
      {
        score: '1分',
        text: '项目简单调用命令或直接复制已有项目代码，如直接使用开源项目里的样例程序，调用 Linux 命令等。但组合使用多个命令搭建一套服务，如 Docker 平台搭建，难度为 3。',
      },
    ],
  },
  {
    title: '复杂度',
    note: '5 分较难获得，3 分是获得凌绝望岳的基础条件。',
    levels: [
      {
        score: '5分',
        text: '项目需要花费相当多的精力来完成，通常需要至少一年的学习和经验积累才能完成，例如：完成一个功能复杂的网站搭建（包含多个模块）；完成一个小程序的开发；代码量超过一个月的工作量；进行超过一个月的调研等。',
      },
      {
        score: '3分',
        text: '项目需要一定量的精力投入，通常需要一周的工作，例如：按照教程搭建一个家庭服务，一道算法题的解题报告，通过网上调研完成一篇小论文。',
      },
      { score: '1分', text: '项目没有太多投入，通常其他指标也为 1。' },
    ],
  },
  {
    title: '社区贡献',
    note: '考察对校内同学的技术带动与开源社区贡献。',
    levels: [
      {
        score: '5分',
        text: '为学校其他同学提供长期的技术教学，或在开源和其他社区有比较突出的贡献。通常会有其他同学因为这位申请人参与到技术学习中，并申请望岳。5 分需要看贡献成果。',
      },
      {
        score: '3分',
        text: '为学校其他同学组织活动，或者有其他教学行为。3 分需要看贡献行为。',
      },
      { score: '1分', text: '没有贡献。' },
    ],
  },
];

// Reverse chronological order: 2026 -> 2023
export const SCORING_RUBRICS_DESC: YearlyScoringRubric[] = [
  buildScoringRubric(
    '2026',
    10,
    [
      '如果没有项目满足凌绝望岳条件，该奖项轮空，奖金额度进入下一年累积奖励。',
    ],
    [
      {
        title: '独立性',
        note: '独立性评价通过面谈进行。需要获得 5 分必须要参加面谈，也是获得凌绝望岳奖的必要条件。',
        levels: [
          { score: '5分', text: '完全由申请人完成。' },
          {
            score: '3分',
            text: '申请人了解项目所有实现细节，如开源库的选择、硬件元器件的功能等。一些项目部分如设计、机械加工等通过外包或者家长老师帮助完成。',
          },
          { score: '1分', text: '申请人对于项目实现没有任何了解，只能大概描述项目功能。' },
        ],
      },
      {
        title: '完成度',
        note: '凌绝望岳奖通常具备 5 分完成度。',
        levels: [
          { score: '5分', text: '对于软件硬件类项目能完整运行，或者具备深度调研的报告。' },
          {
            score: '3分',
            text: '项目基本可用，实现一部分功能，对 AI 产生结果没有太多调整，但能完成其设计意图。',
          },
          { score: '1分', text: '项目仅包含设计，或完全是 AI slop。' },
        ],
      },
      {
        title: '创新度',
        note: '5 分较难获得，3 分是获得凌绝望岳的基础条件。',
        levels: [
          {
            score: '5分',
            text: '项目解决了有创新性的需求，目前没有非常标准的解决方案。例如：自己搭建电路组装电磁武器小车；设计创新算法；调研不太常见的社会问题。',
          },
          {
            score: '3分',
            text: '项目利用成熟解决方案解决个性化需求，例如：利用 WordPress 搭建网站，利用已有算法解决实际问题，搭建家庭网络打印机。',
          },
          {
            score: '1分',
            text: '项目直接按照教程搭建或者复制已有成熟方案，例如：将 TensorFlow MNIST 数字识别项目在本地运行展示（但将数字识别项目应用在某个实际场景中创新度为 3）。',
          },
        ],
      },
      {
        title: 'AI使用深度',
        note: '考察对 AI 编程与协作工具的驾驭能力与掌控力。',
        levels: [
          {
            score: '5分',
            text: '充分利用 AI 进行开发，利用 AI 极大提高了作品质量，同时能掌控项目后续开发方向。',
          },
          {
            score: '3分',
            text: '使用 AI 进行开发，但许愿式开发使自己失去了对项目的掌控力。',
          },
          { score: '1分', text: '用简单的 Prompt 产生了 AI Slop。' },
        ],
      },
      {
        title: '难度/复杂度',
        note: '5 分较难获得，3 分是获得凌绝望岳的基础条件。通常与创新度有较强相关。',
        levels: [
          {
            score: '5分',
            text: '项目需要花费相当多的精力来完成，通常需要至少一年的学习和经验积累才能完成，例如：完成一个功能复杂的网站搭建（包含多个模块）；完成一个小程序的开发；代码量超过一个月的工作量；进行超过一个月的调研等。项目所用技术难度超过普通本科生的水平，对某一领域有业界领先理解。例如：自己搭建电路组装电磁武器小车，论文中的新算法自己手写复现，搭建数据处理平台解决数据处理问题，发现系统漏洞等。',
          },
          {
            score: '3分',
            text: '项目需要一定量的精力投入，所用技术难度超过高中生水平，通常需要一周的工作，例如：使用标准 SDK 搭建一个家庭服务，一道算法题的解题报告，通过网上调研完成一篇小论文。',
          },
          {
            score: '1分',
            text: '项目没有太多投入，通常其他指标也为 1。项目简单调用命令或直接复制已有项目代码，如直接使用开源项目里的样例程序，调用 Linux 命令等。但组合使用多个命令搭建一套服务，如 Docker 平台搭建，难度为 3。',
          },
        ],
      },
      {
        title: '现实影响和社区贡献',
        note: '不作为核心考查点，但在其他方向相同评分下有重要作用。',
        levels: [
          {
            score: '5分',
            text: '为学校其他同学提供长期的技术教学，或在开源和其他社区有比较突出的贡献。通常会有其他同学因为这位申请人参与到技术学习中，并申请望岳。5 分需要看贡献成果。现实世界有人使用其作品，产生现实影响力。',
          },
          {
            score: '3分',
            text: '为学校其他同学组织活动，或者有其他教学行为。3 分需要看贡献行为。',
          },
          { score: '1分', text: '没有贡献。' },
        ],
      },
    ]
  ),
  buildScoringRubric('2025', 9, LEGACY_2023_2025_REQUIREMENTS, LEGACY_2023_2025_DIMENSIONS),
  buildScoringRubric('2024', 8, LEGACY_2023_2025_REQUIREMENTS, LEGACY_2023_2025_DIMENSIONS),
  buildScoringRubric('2023', 7, LEGACY_2023_2025_REQUIREMENTS, LEGACY_2023_2025_DIMENSIONS),
];
