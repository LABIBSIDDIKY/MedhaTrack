import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  Calendar,
  Download,
  FileText,
  FileUp,
  ShieldCheck,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { usePrototypeStore } from '../../context/PrototypeStore';
import { PastExamCategory } from '../../types/medhatrack';
import { PlaceholderNoticeBanner } from '../../components/common/MetricPrimitives';
import { triggerPastPaperDownload } from '../../utils/pdfMock';

const CATEGORIES: PastExamCategory[] = ['Final', 'Midterm', 'Class Test', 'Quiz'];

function formatFileSize(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export const TeacherPastQuestionsPage: React.FC = () => {
  const { db, activeTeacherId, addPreviousQuestion, deletePreviousQuestion } =
    usePrototypeStore();

  const activeTeacher = db.profiles.find((p) => p.id === activeTeacherId);

  const assignedCourses = useMemo(() => {
    const courseIds = new Set(
      db.teacherCourses
        .filter((tc) => tc.teacherId === activeTeacherId)
        .map((tc) => tc.courseId)
    );
    return db.courses.filter((c) => courseIds.has(c.id));
  }, [db.teacherCourses, db.courses, activeTeacherId]);

  const mySubmittedPapers = useMemo(
    () =>
      db.previousQuestions
        .filter((pq) => pq.teacherId === activeTeacherId)
        .sort(
          (a, b) =>
            b.examYear - a.examYear || b.uploadedAt.localeCompare(a.uploadedAt)
        ),
    [db.previousQuestions, activeTeacherId]
  );

  const [courseId, setCourseId] = useState(assignedCourses[0]?.id ?? '');
  const [title, setTitle] = useState('');
  const [examYear, setExamYear] = useState<number>(2025);
  const [termLabel, setTermLabel] = useState('Fall 2025');
  const [examCategory, setExamCategory] = useState<PastExamCategory>('Final');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const file = e.target.files?.[0] ?? null;
    if (!file) {
      setSelectedFile(null);
      return;
    }
    const isPdf =
      file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      setSelectedFile(null);
      setError('Only PDF (.pdf) files are accepted for previous question submissions.');
      return;
    }
    setSelectedFile(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    const course = assignedCourses.find((c) => c.id === courseId);
    if (!course) {
      setError('Please select one of your assigned courses.');
      return;
    }
    if (!title.trim()) {
      setError('Please enter a clear exam title.');
      return;
    }
    if (examYear < 2000 || examYear > 2026) {
      setError('Please enter a valid past exam year between 2000 and 2026.');
      return;
    }
    if (!selectedFile) {
      setError('Please attach a PDF file before submitting.');
      return;
    }

    const localObjectUrl = URL.createObjectURL(selectedFile);

    addPreviousQuestion({
      title: title.trim(),
      courseId: course.id,
      courseCode: course.code,
      courseTitle: course.title,
      teacherId: activeTeacherId,
      teacherName: activeTeacher?.fullName ?? 'Assigned Teacher',
      examYear,
      termLabel: termLabel.trim() || `${examYear}`,
      examCategory,
      fileName: selectedFile.name,
      fileSizeLabel: formatFileSize(selectedFile.size),
      uploadedAt: new Date().toISOString(),
      accessScope: 'enrolled_and_department_only',
      localObjectUrl,
    });

    setTitle('');
    setSelectedFile(null);
    setSuccessMsg(
      `"${selectedFile.name}" published to the Previous Question Archive.`
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-ink">
            Submit Previous Question Papers (PDF)
          </h1>
          <p className="text-sm text-muted mt-1">
            Upload archived exam PDFs for your assigned subjects so students can search and download past papers.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full bg-blue-500/12 text-blue-700 dark:text-brand-300 border border-blue-200 dark:border-brand-500/25">
          <ShieldCheck className="w-3.5 h-3.5" />
          Teacher-Only • Assigned Subjects Only
        </span>
      </div>

      <PlaceholderNoticeBanner
        title="Round 1 Client-Side PDF Simulation"
        detail="Uploaded PDFs stay in local browser memory for this demo session. Uploading past papers never awards Teacher Leaderboard points."
      />

      <div className="grid lg:grid-cols-5 gap-6 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-2 glass-panel p-5 space-y-4"
        >
          <div className="flex items-center gap-2.5">
            <FileUp className="w-5 h-5 text-blue-600" />
            <h2 className="text-base font-bold text-ink">Upload Past Paper PDF</h2>
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-muted">Assigned Course *</span>
            <select
              value={courseId}
              onChange={(e) => setCourseId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-borderSubtle text-sm text-ink"
            >
              {assignedCourses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.code} — {c.title} ({c.section})
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-muted">Exam Paper Title *</span>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Final Examination — Routing & Security"
              className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-borderSubtle text-sm text-ink"
            />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-muted">Exam Year *</span>
              <input
                type="number"
                min={2000}
                max={2026}
                value={examYear}
                onChange={(e) => setExamYear(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-borderSubtle text-sm text-ink"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-muted">Category</span>
              <select
                value={examCategory}
                onChange={(e) => setExamCategory(e.target.value as PastExamCategory)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-borderSubtle text-sm text-ink"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-muted">Semester / Term Label</span>
            <input
              type="text"
              value={termLabel}
              onChange={(e) => setTermLabel(e.target.value)}
              placeholder="e.g., Fall 2025"
              className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-borderSubtle text-sm text-ink"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-muted">Question Paper PDF *</span>
            <div className="rounded-xl border-2 border-dashed border-borderSubtle hover:border-blue-500/60 bg-elevated/70 p-4 text-center cursor-pointer fluid-interactive">
              <input
                type="file"
                accept="application/pdf,.pdf"
                onChange={handleFileSelect}
                className="hidden"
              />
              <UploadCloud className="w-7 h-7 text-blue-600 mx-auto mb-1.5" />
              {selectedFile ? (
                <div className="text-xs">
                  <p className="font-semibold text-ink truncate">{selectedFile.name}</p>
                  <p className="text-muted mt-0.5">
                    {formatFileSize(selectedFile.size)} • PDF Ready
                  </p>
                </div>
              ) : (
                <div className="text-xs text-muted">
                  <p className="font-semibold text-ink">Click to choose a .PDF file</p>
                  <p className="mt-0.5">Strict PDF-only validation</p>
                </div>
              )}
            </div>
          </label>

          {error && <p className="text-xs font-semibold text-rose-600">{error}</p>}
          {successMsg && (
            <p className="text-xs font-semibold text-emerald-600">{successMsg}</p>
          )}

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold fluid-interactive"
          >
            <FileUp className="w-4 h-4" />
            <span>Publish Previous Question PDF</span>
          </button>
        </form>

        <div className="lg:col-span-3 glass-panel p-5 space-y-4">
          <div>
            <h2 className="text-base font-bold text-ink">Your Submitted Past Papers</h2>
            <p className="text-xs text-muted">
              {mySubmittedPapers.length} archived PDF{mySubmittedPapers.length === 1 ? '' : 's'}
            </p>
          </div>

          <ul className="space-y-3">
            {mySubmittedPapers.map((paper) => (
              <motion.li
                key={paper.id}
                layout="position"
                className="rounded-xl bg-elevated/80 border border-borderSubtle p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-rose-500/12 text-rose-600 flex items-center justify-center shrink-0">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-blue-500/12 text-blue-700 dark:text-brand-300">
                        {paper.courseCode}
                      </span>
                      <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-white/80 dark:bg-surface border border-borderSubtle text-muted">
                        {paper.examCategory}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] text-muted">
                        <Calendar className="w-3 h-3" /> {paper.termLabel} ({paper.examYear})
                      </span>
                    </div>
                    <p className="font-bold text-sm text-ink mt-1 truncate">
                      {paper.title}
                    </p>
                    <p className="text-xs text-muted truncate">
                      {paper.fileName} • {paper.fileSizeLabel}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => triggerPastPaperDownload(paper)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/90 dark:bg-surface hover:bg-elevated border border-borderSubtle text-xs font-semibold text-ink fluid-interactive"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>PDF</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => deletePreviousQuestion(paper.id)}
                    aria-label={`Delete ${paper.title}`}
                    className="p-2 rounded-lg text-rose-600 hover:bg-rose-500/12 fluid-interactive"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </motion.li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};