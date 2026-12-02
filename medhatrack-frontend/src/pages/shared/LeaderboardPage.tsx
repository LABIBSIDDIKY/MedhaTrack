import React, { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  EyeOff,
  Filter,
  ShieldCheck,
  Sparkles,
  Trophy,
} from 'lucide-react';
import {
  getTierFromInstitutionalId,
  usePrototypeStore,
} from '../../context/PrototypeStore';
import { AcademicSemester, AcademicYear } from '../../types/medhatrack';
import {
  applyLeaderboardWindow,
  buildStudentCombinedLeaderboard,
  buildStudentIndividualLeaderboard,
  buildTeacherCombinedLeaderboard,
  buildTeacherSubjectLeaderboardByCode,
  SortDirection,
  sortTeacherSubjectRankings,
  TeacherRankSortField,
} from '../../utils/metrics';
import { searchLeaderboardByName } from '../../utils/search';
import { SearchInput } from '../../components/common/SearchInput';
import { LeaderboardPodium } from '../../components/leaderboard/LeaderboardPodium';
import { LeaderboardTable } from '../../components/leaderboard/LeaderboardTable';

type LeaderboardCategory =
  | 'student_individual'
  | 'student_combined'
  | 'teacher_individual'
  | 'teacher_combined';

function getCourseTier(
  courseId: string,
  courses: typeof import('../../data/mockDatabase').INITIAL_MOCK_DB.courses,
  teacherCourses: typeof import('../../data/mockDatabase').INITIAL_MOCK_DB.teacherCourses,
  profiles: typeof import('../../data/mockDatabase').INITIAL_MOCK_DB.profiles
): '1' | '2' | '3' | null {
  const course = courses.find((c) => c.id === courseId);
  if (!course) return null;

  // Match via assigned teacher's institutional ID first (7-digit: L GG SSSS)
  const assignedTeacher = teacherCourses
    .filter((tc) => tc.courseId === courseId)
    .map((tc) => profiles.find((p) => p.id === tc.teacherId))
    .find((p) => p && getTierFromInstitutionalId(p.institutionalId));

  if (assignedTeacher) {
    return getTierFromInstitutionalId(assignedTeacher.institutionalId);
  }

  // Fallback by term/department naming
  const termLower = course.offeringTerm.toLowerCase();
  const deptLower = course.department.toLowerCase();
  if (termLower.includes('ssc') || deptLower.startsWith('school')) return '1';
  if (termLower.includes('hsc') || deptLower.startsWith('college')) return '2';
  return '3';
}

function reindexCompetitionRanks<T extends { score: number; rank: number }>(
  entries: T[]
): T[] {
  return entries.map((entry, idx) => {
    if (idx === 0) return { ...entry, rank: 1 };
    const prev = entries[idx - 1];
    return {
      ...entry,
      rank: prev.score === entry.score ? prev.rank : idx + 1,
    };
  });
}

