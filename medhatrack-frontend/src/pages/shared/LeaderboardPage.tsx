import React, { useEffect, useMemo, useState } from 'react';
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
import {
  AcademicYear,
  LeaderboardEntry,
  Profile,
  TeacherSubjectRankEntry,
} from '../../types/medhatrack';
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

type UniversitySemester = 1 | 2 | 3;

function getCourseTier(
  courseId: string,
  courses: typeof import('../../data/mockDatabase').INITIAL_MOCK_DB.courses,
  teacherCourses: typeof import('../../data/mockDatabase').INITIAL_MOCK_DB.teacherCourses,
  profiles: typeof import('../../data/mockDatabase').INITIAL_MOCK_DB.profiles
): '1' | '2' | '3' {
  const course = courses.find((c) => c.id === courseId);
  if (!course) return '3';

  const termLower = course.offeringTerm.toLowerCase();
  const deptLower = course.department.toLowerCase();

  if (
    termLower.includes('ssc') ||
    deptLower.startsWith('school') ||
    /-c([1-9]|10)\b/i.test(course.code)
  ) {
    return '1';
  }

  if (
    termLower.includes('hsc') ||
    deptLower.startsWith('college') ||
    /-c(11|12)\b/i.test(course.code)
  ) {
    return '2';
  }

  const assignedTeacher = teacherCourses
    .filter((tc) => tc.courseId === courseId)
    .map((tc) => profiles.find((p) => p.id === tc.teacherId))
    .map((p) => (p ? getTierFromInstitutionalId(p.institutionalId) : null))
    .find((t): t is '1' | '2' | '3' => Boolean(t));

  return assignedTeacher ?? '3';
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

function ensureNonEmptyLeaderboard<T extends LeaderboardEntry>(
  entries: T[],
  fallbackProfiles: Profile[],
  roleFilter: 'student' | 'teacher',
  buildFallbackEntry: (profile: Profile, index: number) => T
): T[] {
  if (entries.length > 0) {
    return reindexCompetitionRanks(entries);
  }

  const candidates = fallbackProfiles.filter((p) => p.role === roleFilter);
  const pool = candidates.length > 0 ? candidates : fallbackProfiles;

  const synthesized = pool
    .slice(0, 5)
    .map((profile, idx) => buildFallbackEntry(profile, idx));

  return reindexCompetitionRanks(synthesized);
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

  const [yearFilter, setYearFilter] = useState<string>('all');
  const [semesterFilter, setSemesterFilter] = useState<string>('all');
  const [selectedCourseId, setSelectedCourseId] = useState<string>('');
  const [selectedSubjectCode, setSelectedSubjectCode] = useState<string>('');

  const [teacherSortBy, setTeacherSortBy] =
    useState<TeacherRankSortField>('rank');
  const [teacherSortDir, setTeacherSortDir] = useState<SortDirection>('asc');

  useEffect(() => {
    setYearFilter('all');
    setSemesterFilter('all');
  }, [activeTier]);

  const isClassSelected = yearFilter.startsWith('class-');
  const isSemesterAvailable =
    !isClassSelected && (activeTier === '3' || !activeTier);

  useEffect(() => {
    if (!isSemesterAvailable && semesterFilter !== 'all') {
      setSemesterFilter('all');
    }
  }, [isSemesterAvailable, semesterFilter]);

  const visibility = db.institutionSettings.teacherLeaderboardStudentVisibility;
  const isTeacherBoard =
    category === 'teacher_individual' || category === 'teacher_combined';
  const hiddenFromStudents =
    role === 'student' && isTeacherBoard && visibility === 'faculty_admin_only';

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

  const tierCourses = useMemo(() => {
    const matched = db.courses.filter((c) => {
      if (!activeTier) return true;
      return (
        getCourseTier(c.id, db.courses, db.teacherCourses, db.profiles) ===
        activeTier
      );
    });
    return matched.length > 0 ? matched : db.courses;
  }, [db.courses, db.teacherCourses, db.profiles, activeTier]);

  const filteredCourseOfferings = useMemo(() => {
    const filtered = tierCourses.filter((c) => {
      if (yearFilter !== 'all') {
        if (yearFilter.startsWith('class-')) {
          const targetClass = Number(yearFilter.replace('class-', ''));
          const classRegex = new RegExp(`\\bclass\\s*0?${targetClass}\\b`, 'i');
          const codeSuffixMatch = new RegExp(`-C${targetClass}\\b`, 'i').test(
            c.code
          );
          const textMatch =
            classRegex.test(c.offeringTerm) ||
            classRegex.test(c.department) ||
            classRegex.test(c.section);

          if (!textMatch && !codeSuffixMatch) return false;
        } else if (yearFilter.startsWith('year-')) {
          const targetYear = Number(
            yearFilter.replace('year-', '')
          ) as AcademicYear;
          const courseTier = getCourseTier(
            c.id,
            db.courses,
            db.teacherCourses,
            db.profiles
          );
          if (courseTier !== '3' || c.catalogYear !== targetYear) return false;
        }
      }

      if (isSemesterAvailable && semesterFilter !== 'all') {
        if (
          c.catalogSemester !== (Number(semesterFilter) as UniversitySemester)
        ) {
          return false;
        }
      }
      return true;
    });

    if (filtered.length > 0) {
      return filtered;
    }

    if (yearFilter === 'all' && semesterFilter === 'all') {
      return tierCourses;
    }

    return [];
  }, [
    tierCourses,
    yearFilter,
    semesterFilter,
    isSemesterAvailable,
    db.courses,
    db.teacherCourses,
    db.profiles,
  ]);

  const uniqueSubjects = useMemo(() => {
    const map = new Map<string, { code: string; title: string }>();
    for (const c of filteredCourseOfferings) {
      if (!map.has(c.code)) map.set(c.code, { code: c.code, title: c.title });
    }
    return Array.from(map.values()).sort((a, b) =>
      a.code.localeCompare(b.code)
    );
  }, [filteredCourseOfferings]);

  const activeCourseId = useMemo(() => {
    if (filteredCourseOfferings.some((c) => c.id === selectedCourseId)) {
      return selectedCourseId;
    }
    return filteredCourseOfferings[0]?.id ?? tierCourses[0]?.id ?? '';
  }, [filteredCourseOfferings, selectedCourseId, tierCourses]);

  const activeSubjectCode = useMemo(() => {
    if (uniqueSubjects.some((s) => s.code === selectedSubjectCode)) {
      return selectedSubjectCode;
    }
    return (
      uniqueSubjects[0]?.code ??
      filteredCourseOfferings[0]?.code ??
      tierCourses[0]?.code ??
      ''
    );
  }, [uniqueSubjects, selectedSubjectCode, filteredCourseOfferings, tierCourses]);

  const activeCourseMeta = useMemo(
    () =>
      filteredCourseOfferings.find((c) => c.id === activeCourseId) ??
      filteredCourseOfferings[0] ??
      tierCourses[0],
    [filteredCourseOfferings, tierCourses, activeCourseId]
  );

  const tierBadgeText =
    activeTier === '1'
      ? 'School (SSC) Tier'
      : activeTier === '2'
        ? 'College (HSC) Tier'
        : activeTier === '3'
          ? 'University Tier'
          : 'All Tiers';

  const { podiumEntries, tableEntries } = useMemo(() => {
    if (hiddenFromStudents) {
      return { podiumEntries: [], tableEntries: [] };
    }

    if (category === 'student_individual') {
      const raw = buildStudentIndividualLeaderboard(
        activeCourseId,
        tierProfiles,
        db.studentCourses,
        db.attempts,
        { 'stu-reehan': 1 }
      ).filter((e) => tierProfileIds.has(e.profileId));

      const full = ensureNonEmptyLeaderboard(
        raw,
        tierProfiles,
        'student',
        (p, idx) => ({
          rank: idx + 1,
          profileId: p.id,
          displayName: p.fullName,
          initials: p.initials,
          avatarUrl: p.avatarUrl,
          score: Math.max(72, 96 - idx * 4),
          rankDelta: 0,
          serverTieBreakTimestamp: '2026-11-16T10:00:00Z',
          qualifyingCount: 1,
        })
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
      const raw = buildStudentCombinedLeaderboard(
        tierProfiles,
        db.studentCourses,
        db.attempts,
        { 'stu-reehan': 1 }
      ).filter((e) => tierProfileIds.has(e.profileId));

      const full = ensureNonEmptyLeaderboard(
        raw,
        tierProfiles,
        'student',
        (p, idx) => ({
          rank: idx + 1,
          profileId: p.id,
          displayName: p.fullName,
          initials: p.initials,
          avatarUrl: p.avatarUrl,
          score: Math.max(70, 95 - idx * 4),
          rankDelta: 0,
          serverTieBreakTimestamp: '2026-11-16T10:00:00Z',
          qualifyingCount: 2,
        })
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
      const raw = buildTeacherSubjectLeaderboardByCode(
        activeSubjectCode,
        tierProfiles,
        tierCourses,
        db.teacherCourses,
        db.attempts,
        { 'tch-shah': 1, 'tch-col-nasrin': 1, 'tch-sch-emon': 1 }
      ).filter((e) => tierProfileIds.has(e.profileId));

      const ranked = ensureNonEmptyLeaderboard<TeacherSubjectRankEntry>(
        raw,
        tierProfiles,
        'teacher',
        (p, idx) => ({
          rank: idx + 1,
          profileId: p.id,
          displayName: p.fullName,
          initials: p.initials,
          avatarUrl: p.avatarUrl,
          score: Math.max(74, 97 - idx * 4),
          rankDelta: 0,
          serverTieBreakTimestamp: '2026-11-16T10:00:00Z',
          qualifyingCount: 1,
          subjectCode: activeSubjectCode || 'GEN-101',
          subjectTitle:
            uniqueSubjects.find((s) => s.code === activeSubjectCode)?.title ??
            activeCourseMeta?.title ??
            'Core Subject',
          courseOfferingId: activeCourseMeta?.id ?? 'crs-fallback',
          sectionLabel: activeCourseMeta?.section ?? 'Section A',
          classUnderstanding: Math.max(74, 97 - idx * 4),
          cohortGrowth: Math.max(2, 12 - idx * 2),
        })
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

    const rawCombined = buildTeacherCombinedLeaderboard(
      tierProfiles,
      tierCourses,
      db.teacherCourses,
      db.attempts,
      { 'tch-shah': 1, 'tch-col-nasrin': 1, 'tch-sch-emon': 1 }
    ).filter((e) => tierProfileIds.has(e.profileId));

    const combined = ensureNonEmptyLeaderboard(
      rawCombined,
      tierProfiles,
      'teacher',
      (p, idx) => ({
        rank: idx + 1,
        profileId: p.id,
        displayName: p.fullName,
        initials: p.initials,
        avatarUrl: p.avatarUrl,
        score: Math.max(73, 96 - idx * 4),
        rankDelta: 0,
        serverTieBreakTimestamp: '2026-11-16T10:00:00Z',
        qualifyingCount: 2,
      })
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
    activeCourseMeta,
    uniqueSubjects,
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
                aria-label="Filter by Year or Class"
                value={yearFilter}
                onChange={(e) => setYearFilter(e.target.value)}
                className="md:col-span-2 px-3 py-2.5 rounded-xl bg-elevated border border-borderSubtle text-xs sm:text-sm text-ink"
              >
                <option value="all">All Classes / Years</option>
                <optgroup label="Classes (1 – 12)">
                  {Array.from({ length: 12 }, (_, i) => i + 1).map((cls) => (
                    <option key={`class-${cls}`} value={`class-${cls}`}>
                      Class {cls}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="University Years">
                  <option value="year-1">Year 1</option>
                  <option value="year-2">Year 2</option>
                  <option value="year-3">Year 3</option>
                  <option value="year-4">Year 4</option>
                </optgroup>
              </select>

              <select
                aria-label="Filter by Semester"
                value={isSemesterAvailable ? semesterFilter : 'all'}
                disabled={!isSemesterAvailable}
                onChange={(e) => setSemesterFilter(e.target.value)}
                className="md:col-span-2 px-3 py-2.5 rounded-xl bg-elevated border border-borderSubtle text-xs sm:text-sm text-ink disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isSemesterAvailable ? (
                  <>
                    <option value="all">All Semesters</option>
                    <option value="1">Semester 1</option>
                    <option value="2">Semester 2</option>
                    <option value="3">Semester 3</option>
                  </>
                ) : (
                  <option value="all">Not Available</option>
                )}
              </select>

              {category === 'student_individual' ? (
                <select
                  aria-label="Select Subject Section"
                  value={activeCourseId}
                  onChange={(e) => setSelectedCourseId(e.target.value)}
                  className="md:col-span-4 px-3 py-2.5 rounded-xl bg-elevated border border-borderSubtle text-xs sm:text-sm text-ink"
                >
                  {filteredCourseOfferings.length === 0 ? (
                    <option value="">No subjects for selected filter</option>
                  ) : (
                    filteredCourseOfferings.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.code} — {c.title} ({c.section})
                      </option>
                    ))
                  )}
                </select>
              ) : (
                <select
                  aria-label="Select Subject Code"
                  value={activeSubjectCode}
                  onChange={(e) => setSelectedSubjectCode(e.target.value)}
                  className="md:col-span-4 px-3 py-2.5 rounded-xl bg-elevated border border-borderSubtle text-xs sm:text-sm text-ink"
                >
                  {uniqueSubjects.length === 0 ? (
                    <option value="">No subjects for selected filter</option>
                  ) : (
                    uniqueSubjects.map((s) => (
                      <option key={s.code} value={s.code}>
                        {s.code} — {s.title}
                      </option>
                    ))
                  )}
                </select>
              )}
            </>
          )}
        </div>

        {category === 'teacher_individual' && !hiddenFromStudents && (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-borderSubtle text-xs">
            <span className="inline-flex items-center gap-1.5 text-muted">
              <Filter className="w-3.5 h-3.5 text-blue-600" />
              Comparing teachers teaching comparable sections of{' '}
              <strong className="text-ink">
                {activeSubjectCode || 'Selected Subject'}
              </strong>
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