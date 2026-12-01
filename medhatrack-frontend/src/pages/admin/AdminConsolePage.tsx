import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  GraduationCap,
  KeyRound,
  Lock,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Trophy,
  UserPlus,
  Users,
} from 'lucide-react';
import { usePrototypeStore } from '../../context/PrototypeStore';
import { UserRole } from '../../types/medhatrack';
import { ThemeToggle } from '../../components/common/ThemeToggle';
import { ProfileEditorCard } from '../../components/common/ProfileEditorCard';
import { PlaceholderNoticeBanner } from '../../components/common/MetricPrimitives';
import { SearchInput } from '../../components/common/SearchInput';
import { LeaderboardTable } from '../../components/leaderboard/LeaderboardTable';
import {
  formatCodeSummary,
  generateAdminEmployeeId,
  generateStudentIdCode,
  generateTeacherMentorCode,
  InstitutionLevelCode,
  parseAdminEmployeeId,
} from '../../utils/idCodes';
import {
  buildStudentCombinedLeaderboard,
  buildTeacherCombinedLeaderboard,
  validatePasswordPolicy,
} from '../../utils/metrics';
import { matchesNameQuery } from '../../utils/search';

type AdminTab = 'users' | 'enrollments' | 'leaderboards' | 'profile';

/**
 * Isolated Administration Console (/admin).
 * Completely detached from Student and Teacher navigation.
 * Includes Employee ID gate, ID generators, role governance, cross-cohort enrollment,
 * read-only leaderboard & visibility controls, and zero exam authoring or admin gamification.
 */
