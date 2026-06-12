import { Resume } from '../types/resume';

export interface DiagnosisItem {
  key: string;
  label: string;
  score: number;
  maxScore: number;
  suggestions: string[];
}

export interface ResumeDiagnosis {
  totalScore: number;
  maxScore: number;
  items: DiagnosisItem[];
}

function nonEmpty(value: string | undefined | null): boolean {
  return typeof value === 'string' && value.trim().length > 0;
}

function filledCount(...values: (string | undefined | null)[]): number {
  return values.filter(nonEmpty).length;
}

function diagnoseBasicInfo(resume: Resume): DiagnosisItem {
  const fields = [resume.basicInfo.fullName, resume.basicInfo.headline, resume.basicInfo.phone, resume.basicInfo.email, resume.basicInfo.location, resume.basicInfo.website];
  const filled = filledCount(...fields);
  const suggestions: string[] = [];

  if (!nonEmpty(resume.basicInfo.fullName)) {
    suggestions.push('添加姓名，这是简历最基本的信息');
  }
  if (!nonEmpty(resume.basicInfo.headline)) {
    suggestions.push('添加职位头衔，让招聘方快速了解你的定位');
  }
  if (!nonEmpty(resume.basicInfo.phone)) {
    suggestions.push('添加手机号码，方便招聘方联系');
  }
  if (!nonEmpty(resume.basicInfo.email)) {
    suggestions.push('添加邮箱地址，这是常见的联系方式');
  }
  if (!nonEmpty(resume.basicInfo.location)) {
    suggestions.push('添加所在城市，有助于地域匹配');
  }
  if (!nonEmpty(resume.basicInfo.website)) {
    suggestions.push('添加个人网站或作品集链接，展示更多成果');
  }

  return {
    key: 'basicInfo',
    label: '基本信息',
    score: filled,
    maxScore: fields.length,
    suggestions,
  };
}

function diagnoseSummary(resume: Resume): DiagnosisItem {
  const hasSummary = nonEmpty(resume.summary);
  const isLongEnough = hasSummary && resume.summary.trim().length >= 30;
  let score = 0;
  const suggestions: string[] = [];

  if (hasSummary) score += 1;
  if (isLongEnough) score += 1;

  if (!hasSummary) {
    suggestions.push('添加职业摘要，用 2-3 句话概括你的核心优势');
  } else if (!isLongEnough) {
    suggestions.push('职业摘要偏短，建议补充到 30 字以上，突出关键成就');
  }

  return {
    key: 'summary',
    label: '职业摘要',
    score,
    maxScore: 2,
    suggestions,
  };
}

function diagnoseWork(resume: Resume): DiagnosisItem {
  const experiences = resume.workExperiences ?? [];
  const count = experiences.length;
  let score = 0;
  const suggestions: string[] = [];

  if (count >= 1) score += 2;
  if (count >= 2) score += 1;

  if (count === 0) {
    suggestions.push('添加至少 1 段工作经历，这是简历的核心内容');
  }

  experiences.forEach((work, index) => {
    const hasCompany = nonEmpty(work.companyName);
    const hasPosition = nonEmpty(work.position);
    const hasDates = nonEmpty(work.startDate);
    const hasResponsibilities = work.responsibilities?.length > 0;
    const hasAchievements = work.achievements?.length > 0;

    if (!hasCompany || !hasPosition) {
      if (suggestions.length < 3) suggestions.push(`第 ${index + 1} 段工作经历缺少公司名或职位`);
    }
    if (!hasDates) {
      if (suggestions.length < 3) suggestions.push(`第 ${index + 1} 段工作经历缺少起止时间`);
    }
    if (!hasResponsibilities) {
      if (suggestions.length < 3) suggestions.push(`第 ${index + 1} 段工作经历缺少职责描述`);
    }
    if (!hasAchievements) {
      if (suggestions.length < 3) suggestions.push(`为第 ${index + 1} 段工作经历添加量化成果（如提升了 X% / 节省了 Y 小时）`);
    }
  });

  return {
    key: 'work',
    label: '工作经历',
    score: Math.min(score, 3),
    maxScore: 3,
    suggestions,
  };
}

