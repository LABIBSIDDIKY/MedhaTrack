import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowUpDown,
  BookOpen,
  Calendar,
  Download,
  FileText,
  Filter,
  User,
} from 'lucide-react';
import { usePrototypeStore } from '../../context/PrototypeStore';
import { SearchInput } from '../../components/common/SearchInput';
import { matchesNameQuery } from '../../utils/search';
import { triggerPastPaperDownload } from '../../utils/pdfMock';
import { MOTION_TRANSITIONS } from '../../utils/motion';

type PastPaperSortKey =
  | 'year_desc'
  | 'year_asc'
  | 'teacher_asc'
  | 'course_asc';

export const StudentPastQuestionsPage: React.FC = () => {
  const { db } = usePrototypeStore();

  const [query, setQuery] = useState('');
  const [selectedTeacherId, setSelectedTeacherId] = useState<string>('all');
  const [selectedCourseCode, setSelectedCourseCode] = useState<string>('all');
  const [selectedYear, setSelectedYear] = useState<string>('all');
  const [sortBy, setSortBy] = useState<PastPaperSortKey>('year_desc');

  const teacherOptions = useMemo(() => {
    const map = new Map<string, string>();
    for (const p of db.previousQuestions) {
      map.set(p.teacherId, p.teacherName);
    }
    return Array.from(map.entries()).sort((a, b) => a[1].localeCompare(b[1]));
  }, [db.previousQuestions]);

  const courseOptions = useMemo(() => {
    const map = new Map<string, string>();
    for (const p of db.previousQuestions) {
      map.set(p.courseCode, `${p.courseCode} — ${p.courseTitle}`);
    }
    return Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [db.previousQuestions]);

  const yearOptions = useMemo(() => {
    const years = Array.from(new Set(db.previousQuestions.map((p) => p.examYear)));
    return years.sort((a, b) => b - a);
  }, [db.previousQuestions]);

  const filteredAndSorted = useMemo(() => {
    const filtered = db.previousQuestions.filter((paper) => {
      if (selectedTeacherId !== 'all' && paper.teacherId !== selectedTeacherId) {
        return false;
      }
      if (selectedCourseCode !== 'all' && paper.courseCode !== selectedCourseCode) {
        return false;
      }
      if (selectedYear !== 'all' && String(paper.examYear) !== selectedYear) {
        return false;
      }
      if (query.trim()) {
        const searchable = `${paper.title} ${paper.teacherName} ${paper.courseCode} ${paper.courseTitle} ${paper.examYear} ${paper.termLabel} ${paper.examCategory}`;
        return matchesNameQuery(searchable, query);
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      switch (sortBy) {
        case 'year_desc':
          return b.examYear - a.examYear || a.courseCode.localeCompare(b.courseCode);
        case 'year_asc':
          return a.examYear - b.examYear || a.courseCode.localeCompare(b.courseCode);
        case 'teacher_asc':
          return (
            a.teacherName.localeCompare(b.teacherName) ||
            a.courseCode.localeCompare(b.courseCode) ||
            b.examYear - a.examYear
          );
        case 'course_asc':
          return (
            a.courseCode.localeCompare(b.courseCode) ||
            b.examYear - a.examYear ||
            a.teacherName.localeCompare(b.teacherName)
          );
      }
    });
  }, [
    db.previousQuestions,
    selectedTeacherId,
    selectedCourseCode,
    selectedYear,
    query,
    sortBy,
  ]);

  const hasActiveFilters =
    query.trim() !== '' ||
    selectedTeacherId !== 'all' ||
    selectedCourseCode !== 'all' ||
    selectedYear !== 'all';

  const resetFilters = () => {
    setQuery('');
    setSelectedTeacherId('all');
    setSelectedCourseCode('all');
    setSelectedYear('all');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-ink">Previous Question Archive</h1>
        <p className="text-sm text-muted mt-1">
          Search, sort, and download past exam PDFs by teacher, course, and year.
        </p>
      </div>

      {/* Search, Filter & Sort Controls */}
      <div className="glass-panel p-4 sm:p-5 space-y-4">
        <div className="grid lg:grid-cols-12 gap-3">
          <div className="lg:col-span-5">
            <SearchInput
              value={query}
              onChange={setQuery}
              placeholder="Search by teacher name, course code, title, or year..."
              ariaLabel="Search previous question papers"
            />
          </div>

          <div className="lg:col-span-7 grid sm:grid-cols-4 gap-2.5">
            <select
              aria-label="Filter by teacher"
              value={selectedTeacherId}
              onChange={(e) => setSelectedTeacherId(e.target.value)}
              className="px-3 py-2.5 rounded-xl bg-elevated border border-borderSubtle text-xs sm:text-sm text-ink focus:outline-none focus:border-blue-500"
            >
              <option value="all">All Teachers</option>
              {teacherOptions.map(([id, name]) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by course"
              value={selectedCourseCode}
              onChange={(e) => setSelectedCourseCode(e.target.value)}
              className="px-3 py-2.5 rounded-xl bg-elevated border border-borderSubtle text-xs sm:text-sm text-ink focus:outline-none focus:border-blue-500"
            >
              <option value="all">All Courses</option>
              {courseOptions.map(([code, label]) => (
                <option key={code} value={code}>
                  {label}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by year"
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="px-3 py-2.5 rounded-xl bg-elevated border border-borderSubtle text-xs sm:text-sm text-ink focus:outline-none focus:border-blue-500"
            >
              <option value="all">All Years</option>
              {yearOptions.map((yr) => (
                <option key={yr} value={String(yr)}>
                  {yr}
                </option>
              ))}
            </select>

            <div className="relative">
              <ArrowUpDown className="w-3.5 h-3.5 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                aria-label="Sort previous questions"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as PastPaperSortKey)}
                className="w-full pl-8 pr-3 py-2.5 rounded-xl bg-elevated border border-borderSubtle text-xs sm:text-sm text-ink focus:outline-none focus:border-blue-500"
              >
                <option value="year_desc">Sort: Year (Newest)</option>
                <option value="year_asc">Sort: Year (Oldest)</option>
                <option value="teacher_asc">Sort: Teacher (A–Z)</option>
                <option value="course_asc">Sort: Course (A–Z)</option>
              </select>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
          <span className="inline-flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5 text-blue-600" />
            Showing <strong className="text-ink">{filteredAndSorted.length}</strong> of{' '}
            {db.previousQuestions.length} archived PDFs
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-blue-600 dark:text-brand-400 hover:underline font-semibold"
            >
              Clear all filters
            </button>
          )}
        </div>
      </div>

      {/* Results Grid */}
      {filteredAndSorted.length === 0 ? (
        <div className="glass-panel p-10 text-center space-y-2">
          <p className="text-sm font-bold text-ink">
            No matching previous question PDFs found.
          </p>
          <p className="text-xs text-muted">
            Try clearing a filter or searching with a different teacher name, course code, or year.
          </p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredAndSorted.map((paper) => (
            <motion.article
              key={paper.id}
              whileHover={{ y: -2 }}
              transition={MOTION_TRANSITIONS.hover}
              className="glass-panel p-5 flex flex-col justify-between gap-4 transform-gpu"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="w-10 h-10 rounded-xl bg-rose-500/12 text-rose-600 flex items-center justify-center shrink-0">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-blue-500/12 text-blue-700 dark:text-brand-300">
                      {paper.courseCode}
                    </span>
                    <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-elevated border border-borderSubtle text-muted">
                      {paper.examCategory}
                    </span>
                  </div>
                </div>

                <div>
                  <h2 className="font-bold text-base text-ink leading-snug">
                    {paper.title}
                  </h2>
                  <p className="text-xs text-muted mt-1">{paper.courseTitle}</p>
                </div>

                <div className="space-y-1.5 text-xs text-muted pt-2 border-t border-borderSubtle/70">
                  <p className="flex items-center gap-2">
                    <User className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                    <span className="truncate font-medium text-ink">
                      {paper.teacherName}
                    </span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                    <span>
                      {paper.termLabel} • Year {paper.examYear}
                    </span>
                  </p>
                  <p className="flex items-center gap-2">
                    <BookOpen className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                    <span className="truncate">
                      {paper.fileName} ({paper.fileSizeLabel})
                    </span>
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => triggerPastPaperDownload(paper)}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold fluid-interactive"
              >
                <Download className="w-4 h-4" />
                <span>Download PDF</span>
              </button>
            </motion.article>
          ))}
        </div>
      )}
    </div>
  );
};