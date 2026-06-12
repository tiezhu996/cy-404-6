import { ChangeEvent, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowUpDown, FileJson, FilePlus2, Upload } from 'lucide-react';
import { readWorkspaceSnapshot, writeWorkspaceSnapshot, WorkspaceSnapshot } from '../api/storage';
import { Button } from '../components/common/Button';
import { EmptyState } from '../components/common/EmptyState';
import { ResumeCard } from '../components/common/ResumeCard';
import { defaultProfile } from '../stores/profile';
import { useResumeStore } from '../stores/resume';
import { downloadJson, readJsonFile } from '../utils/storage';
import { scoreResume } from '../utils/scoreDiagnosis';

type SortKey = 'updatedAt' | 'score';
type SortDir = 'asc' | 'desc';

export function ResumeList() {
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const resumes = useResumeStore((state) => state.resumes);
  const createResume = useResumeStore((state) => state.createResume);
  const duplicateResume = useResumeStore((state) => state.duplicateResume);
  const deleteResume = useResumeStore((state) => state.deleteResume);
  const [sortKey, setSortKey] = useState<SortKey>('updatedAt');
  const [sortDir, setSortDir] = useState<SortDir>('desc');

  const sortedResumes = useMemo(() => {
    const list = [...resumes];
    list.sort((a, b) => {
      let cmp = 0;
      if (sortKey === 'score') {
        const scoreA = a.diagnosis?.totalScore ?? scoreResume(a).totalScore;
        const scoreB = b.diagnosis?.totalScore ?? scoreResume(b).totalScore;
        cmp = scoreA - scoreB;
      } else {
        cmp = new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime();
      }
      return sortDir === 'desc' ? -cmp : cmp;
    });
    return list;
  }, [resumes, sortKey, sortDir]);

  const cycleSort = () => {
    if (sortKey === 'updatedAt' && sortDir === 'desc') {
      setSortKey('updatedAt');
      setSortDir('asc');
    } else if (sortKey === 'updatedAt') {
      setSortKey('score');
      setSortDir('desc');
    } else if (sortKey === 'score' && sortDir === 'desc') {
      setSortKey('score');
      setSortDir('asc');
    } else {
      setSortKey('updatedAt');
      setSortDir('desc');
    }
  };

  const sortLabel = sortKey === 'updatedAt' ? '更新时间' : '完整度';

  const handleCreate = () => {
    const id = createResume();
    navigate(`/resumes/${id}/edit`);
  };

  const handleExportJson = () => {
    downloadJson('smart-resume-workspace.json', readWorkspaceSnapshot(defaultProfile));
  };

  const handleImportJson = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }
    const snapshot = await readJsonFile<WorkspaceSnapshot>(file);
    writeWorkspaceSnapshot(snapshot);
    window.location.reload();
  };

  return (
    <div>
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--border)] pb-6 md:flex-row md:items-end">
        <div>
          <p className="text-sm font-semibold uppercase text-[var(--accent-strong)]">Resume versions</p>
          <h1 className="mt-2 font-display text-4xl font-semibold">简历列表</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--muted)]">管理多个岗位版本，复制后可保留结构并快速改写内容。</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            className="inline-flex min-h-10 items-center gap-2 rounded-md border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm font-semibold hover:bg-[var(--surface-alt)]"
            onClick={cycleSort}
            type="button"
          >
            <ArrowUpDown size={16} aria-hidden />
            {sortLabel}
            {sortDir === 'desc' ? ' ↓' : ' ↑'}
          </button>
          <Button icon={<FileJson size={16} aria-hidden />} onClick={handleExportJson}>
            导出 JSON
          </Button>
          <Button icon={<Upload size={16} aria-hidden />} onClick={() => inputRef.current?.click()}>
            导入
          </Button>
          <Button icon={<FilePlus2 size={16} aria-hidden />} onClick={handleCreate} variant="primary">
            新建简历
          </Button>
          <input ref={inputRef} className="hidden" type="file" accept="application/json" onChange={handleImportJson} />
        </div>
      </div>

      {resumes.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            actionLabel="新建第一份简历"
            description="创建一份简历后，可以在编辑器里调整模块顺序、切换模板并导出 PDF。"
            icon={<FilePlus2 size={24} aria-hidden />}
            onAction={handleCreate}
            title="还没有简历"
          />
        </div>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {sortedResumes.map((resume) => (
            <ResumeCard key={resume.id} resume={resume} onDelete={deleteResume} onDuplicate={duplicateResume} />
          ))}
        </div>
      )}
    </div>
  );
}