function diagnoseEducation(resume: Resume): DiagnosisItem {
  const educations = resume.educations ?? [];
  const count = educations.length;
  let score = 0;
  const suggestions: string[] = [];

  if (count >= 1) score += 2;
  if (count >= 2) score += 1;

  if (count === 0) {
    suggestions.push('添加教育经历，帮助招聘方了解你的学术背景');
  }

  educations.forEach((edu, index) => {
    if (!nonEmpty(edu.school) || !nonEmpty(edu.major)) {
      if (suggestions.length < 2) suggestions.push(`第 ${index + 1} 段教育经历缺少学校或专业`);
    }
    if (!nonEmpty(edu.gpa)) {
      if (suggestions.length < 2) suggestions.push(`补充第 ${index + 1} 段教育的 GPA 可增加竞争力`);
    }
  });

  return {
    key: 'education',
    label: '教育经历',
    score: Math.min(score, 3),
    maxScore: 3,
    suggestions,
  };
}

function diagnoseSkills(resume: Resume): DiagnosisItem {
  const skills = resume.skills ?? [];
  const count = skills.length;
  let score = 0;
  const suggestions: string[] = [];

  if (count >= 1) score += 1;
  if (count >= 3) score += 1;
  if (count >= 5) score += 1;

  if (count === 0) {
    suggestions.push('添加技能标签，帮助招聘方快速匹配岗位需求');
  } else if (count < 3) {
    suggestions.push('技能项偏少，建议补充到 3 个以上覆盖核心技术栈');
  }

  return {
    key: 'skills',
    label: '技能矩阵',
    score,
    maxScore: 3,
    suggestions,
  };
}

function diagnoseProjects(resume: Resume): DiagnosisItem {
  const projects = resume.projects ?? [];
  const count = projects.length;
  let score = 0;
  const suggestions: string[] = [];

  if (count >= 1) score += 2;
  if (count >= 2) score += 1;

  if (count === 0) {
    suggestions.push('添加项目经历，用实际案例证明你的能力');
  }

  projects.forEach((proj, index) => {
    if (!nonEmpty(proj.description)) {
      if (suggestions.length < 2) suggestions.push(`第 ${index + 1} 个项目缺少描述，说明你的具体贡献`);
    }
    if (!proj.outcomes?.length) {
      if (suggestions.length < 2) suggestions.push(`为第 ${index + 1} 个项目补充可量化的成果`);
    }
  });

  return {
    key: 'projects',
    label: '项目经历',
    score: Math.min(score, 3),
    maxScore: 3,
    suggestions,
  };
}

export function scoreResume(resume: Resume): ResumeDiagnosis {
  const items: DiagnosisItem[] = [
    diagnoseBasicInfo(resume),
    diagnoseSummary(resume),
    diagnoseWork(resume),
    diagnoseEducation(resume),
    diagnoseSkills(resume),
    diagnoseProjects(resume),
  ];

  const totalScore = items.reduce((sum, item) => sum + item.score, 0);
  const maxScore = items.reduce((sum, item) => sum + item.maxScore, 0);

  return { totalScore, maxScore, items };
}

export function getScoreLevel(score: number, maxScore: number): 'low' | 'medium' | 'high' {
  const ratio = maxScore > 0 ? score / maxScore : 0;
  if (ratio < 0.4) return 'low';
  if (ratio < 0.7) return 'medium';
  return 'high';
}

export function getScoreColor(level: 'low' | 'medium' | 'high'): string {
  switch (level) {
    case 'low': return 'var(--danger)';
    case 'medium': return 'var(--gold)';
    case 'high': return 'var(--accent)';
  }
}