export const AdminConsolePage: React.FC = () => {
  const {
    db,
    activeAdminId,
    updateOwnProfileInfo,
    adminUpdateUserRole,
    adminRegisterProfile,
    adminEnrollStudentInCourse,
    updateInstitutionSettings,
    resetPrototypeData,
  } = usePrototypeStore();

  const adminProfile = db.profiles.find((p) => p.id === activeAdminId)!;

  // Detached Employee ID + Password Gate
  const [unlocked, setUnlocked] = useState(false);
  const [empIdInput, setEmpIdInput] = useState('');
  const [empPassword, setEmpPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<AdminTab>('users');
  const [userSearch, setUserSearch] = useState('');

  // New Account + ID Generator State
  const [newRole, setNewRole] = useState<UserRole>('student');
  const [newFullName, setNewFullName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [levelCode, setLevelCode] = useState<InstitutionLevelCode>('3');
  const [deptOrGroupCode, setDeptOrGroupCode] = useState('21');
  const [classOrLevelNum, setClassOrLevelNum] = useState<number>(13);
  const [yearInput, setYearInput] = useState<number>(2026);
  const [serialInput, setSerialInput] = useState<number>(15);
  const [regFeedback, setRegFeedback] = useState<string | null>(null);

  // Cross-Cohort Enrollment State
  const [enrollStudentId, setEnrollStudentId] = useState('stu-meera');
  const [enrollCourseId, setEnrollCourseId] = useState('crs-se');
  const [enrollSuccess, setEnrollSuccess] = useState<string | null>(null);

  const handleAdminUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    const parsed = parseAdminEmployeeId(empIdInput);
    if (!parsed.valid) {
      setAuthError(parsed.error);
      return;
    }
    const pwd = validatePasswordPolicy(empPassword);
    if (!pwd.isValid) {
      setAuthError(
        'Admin password must be at least 10 characters with uppercase, lowercase, and a digit.'
      );
      return;
    }
    setUnlocked(true);
  };

  const previewGeneratedId = useMemo(() => {
    if (newRole === 'student') {
      return generateStudentIdCode({
        admissionYear: yearInput,
        institutionLevelCode: levelCode,
        groupOrDeptCode: deptOrGroupCode,
        classOrLevelNumber: classOrLevelNum,
        serialOrRoll: serialInput,
      });
    }
    if (newRole === 'teacher') {
      return generateTeacherMentorCode({
        institutionLevelCode: levelCode,
        departmentCode: deptOrGroupCode,
        serialNumber: serialInput,
      });
    }
    return generateAdminEmployeeId(yearInput, serialInput);
  }, [newRole, yearInput, levelCode, deptOrGroupCode, classOrLevelNum, serialInput]);

  const handleCreateAccount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFullName.trim() || !newEmail.trim()) return;

    const parts = newFullName.trim().split(/\s+/);
    const initials = (
      (parts[0]?.[0] ?? 'U') + (parts[parts.length - 1]?.[0] ?? 'S')
    ).toUpperCase();

    adminRegisterProfile({
      institutionalId: previewGeneratedId,
      fullName: newFullName.trim(),
      initials,
      role: newRole,
      department: 'Computer Science & Engineering (CSE)',
      email: newEmail.trim(),
      academicYear: newRole === 'student' ? 1 : undefined,
      academicSemester: newRole === 'student' ? 1 : undefined,
    });

    setRegFeedback(
      `Provisioned ${newFullName.trim()} (${newRole}) with ID ${previewGeneratedId}.`
    );
    setNewFullName('');
    setNewEmail('');
    setSerialInput((s) => s + 1);
  };

  const studentCombinedBoard = useMemo(
    () =>
      buildStudentCombinedLeaderboard(
        db.profiles,
        db.studentCourses,
        db.attempts
      ),
    [db.profiles, db.studentCourses, db.attempts]
  );

  const teacherCombinedBoard = useMemo(
    () =>
      buildTeacherCombinedLeaderboard(
        db.profiles,
        db.courses,
        db.teacherCourses,
        db.attempts
      ),
    [db.profiles, db.courses, db.teacherCourses, db.attempts]
  );

  // Isolated Admin Login Gate
  if (!unlocked) {
    return (
      <div className="min-h-screen bg-canvas text-ink flex flex-col">
        <header className="border-b border-borderSubtle bg-white/80 dark:bg-surface/85 backdrop-blur-xl">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-slate-900 dark:bg-blue-600 flex items-center justify-center">
                <ShieldAlert className="w-5 h-5 text-white" />
              </div>
              <span className="font-extrabold text-base text-ink">
                MedhaTrack Administration Gate
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-ink px-3 py-2 rounded-xl hover:bg-elevated"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Public Home
              </Link>
              <ThemeToggle compact />
            </div>
          </div>
        </header>

        <main className="flex-1 flex items-center justify-center px-4 py-10">
          <div className="w-full max-w-md space-y-5">
            <div className="text-center space-y-1">
              <h1 className="text-2xl font-extrabold text-ink">
                Restricted Admin Console
              </h1>
              <p className="text-xs text-muted">
                Sign in with your Admin Employee ID (EMP-YYYY-SSSS) and Password.
              </p>
            </div>

            <form onSubmit={handleAdminUnlock} className="glass-panel p-6 space-y-4">
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-muted">
                  Admin Employee ID
                </span>
                <input
                  type="text"
                  value={empIdInput}
                  onChange={(e) => setEmpIdInput(e.target.value)}
                  placeholder="EMP-2024-0001"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-borderSubtle font-mono text-sm text-ink"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-muted flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5 text-blue-600" /> Password (10+ chars)
                </span>
                <input
                  type="password"
                  value={empPassword}
                  onChange={(e) => setEmpPassword(e.target.value)}
                  placeholder="Enter admin password"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-borderSubtle text-sm text-ink"
                />
              </label>

              {authError && (
                <p className="text-xs font-semibold text-rose-600">{authError}</p>
              )}

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-slate-900 dark:bg-blue-600 hover:opacity-95 text-white text-sm font-semibold fluid-interactive"
              >
                Authenticate Employee ID
              </button>

              <button
                type="button"
                onClick={() => {
                  setEmpIdInput('EMP-2024-0001');
                  setEmpPassword('AdminSecure2026');
                }}
                className="w-full py-2 rounded-xl bg-elevated hover:bg-borderSubtle/60 border border-borderSubtle text-xs font-semibold text-ink fluid-interactive"
              >
                Auto-Fill Demo Employee ID (EMP-2024-0001)
              </button>
            </form>
          </div>
        </main>
      </div>
    );
  }

  const students = db.profiles.filter((p) => p.role === 'student');

  return (
    <div className="min-h-screen bg-canvas text-ink">
      {/* Isolated Admin Top Bar */}
      <header className="sticky top-0 z-30 border-b border-borderSubtle bg-white/80 dark:bg-surface/85 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-slate-900 dark:bg-blue-600 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="font-extrabold text-sm sm:text-base text-ink leading-none">
                MedhaTrack Isolated Admin Console
              </p>
              <p className="text-[11px] font-mono text-muted mt-1">
                {adminProfile.fullName} • {adminProfile.institutionalId}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={resetPrototypeData}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-elevated hover:bg-borderSubtle/60 border border-borderSubtle text-xs font-semibold text-ink fluid-interactive"
            >
              <RotateCcw className="w-3.5 h-3.5 text-blue-600" />
              <span className="hidden sm:inline">Reset Demo</span>
            </button>
            <button
              type="button"
              onClick={() => setUnlocked(false)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-elevated border border-borderSubtle text-xs font-semibold text-muted hover:text-ink fluid-interactive"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Lock</span>
            </button>
            <ThemeToggle compact />
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <PlaceholderNoticeBanner
          title="Strict Role Separation Enforced"
          detail="This /admin console is detached from Student & Teacher UIs. Admins manage institutional IDs, roles, cross-cohort enrollments, and visibility rules—never exam authoring."
        />

        {/* Admin Navigation Tabs */}
        <div className="glass-panel p-1.5 flex flex-wrap gap-1.5">
          {[
            { id: 'users', label: 'Users, Roles & ID Generator', icon: <Users className="w-4 h-4" /> },
            { id: 'enrollments', label: 'Cross-Cohort Enrollments', icon: <GraduationCap className="w-4 h-4" /> },
            { id: 'leaderboards', label: 'Leaderboards & Visibility (Read-Only)', icon: <Trophy className="w-4 h-4" /> },
            { id: 'profile', label: 'My Admin Profile', icon: <UserPlus className="w-4 h-4" /> },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id as AdminTab)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold fluid-interactive ${
                activeTab === t.id
                  ? 'bg-slate-900 dark:bg-blue-600 text-white'
                  : 'text-muted hover:text-ink hover:bg-elevated'
              }`}
            >
              {t.icon}
              <span>{t.label}</span>
            </button>
          ))}
        </div>

        {/* TAB 1: USERS & 13-DIGIT / 7-DIGIT / EMPLOYEE ID GENERATOR */}
        {activeTab === 'users' && (
          <div className="grid lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={handleCreateAccount}
              className="lg:col-span-5 glass-panel p-5 space-y-4"
            >
              <h2 className="text-base font-bold text-ink">
                Provision User &amp; Generate Institutional ID
              </h2>

              <div className="grid grid-cols-3 gap-2">
                {(['student', 'teacher', 'admin'] as UserRole[]).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => {
                      setNewRole(r);
                      if (r === 'student') {
                        setLevelCode('3');
                        setClassOrLevelNum(13);
                        setDeptOrGroupCode('21');
                      } else if (r === 'teacher') {
                        setLevelCode('3');
                        setDeptOrGroupCode('21');
                      }
                    }}
                    className={`py-2 rounded-xl text-xs font-bold capitalize border fluid-interactive ${
                      newRole === r
                        ? 'bg-blue-600 border-blue-600 text-white'
                        : 'bg-elevated border-borderSubtle text-muted hover:text-ink'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="text-xs text-muted">Full Name *</span>
                  <input
                    type="text"
                    value={newFullName}
                    onChange={(e) => setNewFullName(e.target.value)}
                    placeholder="e.g., Tanvir Ahmed"
                    className="w-full px-3 py-2 rounded-xl bg-elevated border border-borderSubtle text-sm text-ink"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-xs text-muted">Email *</span>
                  <input
                    type="email"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    placeholder="user@medhatrack.edu"
                    className="w-full px-3 py-2 rounded-xl bg-elevated border border-borderSubtle text-sm text-ink"
                  />
                </label>

                {newRole !== 'admin' && (
                  <>
                    <label className="block space-y-1">
                      <span className="text-xs text-muted">Institution Level</span>
                      <select
                        value={levelCode}
                        onChange={(e) => {
                          const next = e.target.value as InstitutionLevelCode;
                          setLevelCode(next);
                          if (next === '1') {
                            setDeptOrGroupCode('01');
                            setClassOrLevelNum(10);
                          } else if (next === '2') {
                            setDeptOrGroupCode('01');
                            setClassOrLevelNum(11);
                          } else {
                            setDeptOrGroupCode('21');
                            setClassOrLevelNum(13);
                          }
                        }}
                        className="w-full px-3 py-2 rounded-xl bg-elevated border border-borderSubtle text-xs sm:text-sm text-ink"
                      >
                        <option value="1">1 — School</option>
                        <option value="2">2 — College</option>
                        <option value="3">3 — University</option>
                      </select>
                    </label>

                    <label className="block space-y-1">
                      <span className="text-xs text-muted">
                        Group / Dept Code (01–30)
                      </span>
                      <input
                        type="text"
                        maxLength={2}
                        value={deptOrGroupCode}
                        onChange={(e) => setDeptOrGroupCode(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-elevated border border-borderSubtle font-mono text-sm text-ink"
                      />
                    </label>
                  </>
                )}

                {newRole === 'student' && (
                  <label className="block space-y-1">
                    <span className="text-xs text-muted">
                      Class/Level (00=KG, 1-10, 11-12, 13=Grad, 14=PG)
                    </span>
                    <input
                      type="number"
                      min={0}
                      max={14}
                      value={classOrLevelNum}
                      onChange={(e) => setClassOrLevelNum(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl bg-elevated border border-borderSubtle font-mono text-sm text-ink"
                    />
                  </label>
                )}

                {newRole !== 'teacher' && (
                  <label className="block space-y-1">
                    <span className="text-xs text-muted">Year (YYYY)</span>
                    <input
                      type="number"
                      min={1990}
                      max={2099}
                      value={yearInput}
                      onChange={(e) => setYearInput(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl bg-elevated border border-borderSubtle font-mono text-sm text-ink"
                    />
                  </label>
                )}

                <label className="block space-y-1">
                  <span className="text-xs text-muted">Serial / Roll (0001–9999)</span>
                  <input
                    type="number"
                    min={1}
                    max={9999}
                    value={serialInput}
                    onChange={(e) => setSerialInput(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-elevated border border-borderSubtle font-mono text-sm text-ink"
                  />
                </label>
              </div>

              <div className="rounded-xl bg-blue-500/10 border border-blue-200 dark:border-brand-500/30 p-3 text-xs space-y-1">
                <p className="text-muted">Generated Institutional User ID:</p>
                <p className="font-mono text-base font-extrabold text-blue-700 dark:text-brand-300">
                  {previewGeneratedId}
                </p>
                <p className="text-[11px] text-muted">
                  {formatCodeSummary(previewGeneratedId, newRole)}
                </p>
              </div>

              {regFeedback && (
                <p className="text-xs font-semibold text-emerald-600 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" /> {regFeedback}
                </p>
              )}

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold fluid-interactive"
              >
                Create Account &amp; Assign ID
              </button>
            </form>

            {/* Managed Users Directory */}
            <div className="lg:col-span-7 glass-panel p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-base font-bold text-ink">
                  Managed Institutional Accounts ({db.profiles.length})
                </h2>
                <SearchInput
                  value={userSearch}
                  onChange={setUserSearch}
                  placeholder="Search account by name..."
                  className="w-full sm:w-64"
                />
              </div>

              <div className="divide-y divide-borderSubtle/70">
                {db.profiles
                  .filter((p) => matchesNameQuery(p.fullName, userSearch))
                  .map((profile) => (
                    <div
                      key={profile.id}
                      className="py-3 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div>
                        <p className="font-bold text-sm text-ink">
                          {profile.fullName}
                        </p>
                        <p className="text-xs font-mono text-muted">
                          {profile.institutionalId} • {profile.email}
                        </p>
                      </div>

                      <select
                        aria-label={`Role for ${profile.fullName}`}
                        value={profile.role}
                        onChange={(e) =>
                          adminUpdateUserRole(
                            profile.id,
                            e.target.value as UserRole
                          )
                        }
                        className="px-3 py-1.5 rounded-xl bg-elevated border border-borderSubtle text-xs font-bold capitalize text-ink"
                      >
                        <option value="student">Student</option>
                        <option value="teacher">Teacher</option>
                        <option value="admin">Admin</option>
                      </select>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: CROSS-COHORT ENROLLMENT MANAGER */}
        {activeTab === 'enrollments' && (
          <div className="glass-panel p-6 space-y-5 max-w-2xl">
            <div>
              <h2 className="text-base font-bold text-ink">
                Assign Student to Subject (Supports Cross-Cohort Enrollments)
              </h2>
              <p className="text-xs text-muted mt-1">
                Students from different Years or Semesters can take any subject; cross-cohort enrollments are automatically tagged.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <label className="block space-y-1">
                <span className="text-xs font-medium text-muted">Student</span>
                <select
                  value={enrollStudentId}
                  onChange={(e) => setEnrollStudentId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-borderSubtle text-sm text-ink"
                >
                  {students.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.fullName} (Year {s.academicYear}·Sem {s.academicSemester})
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-medium text-muted">Target Subject</span>
                <select
                  value={enrollCourseId}
                  onChange={(e) => setEnrollCourseId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-borderSubtle text-sm text-ink"
                >
                  {db.courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.code} — {c.title} ({c.section} • Y{c.catalogYear}·S{c.catalogSemester})
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {enrollSuccess && (
              <p className="text-xs font-semibold text-emerald-600">
                {enrollSuccess}
              </p>
            )}

            <button
              type="button"
              onClick={() => {
                adminEnrollStudentInCourse(enrollStudentId, enrollCourseId);
                setEnrollSuccess('Enrollment updated in Year → Semester → Subject roster.');
              }}
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold fluid-interactive"
            >
              Enroll Student in Subject
            </button>
          </div>
        )}

        {/* TAB 3: READ-ONLY LEADERBOARD OVERSIGHT & VISIBILITY GOVERNANCE */}
        {activeTab === 'leaderboards' && (
          <div className="space-y-6">
            <div className="glass-panel p-5 grid md:grid-cols-3 gap-4">
              <label className="block space-y-1">
                <span className="text-xs font-bold text-muted">
                  Teacher Leaderboard Student Visibility
                </span>
                <select
                  value={db.institutionSettings.teacherLeaderboardStudentVisibility}
                  onChange={(e) =>
                    updateInstitutionSettings({
                      teacherLeaderboardStudentVisibility: e.target
                        .value as typeof db.institutionSettings.teacherLeaderboardStudentVisibility,
                    })
                  }
                  className="w-full px-3 py-2.5 rounded-xl bg-elevated border border-borderSubtle text-xs sm:text-sm text-ink"
                >
                  <option value="full">Full Visibility</option>
                  <option value="top_highlights_only">Top Highlights Only (Top 3)</option>
                  <option value="faculty_admin_only">Faculty &amp; Admin Only</option>
                </select>
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-bold text-muted">
                  Student Leaderboard Window Mode
                </span>
                <select
                  value={db.institutionSettings.studentLeaderboardWindowMode}
                  onChange={(e) =>
                    updateInstitutionSettings({
                      studentLeaderboardWindowMode: e.target
                        .value as typeof db.institutionSettings.studentLeaderboardWindowMode,
                    })
                  }
                  className="w-full px-3 py-2.5 rounded-xl bg-elevated border border-borderSubtle text-xs sm:text-sm text-ink"
                >
                  <option value="top10_plus_neighborhood">Top 10 + Neighborhood</option>
                  <option value="full_list">Full Ranked List</option>
                </select>
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-bold text-muted">
                  Late Attendance Weight (0.0 – 1.0)
                </span>
                <input
                  type="number"
                  step="0.1"
                  min={0}
                  max={1}
                  value={db.institutionSettings.lateAttendanceWeight}
                  onChange={(e) =>
                    updateInstitutionSettings({
                      lateAttendanceWeight: Number(e.target.value),
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-elevated border border-borderSubtle text-sm text-ink"
                />
              </label>
            </div>

            <div className="space-y-3">
              <h3 className="text-base font-bold text-ink">
                Combined Student Standings (Read-Only Oversight)
              </h3>
              <LeaderboardTable entries={studentCombinedBoard} />
            </div>

            <div className="space-y-3">
              <h3 className="text-base font-bold text-ink">
                Combined Teacher Standings (Read-Only Oversight)
              </h3>
              <LeaderboardTable entries={teacherCombinedBoard} />
            </div>
          </div>
        )}

        {/* TAB 4: ADMIN OWN PROFILE EDITOR */}
        {activeTab === 'profile' && (
          <ProfileEditorCard
            profile={adminProfile}
            onSave={(updates) => updateOwnProfileInfo(adminProfile.id, updates)}
          />
        )}
      </main>
    </div>
  );
};