export const LeaderboardPage: React.FC<{ role: 'student' | 'teacher' }> = ({
  role,
}) => {
  const { db, activeStudentId, activeTeacherId, activeTier } =
    usePrototypeStore();
  const currentUserId = role === 'student' ? activeStudentId : activeTeacherId;

  const [category, setCategory] = useState<LeaderboardCategory>(
    role === 'student' ? 'student_individual' : 'teacher_individual'
  );
  const [nameQuery, setNameQuery] = useState('');

  // Year -> Semester -> Subject hierarchy filters
  const [yearFilter, setYearFilter] = useState<string>('all');
  const [semesterFilter, setSemesterFilter] = useState<string>('all');
  const [selectedCourseId, setSelectedCourseId] = useState<string>('crs-cn-a');
  const [selectedSubjectCode, setSelectedSubjectCode] = useState<string>('CSE-341');

  // Teacher per-subject sorting controls
  const [teacherSortBy, setTeacherSortBy] =
    useState<TeacherRankSortField>('rank');
  const [teacherSortDir, setTeacherSortDir] = useState<SortDirection>('asc');

  const visibility = db.institutionSettings.teacherLeaderboardStudentVisibility;
  const isTeacherBoard =
    category === 'teacher_individual' || category === 'teacher_combined';
  const hiddenFromStudents =
    role === 'student' && isTeacherBoard && visibility === 'faculty_admin_only';

  // Scope profiles and courses strictly to the active institution tier ('1', '2', or '3')
  const tierProfiles = useMemo(
    () =>
      db.profiles.filter(
        (p) =>
          !activeTier || getTierFromInstitutionalId(p.institutionalId) === activeTier
      ),
    [db.profiles, activeTier]
  );

  const tierProfileIds = useMemo(
    () => new Set(tierProfiles.map((p) => p.id)),
    [tierProfiles]
  );

  const tierCourses = useMemo(
    () =>
      db.courses.filter((c) => {
        if (!activeTier) return true;
        return getCourseTier(c.id, db.courses, db.teacherCourses, db.profiles) === activeTier;
      }),
    [db.courses, db.teacherCourses, db.profiles, activeTier]
  );

  const filteredCourseOfferings = useMemo(
    () =>
      tierCourses.filter((c) => {
        if (
          yearFilter !== 'all' &&
          c.catalogYear !== (Number(yearFilter) as AcademicYear)
        ) {
          return false;
        }
        if (
          semesterFilter !== 'all' &&
          c.catalogSemester !== (Number(semesterFilter) as AcademicSemester)
        ) {
          return false;
        }
        return true;
      }),
    [tierCourses, yearFilter, semesterFilter]
  );

  const uniqueSubjects = useMemo(() => {
    const map = new Map<string, { code: string; title: string }>();
    for (const c of filteredCourseOfferings) {
      if (!map.has(c.code)) map.set(c.code, { code: c.code, title: c.title });
    }
    return Array.from(map.values()).sort((a, b) => a.code.localeCompare(b.code));
  }, [filteredCourseOfferings]);

  const activeCourseId = filteredCourseOfferings.some(
    (c) => c.id === selectedCourseId
  )
    ? selectedCourseId
    : (filteredCourseOfferings[0]?.id ?? '');

  const activeSubjectCode = uniqueSubjects.some(
    (s) => s.code === selectedSubjectCode
  )
    ? selectedSubjectCode
    : (uniqueSubjects[0]?.code ?? '');

  const tierBadgeText =
    activeTier === '1'
      ? 'School (SSC) Tier'
      : activeTier === '2'
      ? 'College (HSC) Tier'
      : activeTier === '3'
      ? 'University Tier'
      : 'All Tiers';

  // Compute Leaderboard Entries isolated to activeTier
  const { podiumEntries, tableEntries } = useMemo(() => {
    if (hiddenFromStudents) {
      return { podiumEntries: [], tableEntries: [] };
    }

    if (category === 'student_individual') {
      const full = reindexCompetitionRanks(
        buildStudentIndividualLeaderboard(
          activeCourseId,
          tierProfiles,
          db.studentCourses,
          db.attempts,
          { 'stu-diya': 1, 'stu-aarav': 2 }
        ).filter((e) => tierProfileIds.has(e.profileId))
      );
      const windowed = applyLeaderboardWindow(
        full,
        currentUserId,
        db.institutionSettings.studentLeaderboardWindowMode
      );
      const searched = searchLeaderboardByName(windowed, nameQuery);
      return { podiumEntries: full.slice(0, 3), tableEntries: searched };
    }

    if (category === 'student_combined') {
      const full = reindexCompetitionRanks(
        buildStudentCombinedLeaderboard(
          tierProfiles,
          db.studentCourses,
          db.attempts,
          { 'stu-aarav': 2, 'stu-diya': 1 }
        ).filter((e) => tierProfileIds.has(e.profileId))
      );
      const windowed = applyLeaderboardWindow(
        full,
        currentUserId,
        db.institutionSettings.studentLeaderboardWindowMode
      );
      const searched = searchLeaderboardByName(windowed, nameQuery);
      return { podiumEntries: full.slice(0, 3), tableEntries: searched };
    }

    if (category === 'teacher_individual') {
      const ranked = reindexCompetitionRanks(
        buildTeacherSubjectLeaderboardByCode(
          activeSubjectCode,
          tierProfiles,
          tierCourses,
          db.teacherCourses,
          db.attempts,
          { 'tch-sharma': 1, 'tch-rahman': 2, 'tch-verma': 3 }
        ).filter((e) => tierProfileIds.has(e.profileId))
      );
      const visible =
        role === 'student' && visibility === 'top_highlights_only'
          ? ranked.slice(0, 3)
          : ranked;
      const searched = searchLeaderboardByName(visible, nameQuery);
      const sorted = sortTeacherSubjectRankings(
        searched,
        teacherSortBy,
        teacherSortDir
      );
      return { podiumEntries: ranked.slice(0, 3), tableEntries: sorted };
    }

    // teacher_combined
    const combined = reindexCompetitionRanks(
      buildTeacherCombinedLeaderboard(
        tierProfiles,
        tierCourses,
        db.teacherCourses,
        db.attempts,
        { 'tch-sharma': 2, 'tch-rahman': 1 }
      ).filter((e) => tierProfileIds.has(e.profileId))
    );
    const visible =
      role === 'student' && visibility === 'top_highlights_only'
        ? combined.slice(0, 3)
        : combined;
    const searched = searchLeaderboardByName(visible, nameQuery);
    return { podiumEntries: combined.slice(0, 3), tableEntries: searched };
  }, [
    hiddenFromStudents,
    category,
    activeCourseId,
    activeSubjectCode,
    tierProfiles,
    tierProfileIds,
    tierCourses,
    db,
    currentUserId,
    nameQuery,
    role,
    visibility,
    teacherSortBy,
    teacherSortDir,
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-ink flex items-center gap-2.5">
            <Trophy className="w-6 h-6 text-amber-500" />
            <span>Academic Leaderboards</span>
          </h1>
          <p className="text-sm text-muted mt-1">
            First-attempt understanding for students; normalized collective outcomes for teachers. Exact ties share rank.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full bg-indigo-500/12 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-500/25">
            {tierBadgeText}
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full bg-blue-500/12 text-blue-700 dark:text-brand-300 border border-blue-200 dark:border-brand-500/25">
            <ShieldCheck className="w-3.5 h-3.5" />
            Competition Ranking (1, 2, 3, 3, 5)
          </span>
        </div>
      </div>

      {/* 4 Category Switcher */}
      <div className="glass-panel p-1.5 grid sm:grid-cols-2 lg:grid-cols-4 gap-1.5">
        {[
          { id: 'student_individual', label: 'Student • Individual Subject' },
          { id: 'student_combined', label: 'Student • Combined Subjects' },
          { id: 'teacher_individual', label: 'Teacher • Individual Subject' },
          { id: 'teacher_combined', label: 'Teacher • Combined Subjects' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setCategory(tab.id as LeaderboardCategory)}
            className={`px-3.5 py-2.5 rounded-xl text-xs font-bold fluid-interactive ${
              category === tab.id
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-sm'
                : 'text-muted hover:text-ink hover:bg-elevated'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Filters, Search & Teacher Rank Sort Bar */}
      <div className="glass-panel p-4 space-y-3">
        <div className="grid md:grid-cols-12 gap-3">
          <div className="md:col-span-4">
            <SearchInput
              value={nameQuery}
              onChange={setNameQuery}
              placeholder={
                isTeacherBoard
                  ? 'Search teacher by name...'
                  : 'Search student by name...'
              }
            />
          </div>

          {(category === 'student_individual' ||
            category === 'teacher_individual') && (
            <>
              <select
                aria-label="Filter by Year"
                value={yearFilter}
                onChange={(e) => setYearFilter(e.target.value)}
                className="md:col-span-2 px-3 py-2.5 rounded-xl bg-elevated border border-borderSubtle text-xs sm:text-sm text-ink"
              >
                <option value="all">All Years</option>
                <option value="1">Year 1</option>
                <option value="2">Year 2</option>
                <option value="3">Year 3</option>
                <option value="4">Year 4</option>
              </select>

              <select
                aria-label="Filter by Semester"
                value={semesterFilter}
                onChange={(e) => setSemesterFilter(e.target.value)}
                className="md:col-span-2 px-3 py-2.5 rounded-xl bg-elevated border border-borderSubtle text-xs sm:text-sm text-ink"
              >
                <option value="all">All Semesters</option>
                <option value="1">Semester 1</option>
                <option value="2">Semester 2</option>
              </select>

              {category === 'student_individual' ? (
                <select
                  aria-label="Select Subject Section"
                  value={activeCourseId}
                  onChange={(e) => setSelectedCourseId(e.target.value)}
                  className="md:col-span-4 px-3 py-2.5 rounded-xl bg-elevated border border-borderSubtle text-xs sm:text-sm text-ink"
                >
                  {filteredCourseOfferings.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.code} — {c.title} ({c.section})
                    </option>
                  ))}
                </select>
              ) : (
                <select
                  aria-label="Select Subject Code"
                  value={activeSubjectCode}
                  onChange={(e) => setSelectedSubjectCode(e.target.value)}
                  className="md:col-span-4 px-3 py-2.5 rounded-xl bg-elevated border border-borderSubtle text-xs sm:text-sm text-ink"
                >
                  {uniqueSubjects.map((s) => (
                    <option key={s.code} value={s.code}>
                      {s.code} — {s.title}
                    </option>
                  ))}
                </select>
              )}
            </>
          )}
        </div>

        {/* Sort Teachers by Rank Controls (Category 3) */}
        {category === 'teacher_individual' && !hiddenFromStudents && (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-borderSubtle text-xs">
            <span className="inline-flex items-center gap-1.5 text-muted">
              <Filter className="w-3.5 h-3.5 text-blue-600" />
              Comparing teachers teaching comparable sections of{' '}
              <strong className="text-ink">{activeSubjectCode}</strong>
            </span>

            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 font-semibold text-muted">
                <ArrowUpDown className="w-3.5 h-3.5 text-blue-600" />
                Sort Teachers:
              </span>

              <select
                aria-label="Sort teacher leaderboard field"
                value={teacherSortBy}
                onChange={(e) =>
                  setTeacherSortBy(e.target.value as TeacherRankSortField)
                }
                className="px-3 py-1.5 rounded-lg bg-elevated border border-borderSubtle text-xs font-semibold text-ink"
              >
                <option value="rank">Rank</option>
                <option value="score">Normalized Score</option>
                <option value="rankDelta">Rank Movement</option>
                <option value="name">Teacher Name</option>
              </select>

              <button
                type="button"
                onClick={() =>
                  setTeacherSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'))
                }
                className="px-3 py-1.5 rounded-lg bg-blue-600/10 hover:bg-blue-600/15 border border-blue-200 dark:border-brand-500/30 text-blue-700 dark:text-brand-300 font-bold fluid-interactive"
              >
                {teacherSortBy === 'rank'
                  ? teacherSortDir === 'asc'
                    ? 'Rank: #1 → #N'
                    : 'Rank: #N → #1'
                  : teacherSortDir === 'asc'
                    ? 'Ascending ↑'
                    : 'Descending ↓'}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Privacy Notice if Teacher Leaderboard is Restricted */}
      {hiddenFromStudents ? (
        <div className="glass-panel p-10 text-center space-y-2">
          <EyeOff className="w-8 h-8 text-amber-500 mx-auto" />
          <h2 className="text-base font-bold text-ink">
            Teacher Leaderboards Restricted by Institution Policy
          </h2>
          <p className="text-xs text-muted max-w-md mx-auto">
            Your institution currently limits Teacher Leaderboard visibility to Faculty &amp; Administration.
          </p>
        </div>
      ) : (
        <>
          {role === 'student' &&
            isTeacherBoard &&
            visibility === 'top_highlights_only' && (
              <div className="rounded-xl bg-amber-500/10 border border-amber-300 dark:border-amber-500/30 px-4 py-2.5 text-xs text-amber-900 dark:text-amber-200 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
                <span>
                  Institution Visibility Mode: <strong>Top Highlights Only</strong> (showing Top 3 teachers).
                </span>
              </div>
            )}

          <LeaderboardPodium
            entries={podiumEntries}
            highlightProfileId={currentUserId}
          />

          <LeaderboardTable
            entries={tableEntries}
            highlightProfileId={currentUserId}
            showSectionColumn={category === 'teacher_individual'}
          />
        </>
      )}
    </div>
  );
};import React, { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  EyeOff,
  Filter,
  ShieldCheck,
  Sparkles,
  Trophy,
} from 'lucide-react';
import {
  getTierFromInstitutionalId,
  usePrototypeStore,
} from '../../context/PrototypeStore';
import { AcademicSemester, AcademicYear } from '../../types/medhatrack';
import {
  applyLeaderboardWindow,
  buildStudentCombinedLeaderboard,
  buildStudentIndividualLeaderboard,
  buildTeacherCombinedLeaderboard,
  buildTeacherSubjectLeaderboardByCode,
  SortDirection,
  sortTeacherSubjectRankings,
  TeacherRankSortField,
} from '../../utils/metrics';
import { searchLeaderboardByName } from '../../utils/search';
import { SearchInput } from '../../components/common/SearchInput';
import { LeaderboardPodium } from '../../components/leaderboard/LeaderboardPodium';
import { LeaderboardTable } from '../../components/leaderboard/LeaderboardTable';

type LeaderboardCategory =
  | 'student_individual'
  | 'student_combined'
  | 'teacher_individual'
  | 'teacher_combined';

function getCourseTier(
  courseId: string,
  courses: typeof import('../../data/mockDatabase').INITIAL_MOCK_DB.courses,
  teacherCourses: typeof import('../../data/mockDatabase').INITIAL_MOCK_DB.teacherCourses,
  profiles: typeof import('../../data/mockDatabase').INITIAL_MOCK_DB.profiles
): '1' | '2' | '3' | null {
  const course = courses.find((c) => c.id === courseId);
  if (!course) return null;

  // Match via assigned teacher's institutional ID first (7-digit: L GG SSSS)
  const assignedTeacher = teacherCourses
    .filter((tc) => tc.courseId === courseId)
    .map((tc) => profiles.find((p) => p.id === tc.teacherId))
    .find((p) => p && getTierFromInstitutionalId(p.institutionalId));

  if (assignedTeacher) {
    return getTierFromInstitutionalId(assignedTeacher.institutionalId);
  }

  // Fallback by term/department naming
  const termLower = course.offeringTerm.toLowerCase();
  const deptLower = course.department.toLowerCase();
  if (termLower.includes('ssc') || deptLower.startsWith('school')) return '1';
  if (termLower.includes('hsc') || deptLower.startsWith('college')) return '2';
  return '3';
}

function reindexCompetitionRanks<T extends { score: number; rank: number }>(
  entries: T[]
): T[] {
  return entries.map((entry, idx) => {
    if (idx === 0) return { ...entry, rank: 1 };
    const prev = entries[idx - 1];
    return {
      ...entry,
      rank: prev.score === entry.score ? prev.rank : idx + 1,
    };
  });
}

export const LeaderboardPage: React.FC<{ role: 'student' | 'teacher' }> = ({
  role,
}) => {
  const { db, activeStudentId, activeTeacherId, activeTier } =
    usePrototypeStore();
  const currentUserId = role === 'student' ? activeStudentId : activeTeacherId;

  const [category, setCategory] = useState<LeaderboardCategory>(
    role === 'student' ? 'student_individual' : 'teacher_individual'
  );
  const [nameQuery, setNameQuery] = useState('');

  // Year -> Semester -> Subject hierarchy filters
  const [yearFilter, setYearFilter] = useState<string>('all');
  const [semesterFilter, setSemesterFilter] = useState<string>('all');
  const [selectedCourseId, setSelectedCourseId] = useState<string>('crs-cn-a');
  const [selectedSubjectCode, setSelectedSubjectCode] = useState<string>('CSE-341');

  // Teacher per-subject sorting controls
  const [teacherSortBy, setTeacherSortBy] =
    useState<TeacherRankSortField>('rank');
  const [teacherSortDir, setTeacherSortDir] = useState<SortDirection>('asc');

  const visibility = db.institutionSettings.teacherLeaderboardStudentVisibility;
  const isTeacherBoard =
    category === 'teacher_individual' || category === 'teacher_combined';
  const hiddenFromStudents =
    role === 'student' && isTeacherBoard && visibility === 'faculty_admin_only';

  // Scope profiles and courses strictly to the active institution tier ('1', '2', or '3')
  const tierProfiles = useMemo(
    () =>
      db.profiles.filter(
        (p) =>
          !activeTier || getTierFromInstitutionalId(p.institutionalId) === activeTier
      ),
    [db.profiles, activeTier]
  );

  const tierProfileIds = useMemo(
    () => new Set(tierProfiles.map((p) => p.id)),
    [tierProfiles]
  );

  const tierCourses = useMemo(
    () =>
      db.courses.filter((c) => {
        if (!activeTier) return true;
        return getCourseTier(c.id, db.courses, db.teacherCourses, db.profiles) === activeTier;
      }),
    [db.courses, db.teacherCourses, db.profiles, activeTier]
  );

  const filteredCourseOfferings = useMemo(
    () =>
      tierCourses.filter((c) => {
        if (
          yearFilter !== 'all' &&
          c.catalogYear !== (Number(yearFilter) as AcademicYear)
        ) {
          return false;
        }
        if (
          semesterFilter !== 'all' &&
          c.catalogSemester !== (Number(semesterFilter) as AcademicSemester)
        ) {
          return false;
        }
        return true;
      }),
    [tierCourses, yearFilter, semesterFilter]
  );

  const uniqueSubjects = useMemo(() => {
    const map = new Map<string, { code: string; title: string }>();
    for (const c of filteredCourseOfferings) {
      if (!map.has(c.code)) map.set(c.code, { code: c.code, title: c.title });
    }
    return Array.from(map.values()).sort((a, b) => a.code.localeCompare(b.code));
  }, [filteredCourseOfferings]);

  const activeCourseId = filteredCourseOfferings.some(
    (c) => c.id === selectedCourseId
  )
    ? selectedCourseId
    : (filteredCourseOfferings[0]?.id ?? '');

  const activeSubjectCode = uniqueSubjects.some(
    (s) => s.code === selectedSubjectCode
  )
    ? selectedSubjectCode
    : (uniqueSubjects[0]?.code ?? '');

  const tierBadgeText =
    activeTier === '1'
      ? 'School (SSC) Tier'
      : activeTier === '2'
      ? 'College (HSC) Tier'
      : activeTier === '3'
      ? 'University Tier'
      : 'All Tiers';

  // Compute Leaderboard Entries isolated to activeTier
  const { podiumEntries, tableEntries } = useMemo(() => {
    if (hiddenFromStudents) {
      return { podiumEntries: [], tableEntries: [] };
    }

    if (category === 'student_individual') {
      const full = reindexCompetitionRanks(
        buildStudentIndividualLeaderboard(
          activeCourseId,
          tierProfiles,
          db.studentCourses,
          db.attempts,
          { 'stu-diya': 1, 'stu-aarav': 2 }
        ).filter((e) => tierProfileIds.has(e.profileId))
      );
      const windowed = applyLeaderboardWindow(
        full,
        currentUserId,
        db.institutionSettings.studentLeaderboardWindowMode
      );
      const searched = searchLeaderboardByName(windowed, nameQuery);
      return { podiumEntries: full.slice(0, 3), tableEntries: searched };
    }

    if (category === 'student_combined') {
      const full = reindexCompetitionRanks(
        buildStudentCombinedLeaderboard(
          tierProfiles,
          db.studentCourses,
          db.attempts,
          { 'stu-aarav': 2, 'stu-diya': 1 }
        ).filter((e) => tierProfileIds.has(e.profileId))
      );
      const windowed = applyLeaderboardWindow(
        full,
        currentUserId,
        db.institutionSettings.studentLeaderboardWindowMode
      );
      const searched = searchLeaderboardByName(windowed, nameQuery);
      return { podiumEntries: full.slice(0, 3), tableEntries: searched };
    }

    if (category === 'teacher_individual') {
      const ranked = reindexCompetitionRanks(
        buildTeacherSubjectLeaderboardByCode(
          activeSubjectCode,
          tierProfiles,
          tierCourses,
          db.teacherCourses,
          db.attempts,
          { 'tch-sharma': 1, 'tch-rahman': 2, 'tch-verma': 3 }
        ).filter((e) => tierProfileIds.has(e.profileId))
      );
      const visible =
        role === 'student' && visibility === 'top_highlights_only'
          ? ranked.slice(0, 3)
          : ranked;
      const searched = searchLeaderboardByName(visible, nameQuery);
      const sorted = sortTeacherSubjectRankings(
        searched,
        teacherSortBy,
        teacherSortDir
      );
      return { podiumEntries: ranked.slice(0, 3), tableEntries: sorted };
    }

    // teacher_combined
    const combined = reindexCompetitionRanks(
      buildTeacherCombinedLeaderboard(
        tierProfiles,
        tierCourses,
        db.teacherCourses,
        db.attempts,
        { 'tch-sharma': 2, 'tch-rahman': 1 }
      ).filter((e) => tierProfileIds.has(e.profileId))
    );
    const visible =
      role === 'student' && visibility === 'top_highlights_only'
        ? combined.slice(0, 3)
        : combined;
    const searched = searchLeaderboardByName(visible, nameQuery);
    return { podiumEntries: combined.slice(0, 3), tableEntries: searched };
  }, [
    hiddenFromStudents,
    category,
    activeCourseId,
    activeSubjectCode,
    tierProfiles,
    tierProfileIds,
    tierCourses,
    db,
    currentUserId,
    nameQuery,
    role,
    visibility,
    teacherSortBy,
    teacherSortDir,
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-ink flex items-center gap-2.5">
            <Trophy className="w-6 h-6 text-amber-500" />
            <span>Academic Leaderboards</span>
          </h1>
          <p className="text-sm text-muted mt-1">
            First-attempt understanding for students; normalized collective outcomes for teachers. Exact ties share rank.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full bg-indigo-500/12 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-500/25">
            {tierBadgeText}
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full bg-blue-500/12 text-blue-700 dark:text-brand-300 border border-blue-200 dark:border-brand-500/25">
            <ShieldCheck className="w-3.5 h-3.5" />
            Competition Ranking (1, 2, 3, 3, 5)
          </span>
        </div>
      </div>

      {/* 4 Category Switcher */}
      <div className="glass-panel p-1.5 grid sm:grid-cols-2 lg:grid-cols-4 gap-1.5">
        {[
          { id: 'student_individual', label: 'Student • Individual Subject' },
          { id: 'student_combined', label: 'Student • Combined Subjects' },
          { id: 'teacher_individual', label: 'Teacher • Individual Subject' },
          { id: 'teacher_combined', label: 'Teacher • Combined Subjects' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setCategory(tab.id as LeaderboardCategory)}
            className={`px-3.5 py-2.5 rounded-xl text-xs font-bold fluid-interactive ${
              category === tab.id
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-sm'
                : 'text-muted hover:text-ink hover:bg-elevated'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Filters, Search & Teacher Rank Sort Bar */}
      <div className="glass-panel p-4 space-y-3">
        <div className="grid md:grid-cols-12 gap-3">
          <div className="md:col-span-4">
            <SearchInput
              value={nameQuery}
              onChange={setNameQuery}
              placeholder={
                isTeacherBoard
                  ? 'Search teacher by name...'
                  : 'Search student by name...'
              }
            />
          </div>

          {(category === 'student_individual' ||
            category === 'teacher_individual') && (
            <>
              <select
                aria-label="Filter by Year"
                value={yearFilter}
                onChange={(e) => setYearFilter(e.target.value)}
                className="md:col-span-2 px-3 py-2.5 rounded-xl bg-elevated border border-borderSubtle text-xs sm:text-sm text-ink"
              >
                <option value="all">All Years</option>
                <option value="1">Year 1</option>
                <option value="2">Year 2</option>
                <option value="3">Year 3</option>
                <option value="4">Year 4</option>
              </select>

              <select
                aria-label="Filter by Semester"
                value={semesterFilter}
                onChange={(e) => setSemesterFilter(e.target.value)}
                className="md:col-span-2 px-3 py-2.5 rounded-xl bg-elevated border border-borderSubtle text-xs sm:text-sm text-ink"
              >
                <option value="all">All Semesters</option>
                <option value="1">Semester 1</option>
                <option value="2">Semester 2</option>
              </select>

              {category === 'student_individual' ? (
                <select
                  aria-label="Select Subject Section"
                  value={activeCourseId}
                  onChange={(e) => setSelectedCourseId(e.target.value)}
                  className="md:col-span-4 px-3 py-2.5 rounded-xl bg-elevated border border-borderSubtle text-xs sm:text-sm text-ink"
                >
                  {filteredCourseOfferings.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.code} — {c.title} ({c.section})
                    </option>
                  ))}
                </select>
              ) : (
                <select
                  aria-label="Select Subject Code"
                  value={activeSubjectCode}
                  onChange={(e) => setSelectedSubjectCode(e.target.value)}
                  className="md:col-span-4 px-3 py-2.5 rounded-xl bg-elevated border border-borderSubtle text-xs sm:text-sm text-ink"
                >
                  {uniqueSubjects.map((s) => (
                    <option key={s.code} value={s.code}>
                      {s.code} — {s.title}
                    </option>
                  ))}
                </select>
              )}
            </>
          )}
        </div>

        {/* Sort Teachers by Rank Controls (Category 3) */}
        {category === 'teacher_individual' && !hiddenFromStudents && (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-borderSubtle text-xs">
            <span className="inline-flex items-center gap-1.5 text-muted">
              <Filter className="w-3.5 h-3.5 text-blue-600" />
              Comparing teachers teaching comparable sections of{' '}
              <strong className="text-ink">{activeSubjectCode}</strong>
            </span>

            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 font-semibold text-muted">
                <ArrowUpDown className="w-3.5 h-3.5 text-blue-600" />
                Sort Teachers:
              </span>

              <select
                aria-label="Sort teacher leaderboard field"
                value={teacherSortBy}
                onChange={(e) =>
                  setTeacherSortBy(e.target.value as TeacherRankSortField)
                }
                className="px-3 py-1.5 rounded-lg bg-elevated border border-borderSubtle text-xs font-semibold text-ink"
              >
                <option value="rank">Rank</option>
                <option value="score">Normalized Score</option>
                <option value="rankDelta">Rank Movement</option>
                <option value="name">Teacher Name</option>
              </select>

              <button
                type="button"
                onClick={() =>
                  setTeacherSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'))
                }
                className="px-3 py-1.5 rounded-lg bg-blue-600/10 hover:bg-blue-600/15 border border-blue-200 dark:border-brand-500/30 text-blue-700 dark:text-brand-300 font-bold fluid-interactive"
              >
                {teacherSortBy === 'rank'
                  ? teacherSortDir === 'asc'
                    ? 'Rank: #1 → #N'
                    : 'Rank: #N → #1'
                  : teacherSortDir === 'asc'
                    ? 'Ascending ↑'
                    : 'Descending ↓'}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Privacy Notice if Teacher Leaderboard is Restricted */}
      {hiddenFromStudents ? (
        <div className="glass-panel p-10 text-center space-y-2">
          <EyeOff className="w-8 h-8 text-amber-500 mx-auto" />
          <h2 className="text-base font-bold text-ink">
            Teacher Leaderboards Restricted by Institution Policy
          </h2>
          <p className="text-xs text-muted max-w-md mx-auto">
            Your institution currently limits Teacher Leaderboard visibility to Faculty &amp; Administration.
          </p>
        </div>
      ) : (
        <>
          {role === 'student' &&
            isTeacherBoard &&
            visibility === 'top_highlights_only' && (
              <div className="rounded-xl bg-amber-500/10 border border-amber-300 dark:border-amber-500/30 px-4 py-2.5 text-xs text-amber-900 dark:text-amber-200 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
                <span>
                  Institution Visibility Mode: <strong>Top Highlights Only</strong> (showing Top 3 teachers).
                </span>
              </div>
            )}

          <LeaderboardPodium
            entries={podiumEntries}
            highlightProfileId={currentUserId}
          />

          <LeaderboardTable
            entries={tableEntries}
            highlightProfileId={currentUserId}
            showSectionColumn={category === 'teacher_individual'}
          />
        </>
      )}
    </div>
  );
};