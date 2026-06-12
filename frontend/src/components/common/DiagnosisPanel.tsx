import { Lightbulb } from 'lucide-react';
import { Resume } from '../../types/resume';
import { getScoreColor, getScoreLevel, scoreResume } from '../../utils/scoreDiagnosis';

interface DiagnosisPanelProps {
  resume: Resume;
}

export function DiagnosisPanel({ resume }: DiagnosisPanelProps) {
  const diagnosis = resume.diagnosis ?? scoreResume(resume);
  const level = getScoreLevel(diagnosis.totalScore, diagnosis.maxScore);
  const color = getScoreColor(level);
  const pct = diagnosis.maxScore > 0 ? Math.round((diagnosis.totalScore / diagnosis.maxScore) * 100) : 0;

  const allSuggestions = diagnosis.items.flatMap((item) =>
    item.suggestions.map((suggestion) => ({ key: item.key, label: item.label, suggestion })),
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-[var(--ink)]">完整度诊断</h3>
        <span
          className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold"
          style={{ backgroundColor: `color-mix(in srgb, ${color} 15%, transparent)`, color }}
        >
          {diagnosis.totalScore}/{diagnosis.maxScore} · {pct}分
        </span>
      </div>

      <div className="h-2 w-full rounded-full bg-[var(--surface-alt)]">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${pct}%`, backgroundColor: color }}
        />
      </div>

      <div className="space-y-2">
        {diagnosis.items.map((item) => {
          const itemPct = item.maxScore > 0 ? Math.round((item.score / item.maxScore) * 100) : 0;
          const isFull = item.score >= item.maxScore;
          return (
            <div key={item.key} className="flex items-center gap-3 text-xs">
              <span className={`w-20 shrink-0 truncate ${isFull ? 'text-[var(--accent)]' : 'text-[var(--muted)]'}`}>
                {item.label}
              </span>
              <div className="h-1.5 flex-1 rounded-full bg-[var(--surface-alt)]">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${itemPct}%`,
                    backgroundColor: isFull ? 'var(--accent)' : 'var(--gold)',
                  }}
                />
              </div>
              <span className={`w-10 shrink-0 text-right ${isFull ? 'font-semibold text-[var(--accent)]' : 'text-[var(--muted)]'}`}>
                {item.score}/{item.maxScore}
              </span>
            </div>
          );
        })}
      </div>

      {allSuggestions.length > 0 && (
        <div className="space-y-2 border-t border-[var(--border)] pt-3">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-[var(--gold)]">
            <Lightbulb size={13} aria-hidden /> 优化建议
          </p>
          <ul className="space-y-1.5">
            {allSuggestions.map((item, idx) => (
              <li key={`${item.key}-${idx}`} className="flex items-start gap-2 text-xs leading-5 text-[var(--muted)]">
                <span className="mt-0.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--gold)]" />
                <span>
                  <span className="font-medium text-[var(--ink)]">{item.label}</span>：{item.suggestion}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
