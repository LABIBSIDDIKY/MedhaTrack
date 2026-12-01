import React, { useMemo, useState } from 'react';
import { Download, Eye, FileText, Lock } from 'lucide-react';
import { usePrototypeStore } from '../../context/PrototypeStore';
import { LectureNote } from '../../types/medhatrack';
import { SearchInput } from '../../components/common/SearchInput';
import { Modal } from '../../components/common/Modal';
import { matchesNameQuery } from '../../utils/search';

export const StudentNotesPage: React.FC = () => {
  const { db, activeStudentId } = usePrototypeStore();
  const [selectedCourseId, setSelectedCourseId] = useState<string>('all');
  const [query, setQuery] = useState('');
  const [previewNote, setPreviewNote] = useState<LectureNote | null>(null);

  const enrolledCourseIds = useMemo(
    () =>
      new Set(
        db.studentCourses
          .filter((sc) => sc.studentId === activeStudentId)
          .map((sc) => sc.courseId)
      ),
    [db.studentCourses, activeStudentId]
  );

  const enrolledCourses = useMemo(
    () => db.courses.filter((c) => enrolledCourseIds.has(c.id)),
    [db.courses, enrolledCourseIds]
  );

  const authorizedNotes = useMemo(
    () =>
      db.lectureNotes.filter((note) => {
        if (!enrolledCourseIds.has(note.courseId)) return false;
        if (selectedCourseId !== 'all' && note.courseId !== selectedCourseId) {
          return false;
        }
        if (query.trim()) {
          return matchesNameQuery(`${note.title} ${note.fileName}`, query);
        }
        return true;
      }),
    [db.lectureNotes, enrolledCourseIds, selectedCourseId, query]
  );

  const handleSimulatedDownload = (note: LectureNote) => {
    const content = `MedhaTrack Authorized Lecture Note Preview\nTitle: ${note.title}\nFile: ${note.fileName}\nAccess Scope: Enrolled Student Only (Private Storage in Build Phase)`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${note.title.replace(/\s+/g, '_')}_Preview.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-ink">Lecture Notes</h1>
          <p className="text-sm text-muted mt-1">
            Scoped strictly to your enrolled courses. Protected via private signed storage in the Build Phase.
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30">
          <Lock className="w-3.5 h-3.5" /> Enrolled Access Verified
        </span>
      </div>

      <div className="glass-panel p-4 flex flex-col sm:flex-row gap-3">
        <SearchInput
          value={query}
          onChange={setQuery}
          placeholder="Search lecture note title or file name..."
          className="flex-1"
        />
        <select
          aria-label="Filter notes by course"
          value={selectedCourseId}
          onChange={(e) => setSelectedCourseId(e.target.value)}
          className="px-3.5 py-2.5 rounded-xl bg-elevated border border-borderSubtle text-sm text-ink focus:outline-none focus:border-blue-500"
        >
          <option value="all">All Enrolled Subjects</option>
          {enrolledCourses.map((c) => (
            <option key={c.id} value={c.id}>
              {c.code} — {c.title}
            </option>
          ))}
        </select>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {authorizedNotes.map((note) => {
          const course = db.courses.find((c) => c.id === note.courseId);
          const lecture = db.lectures.find((l) => l.id === note.lectureId);

          return (
            <div
              key={note.id}
              className="glass-panel p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-md bg-blue-500/12 text-blue-700 dark:text-brand-300">
                    {course?.code} • Lecture #{lecture?.lectureNumber}
                  </span>
                  <span className="text-[11px] font-mono text-muted">
                    {note.fileSizeLabel}
                  </span>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-violet-500/12 text-violet-600 flex items-center justify-center shrink-0">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="font-bold text-sm text-ink">{note.title}</h2>
                    <p className="text-xs text-muted mt-0.5">{note.fileName}</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-borderSubtle/70">
                <button
                  type="button"
                  onClick={() => setPreviewNote(note)}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-elevated hover:bg-borderSubtle/60 border border-borderSubtle text-xs font-semibold text-ink fluid-interactive"
                >
                  <Eye className="w-3.5 h-3.5 text-blue-600" />
                  <span>Preview</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSimulatedDownload(note)}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold fluid-interactive"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <Modal
        open={Boolean(previewNote)}
        onClose={() => setPreviewNote(null)}
        title={previewNote?.title ?? 'Note Preview'}
        subtitle={previewNote?.fileName}
      >
        {previewNote && (
          <div className="space-y-4 text-xs sm:text-sm text-muted">
            <p className="leading-relaxed">
              This is a Round 1 static document preview for{' '}
              <strong className="text-ink">{previewNote.fileName}</strong> ({previewNote.fileSizeLabel}).
              During the Dec 11–20 Build Phase, authorized students will stream and download encrypted lecture files via time-limited Supabase Storage signed URLs.
            </p>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => handleSimulatedDownload(previewNote)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Summary Copy</span>
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};