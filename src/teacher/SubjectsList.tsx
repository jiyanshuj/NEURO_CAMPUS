import React, { useMemo, useState } from 'react';
import { RefreshCw, BookOpen, ClipboardCheck, Download, Search } from 'lucide-react';

interface Subject {
  subject_id?: string;
  subject_code: string;
  subject_name: string;
  class_name: string;
  semester: number;
}

interface TeacherSubject {
  teacher_id: string;
  subject_id: string;
  section: string;
  semester: number;
  subjects?: Subject;
}

interface SubjectsListProps {
  subjects: TeacherSubject[];
  onNavigate: (path: string) => void;
  onRefresh: () => void;
  loading?: boolean;
}

const SubjectsList: React.FC<SubjectsListProps> = ({ subjects, onNavigate, onRefresh, loading = false }) => {
  const [search, setSearch] = useState('');

  const filteredSubjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return subjects;
    return subjects.filter((s) => {
      const code = String(s.subjects?.subject_code || '').toLowerCase();
      const name = String(s.subjects?.subject_name || '').toLowerCase();
      const cls = String(s.subjects?.class_name || '').toLowerCase();
      const sec = String(s.section || '').toLowerCase();
      const sem = String(s.semester || s.subjects?.semester || '').toLowerCase();
      return code.includes(q) || name.includes(q) || cls.includes(q) || sec.includes(q) || sem.includes(q);
    });
  }, [subjects, search]);

  const exportCSV = () => {
    const headers = ['Subject Code', 'Subject Name', 'Class', 'Section', 'Semester'];
    const rows = filteredSubjects.map((s) =>
      [
        s.subjects?.subject_code || '',
        s.subjects?.subject_name || '',
        s.subjects?.class_name || '',
        s.section || '',
        s.semester || s.subjects?.semester || '',
      ]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `teaching_subjects_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="tp-glass tp-card rounded-3xl p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-bold tracking-tight text-[color:var(--tp-text)]">Teaching Subjects</h3>
            <span className="tp-chip rounded-full px-2.5 py-0.5 text-xs font-semibold tabular-nums text-[color:var(--tp-text)]">
              {subjects.length}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[color:var(--tp-muted)]">
            Current semester assignments and course load
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {subjects.length > 0 && (
            <button
              type="button"
              onClick={exportCSV}
              className="tp-chip tp-hover flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-[color:var(--tp-text)] transition active:scale-95"
              title="Export subjects to CSV"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Export CSV</span>
            </button>
          )}
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="tp-chip tp-hover flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-[color:var(--tp-text)] transition active:scale-95 disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>{loading ? 'Refreshing...' : 'Refresh'}</span>
          </button>
        </div>
      </div>

      {subjects.length > 3 && (
        <div className="relative mb-4">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[color:var(--tp-muted)]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, code, section or semester"
            className="w-full rounded-2xl border border-[color:var(--tp-edge)] bg-[color:var(--tp-inset)] pl-9 pr-3 py-2 text-sm text-[color:var(--tp-text)] placeholder:text-[color:var(--tp-muted)] focus:outline-none focus:ring-2 focus:ring-blue-500/40"
          />
        </div>
      )}

      {loading && subjects.length === 0 ? (
        <div className="tp-inset text-center py-8 rounded-2xl border border-dashed border-[color:var(--tp-edge)]">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-2 border-[color:var(--tp-edge)] border-t-[#338ced] mb-3" />
          <h4 className="text-base font-semibold text-[color:var(--tp-text)] mb-1">Loading Subjects</h4>
          <p className="text-xs sm:text-sm text-[color:var(--tp-muted)]">Fetching your teaching assignments...</p>
        </div>
      ) : subjects.length === 0 ? (
        <div className="tp-inset text-center py-8 px-4 rounded-2xl border border-dashed border-[color:var(--tp-edge)]">
          <div className="text-4xl mb-3">📚</div>
          <h4 className="text-base font-semibold text-[color:var(--tp-text)] mb-1">No Subjects Assigned</h4>
          <p className="text-xs sm:text-sm text-[color:var(--tp-muted)] mb-4">
            No teaching assignments found for this teacher
          </p>
          <button
            type="button"
            onClick={onRefresh}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 text-xs sm:text-sm font-semibold transition active:scale-95"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh Data
          </button>
        </div>
      ) : filteredSubjects.length === 0 ? (
        <div className="tp-inset text-center py-8 px-4 rounded-2xl border border-dashed border-[color:var(--tp-edge)]">
          <p className="text-sm font-semibold text-[color:var(--tp-text)]">No matching subjects</p>
          <p className="text-xs text-[color:var(--tp-muted)] mt-1">Try a different subject code, name, or section.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {filteredSubjects.map((subject, index) => (
            <div
              key={`${subject.teacher_id}-${subject.subject_id}-${subject.section}-${index}`}
              className="tp-chip flex flex-col justify-between gap-3 rounded-2xl p-4 transition"
            >
              <div className="min-w-0">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="inline-flex items-center rounded-lg bg-blue-500/15 px-2.5 py-1 text-xs font-bold tracking-wide text-blue-500">
                    {subject.subjects?.subject_code || 'N/A'}
                  </span>
                  <span className="text-xs font-medium text-[color:var(--tp-muted)]">
                    Sem {subject.semester || subject.subjects?.semester || '—'}
                  </span>
                </div>
                <h4 className="font-bold text-base text-[color:var(--tp-text)] break-words">
                  {subject.subjects?.subject_name || 'Unknown Subject'}
                </h4>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-[color:var(--tp-muted)] break-words">
                  <BookOpen className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {subject.subjects?.class_name || 'N/A'} • Section {subject.section || '—'}
                  </span>
                </p>
              </div>

              <button
                type="button"
                onClick={() => onNavigate(`attendance/${subject.subject_id}`)}
                className="tp-hover inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[color:var(--tp-edge)] px-3 py-2 text-xs font-semibold text-[color:var(--tp-text)] transition active:scale-[0.98]"
              >
                <ClipboardCheck className="w-3.5 h-3.5" />
                <span>Attendance</span>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SubjectsList;
