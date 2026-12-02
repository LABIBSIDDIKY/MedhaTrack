import {
  AcademicSemester,
  AcademicYear,
  AttendanceRecord,
  Course,
  Exam,
  ExamAttempt,
  Lecture,
  LectureNote,
  MockDatabase,
  Profile,
  StudentCourse,
  TeacherCourse,
} from '../types/medhatrack';

export const DEMO_ACTIVE_IDS = {
  studentId: 'stu-reehan',
  teacherId: 'tch-shah',
  adminId: 'adm-root',
};

export interface AttentionStudentRow {
  studentId: string;
  fullName: string;
  institutionalId: string;
  courseCode: string;
  attendancePercent: number;
  understandingPercent: number;
  reason: string;
}

export interface TierDashboardSeedBundle {
  tier: '1' | '2' | '3';
  assignedSubjectsCount: number;
  totalStudentsCount: number;
  avgClassUnderstandingPercent: number;
  attendanceOverviewPercent: number;
  attendanceBreakdown: {
    present: number;
    late: number;
    absent: number;
  };
  studentsNeedingAttention: AttentionStudentRow[];
}

export interface TierDemoAnalyticsBundle {
  tier: '1' | '2' | '3';
  progressAnalytics: {
    overallMasteryPercent: number;
    firstAttemptPassRatePercent: number;
    retakeImprovementDelta: number;
    weeklyTrend: { label: string; scorePercent: number }[];
    topicBreakdown: { topic: string; masteryPercent: number }[];
  };
  attendanceSummary: {
    attendancePercent: number;
    presentCount: number;
    lateCount: number;
    absentCount: number;
    recentSessions: {
      id: string;
      date: string;
      sessionTitle: string;
      status: 'present' | 'late' | 'absent';
    }[];
  };
  assessments: {
    id: string;
    title: string;
    courseLabel: string;
    totalMarks: number;
    earnedMarks: number;
    attemptType: 'original' | 'retake';
    status: 'Completed' | 'Pending Review' | 'Available';
    submittedAt: string;
  }[];
}

function seededRandom(seedInput: string): () => number {
  let hash = 2166136261;
  for (let i = 0; i < seedInput.length; i++) {
    hash ^= seedInput.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return () => {
    hash += 0x6d2b79f5;
    let t = Math.imul(hash ^ (hash >>> 15), 1 | hash);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pickRandomAttendanceStatus(
  seedKey: string
): 'present' | 'late' | 'absent' {
  const roll = seededRandom(seedKey)();
  if (roll < 0.72) return 'present';
  if (roll < 0.87) return 'late';
  return 'absent';
}

export function getVariedStudentScorePercent(
  seedIndex: number,
  studentIndex: number
): number {
  const baseLadder = [96, 87, 73, 56];
  const base = baseLadder[studentIndex % baseLadder.length];
  const jitter = ((seedIndex * 7 + studentIndex * 11) % 19) - 9;
  return Math.max(42, Math.min(99, base + jitter));
}

export function getVariedTeacherScorePercent(
  seedIndex: number,
  teacherOrdinal: number
): number {
  const ladder = [97.4, 93.8, 89.2, 85.6, 81.5, 77.9, 74.3];
  const base = ladder[(seedIndex + teacherOrdinal) % ladder.length];
  const offset = (((seedIndex * 5 + teacherOrdinal * 3) % 9) - 4) * 0.4;
  return Number(Math.max(62, Math.min(99.5, base + offset)).toFixed(1));
}

export function getTierDemoBundle(
  tier: '1' | '2' | '3' | null,
  courseTitle?: string,
  courseCode?: string
): TierDemoAnalyticsBundle {
  const active: '1' | '2' | '3' = tier ?? '3';
  const subjectLabel = courseTitle
    ? `${courseCode ? `${courseCode} — ` : ''}${courseTitle}`
    : active === '1'
      ? 'SSC Core & Science Subjects'
      : active === '2'
        ? 'HSC Core & Stream Subjects'
        : 'CSE & Core University Courses';

  if (active === '1') {
    return {
      tier: '1',
      progressAnalytics: {
        overallMasteryPercent: 86,
        firstAttemptPassRatePercent: 84,
        retakeImprovementDelta: 9,
        weeklyTrend: [
          { label: 'Wk 1', scorePercent: 78 },
          { label: 'Wk 2', scorePercent: 82 },
          { label: 'Wk 3', scorePercent: 85 },
          { label: 'Wk 4', scorePercent: 89 },
        ],
        topicBreakdown: [
          { topic: 'Foundational Concepts', masteryPercent: 90 },
          { topic: 'Problem Solving & Drills', masteryPercent: 84 },
          { topic: 'Board Pattern Practice', masteryPercent: 83 },
        ],
      },
      attendanceSummary: {
        attendancePercent: 92,
        presentCount: 11,
        lateCount: 1,
        absentCount: 0,
        recentSessions: [
          { id: 'demo-att-1-1', date: '2026-11-12', sessionTitle: `${subjectLabel} — Session 1`, status: 'present' },
          { id: 'demo-att-1-2', date: '2026-11-15', sessionTitle: `${subjectLabel} — Session 2`, status: 'present' },
          { id: 'demo-att-1-3', date: '2026-11-18', sessionTitle: `${subjectLabel} — Session 3`, status: 'late' },
        ],
      },
      assessments: [
        {
          id: 'demo-exm-1-1',
          title: 'Chapter Checkpoint Quiz',
          courseLabel: subjectLabel,
          totalMarks: 20,
          earnedMarks: 18,
          attemptType: 'original',
          status: 'Completed',
          submittedAt: '2026-11-14',
        },
        {
          id: 'demo-exm-1-2',
          title: 'Class Test & Structured Practice',
          courseLabel: subjectLabel,
          totalMarks: 30,
          earnedMarks: 25,
          attemptType: 'original',
          status: 'Completed',
          submittedAt: '2026-11-20',
        },
      ],
    };
  }

  if (active === '2') {
    return {
      tier: '2',
      progressAnalytics: {
        overallMasteryPercent: 83,
        firstAttemptPassRatePercent: 80,
        retakeImprovementDelta: 11,
        weeklyTrend: [
          { label: 'Wk 1', scorePercent: 75 },
          { label: 'Wk 2', scorePercent: 80 },
          { label: 'Wk 3', scorePercent: 84 },
          { label: 'Wk 4', scorePercent: 87 },
        ],
        topicBreakdown: [
          { topic: 'Theoretical Derivations', masteryPercent: 85 },
          { topic: 'Analytical & Lab Application', masteryPercent: 82 },
          { topic: 'CQ & MCQ Synthesis', masteryPercent: 81 },
        ],
      },
      attendanceSummary: {
        attendancePercent: 89,
        presentCount: 9,
        lateCount: 1,
        absentCount: 1,
        recentSessions: [
          { id: 'demo-att-2-1', date: '2026-11-11', sessionTitle: `${subjectLabel} — Lecture 01`, status: 'present' },
          { id: 'demo-att-2-2', date: '2026-11-14', sessionTitle: `${subjectLabel} — Lecture 02`, status: 'present' },
          { id: 'demo-att-2-3', date: '2026-11-17', sessionTitle: `${subjectLabel} — Practical Lab`, status: 'late' },
        ],
      },
      assessments: [
        {
          id: 'demo-exm-2-1',
          title: 'HSC Unit Assessment',
          courseLabel: subjectLabel,
          totalMarks: 25,
          earnedMarks: 21,
          attemptType: 'original',
          status: 'Completed',
          submittedAt: '2026-11-15',
        },
        {
          id: 'demo-exm-2-2',
          title: 'Creative & Objective Evaluation',
          courseLabel: subjectLabel,
          totalMarks: 40,
          earnedMarks: 33,
          attemptType: 'retake',
          status: 'Completed',
          submittedAt: '2026-11-22',
        },
      ],
    };
  }

  return {
    tier: '3',
    progressAnalytics: {
      overallMasteryPercent: 88,
      firstAttemptPassRatePercent: 86,
      retakeImprovementDelta: 8,
      weeklyTrend: [
        { label: 'Wk 1', scorePercent: 81 },
        { label: 'Wk 2', scorePercent: 86 },
        { label: 'Wk 3', scorePercent: 90 },
        { label: 'Wk 4', scorePercent: 92 },
      ],
      topicBreakdown: [
        { topic: 'Core Systems & Theory', masteryPercent: 91 },
        { topic: 'Implementation & Labs', masteryPercent: 87 },
        { topic: 'Architecture & Case Analysis', masteryPercent: 86 },
      ],
    },
    attendanceSummary: {
      attendancePercent: 94,
      presentCount: 14,
      lateCount: 1,
      absentCount: 0,
      recentSessions: [
        { id: 'demo-att-3-1', date: '2026-11-10', sessionTitle: `${subjectLabel} — Lec 01`, status: 'present' },
        { id: 'demo-att-3-2', date: '2026-11-13', sessionTitle: `${subjectLabel} — Lec 02`, status: 'present' },
        { id: 'demo-att-3-3', date: '2026-11-16', sessionTitle: `${subjectLabel} — Lab Review`, status: 'present' },
      ],
    },
    assessments: [
      {
        id: 'demo-exm-3-1',
        title: 'Midterm Checkpoint Exam',
        courseLabel: subjectLabel,
        totalMarks: 20,
        earnedMarks: 18,
        attemptType: 'original',
        status: 'Completed',
        submittedAt: '2026-11-13',
      },
      {
        id: 'demo-exm-3-2',
        title: 'Applied Lab & Problem Set',
        courseLabel: subjectLabel,
        totalMarks: 30,
        earnedMarks: 27,
        attemptType: 'original',
        status: 'Completed',
        submittedAt: '2026-11-21',
      },
    ],
  };
}

export function getTierDashboardBundle(
  tier: '1' | '2' | '3' | null,
  tierCourses: Course[],
  profiles: Profile[],
  studentCourses: StudentCourse[],
  attempts: ExamAttempt[],
  attendance: AttendanceRecord[]
): TierDashboardSeedBundle {
  const activeTier: '1' | '2' | '3' = tier ?? '3';
  const rand = seededRandom(`dashboard-${activeTier}-${tierCourses.length}`);

  const courseIds = new Set(tierCourses.map((c) => c.id));
  const enrolledStudentIds = new Set(
    studentCourses
      .filter((sc) => courseIds.has(sc.courseId))
      .map((sc) => sc.studentId)
  );

  const tierStudents = profiles.filter(
    (p) => p.role === 'student' && enrolledStudentIds.has(p.id)
  );

  const assignedSubjectsCount =
    tierCourses.length > 0 ? tierCourses.length : activeTier === '3' ? 12 : 16;

  const totalStudentsCount =
    tierStudents.length > 0
      ? tierStudents.length
      : activeTier === '1'
        ? 48
        : activeTier === '2'
          ? 40
          : 36;

  const scopedAttempts = attempts.filter((a) => courseIds.has(a.courseId));
  const avgClassUnderstandingPercent =
    scopedAttempts.length > 0
      ? Math.round(
          (scopedAttempts.reduce(
            (sum, a) => sum + a.earnedMarks / Math.max(1, a.availableMarks),
            0
          ) /
            scopedAttempts.length) *
            100
        )
      : activeTier === '1'
        ? 84
        : activeTier === '2'
          ? 81
          : 87;

  const scopedAttendance = attendance.filter((a) => courseIds.has(a.courseId));
  let present = scopedAttendance.filter((a) => a.status === 'present').length;
  let late = scopedAttendance.filter((a) => a.status === 'late').length;
  let absent = scopedAttendance.filter((a) => a.status === 'absent').length;

  if (present + late + absent === 0) {
    present = activeTier === '1' ? 38 : activeTier === '2' ? 31 : 29;
    late = activeTier === '1' ? 6 : activeTier === '2' ? 5 : 4;
    absent = activeTier === '1' ? 4 : activeTier === '2' ? 4 : 3;
  }

  const totalMarksCount = Math.max(1, present + late + absent);
  const attendanceOverviewPercent = Math.round(
    ((present + late * 0.5) / totalMarksCount) * 100
  );

  const fallbackAttentionNames =
    activeTier === '1'
      ? [
          'Tanvir Ahmed',
          'Bristi Akter',
          'Mehedi Hasan',
          'Nadia Islam',
          'Riad Chowdhury',
        ]
      : activeTier === '2'
        ? [
            'Fahim Rahman',
            'Jannat Begum',
            'Nabil Hossain',
            'Tania Khatun',
            'Arafat Siddiqui',
          ]
        : [
            'Sajib Khan',
            'Raisa Mia',
            'Asif Sarker',
            'Prity Bhuiyan',
            'Shuvo Islam',
          ];

  const primaryCourseCode = tierCourses[0]?.code ?? 'CORE-101';

  const studentsNeedingAttention: AttentionStudentRow[] = Array.from(
    { length: 5 },
    (_, idx) => {
      const candidate = tierStudents[idx];
      const stuAtt = candidate
        ? scopedAttendance.filter((a) => a.studentId === candidate.id)
        : [];
      const attPct =
        stuAtt.length > 0
          ? Math.round(
              (stuAtt.filter((a) => a.status !== 'absent').length /
                stuAtt.length) *
                100
            )
          : Math.max(54, Math.min(73, 58 + idx * 3 + Math.round(rand() * 3)));

      const stuAttempts = candidate
        ? scopedAttempts.filter((a) => a.studentId === candidate.id)
        : [];
      const scorePct =
        stuAttempts.length > 0
          ? Math.round(
              (stuAttempts.reduce(
                (sum, a) => sum + a.earnedMarks / Math.max(1, a.availableMarks),
                0
              ) /
                stuAttempts.length) *
                100
            )
          : Math.max(46, Math.min(64, 48 + idx * 4 + Math.round(rand() * 3)));

      const courseForRow =
        tierCourses[idx % Math.max(1, tierCourses.length)]?.code ??
        primaryCourseCode;

      return {
        studentId: candidate?.id ?? `attn-${activeTier}-${idx + 1}`,
        fullName: candidate?.fullName ?? fallbackAttentionNames[idx],
        institutionalId:
          candidate?.institutionalId ??
          (activeTier === '1'
            ? `20251011000${12 + idx}`
            : activeTier === '2'
              ? `20252011200${24 + idx}`
              : `20243211300${71 + idx}`),
        courseCode: courseForRow,
        attendancePercent: attPct,
        understandingPercent: scorePct,
        reason:
          attPct < 75 && scorePct < 65
            ? 'Low attendance & below 65% understanding'
            : attPct < 75
              ? 'Attendance below 75% threshold'
              : 'Topic mastery below 65%',
      };
    }
  );

  return {
    tier: activeTier,
    assignedSubjectsCount,
    totalStudentsCount,
    avgClassUnderstandingPercent,
    attendanceOverviewPercent,
    attendanceBreakdown: { present, late, absent },
    studentsNeedingAttention,
  };
}

interface ClassSubjectSpec {
  tier: '1' | '2';
  classNumber: number;
  code: string;
  title: string;
  stream: 'General' | 'Science' | 'Business Studies' | 'Humanities';
}

interface UniversityCourseSpec {
  year: AcademicYear;
  semester: 1 | 2 | 3;
  code: string;
  title: string;
  department: string;
}

const SCHOOL_CORE_TEMPLATES: Omit<ClassSubjectSpec, 'tier' | 'classNumber'>[] = [
  { code: 'BAN', title: 'Bangla', stream: 'General' },
  { code: 'ENG', title: 'English', stream: 'General' },
  { code: 'MAT', title: 'Mathematics', stream: 'General' },
  { code: 'REL', title: 'Religion & Moral Education', stream: 'General' },
];

const PRIMARY_EXTRA_TEMPLATES: Omit<ClassSubjectSpec, 'tier' | 'classNumber'>[] = [
  { code: 'SCI-P', title: 'Elementary Science', stream: 'General' },
  { code: 'BGS-P', title: 'Bangladesh & Global Studies', stream: 'General' },
];

const JUNIOR_EXTRA_TEMPLATES: Omit<ClassSubjectSpec, 'tier' | 'classNumber'>[] = [
  { code: 'ICT-J', title: 'Information & Communication Technology', stream: 'General' },
  { code: 'SCI-J', title: 'General Science', stream: 'General' },
  { code: 'BGS-J', title: 'Bangladesh & Global Studies', stream: 'General' },
];

const SSC_SUBJECT_TEMPLATES: Omit<ClassSubjectSpec, 'tier' | 'classNumber'>[] = [
  { code: 'SSC-101', title: 'Bangla 1st & 2nd Paper', stream: 'General' },
  { code: 'SSC-107', title: 'English 1st & 2nd Paper', stream: 'General' },
  { code: 'SSC-109', title: 'General Mathematics', stream: 'General' },
  { code: 'SSC-111', title: 'Religion & Moral Education', stream: 'General' },
  { code: 'SSC-275', title: 'Information & Communication Technology', stream: 'General' },
  { code: 'SSC-136', title: 'Physics', stream: 'Science' },
  { code: 'SSC-137', title: 'Chemistry', stream: 'Science' },
  { code: 'SSC-138', title: 'Biology', stream: 'Science' },
  { code: 'SSC-126', title: 'Higher Mathematics', stream: 'Science' },
  { code: 'SSC-146', title: 'Accounting', stream: 'Business Studies' },
  { code: 'SSC-152', title: 'Finance & Banking', stream: 'Business Studies' },
  { code: 'SSC-143', title: 'Business Entrepreneurship', stream: 'Business Studies' },
  { code: 'SSC-153', title: 'History of Bangladesh & World Civilization', stream: 'Humanities' },
  { code: 'SSC-110', title: 'Geography & Environment', stream: 'Humanities' },
  { code: 'SSC-140', title: 'Civics & Citizenship', stream: 'Humanities' },
  { code: 'SSC-119', title: 'Economics', stream: 'Humanities' },
];

const HSC_SUBJECT_TEMPLATES: Omit<ClassSubjectSpec, 'tier' | 'classNumber'>[] = [
  { code: 'HSC-101', title: 'Bangla (1st & 2nd Paper)', stream: 'General' },
  { code: 'HSC-107', title: 'English (1st & 2nd Paper)', stream: 'General' },
  { code: 'HSC-275', title: 'Information & Communication Technology', stream: 'General' },
  { code: 'HSC-174', title: 'Physics (1st & 2nd Paper)', stream: 'Science' },
  { code: 'HSC-176', title: 'Chemistry (1st & 2nd Paper)', stream: 'Science' },
  { code: 'HSC-178', title: 'Biology (1st & 2nd Paper)', stream: 'Science' },
  { code: 'HSC-265', title: 'Higher Mathematics (1st & 2nd Paper)', stream: 'Science' },
  { code: 'HSC-253', title: 'Accounting (1st & 2nd Paper)', stream: 'Business Studies' },
  { code: 'HSC-277', title: 'Business Organization & Management', stream: 'Business Studies' },
  { code: 'HSC-292', title: 'Finance, Banking & Insurance', stream: 'Business Studies' },
  { code: 'HSC-109', title: 'Economics (1st & 2nd Paper)', stream: 'Business Studies' },
  { code: 'HSC-129', title: 'Statistics (1st & 2nd Paper)', stream: 'Business Studies' },
  { code: 'HSC-269', title: 'Civics & Good Governance', stream: 'Humanities' },
  { code: 'HSC-304', title: 'History (1st & 2nd Paper)', stream: 'Humanities' },
  { code: 'HSC-267', title: 'Islamic History & Culture', stream: 'Humanities' },
  { code: 'HSC-117', title: 'Sociology (1st & 2nd Paper)', stream: 'Humanities' },
  { code: 'HSC-271', title: 'Social Work (1st & 2nd Paper)', stream: 'Humanities' },
  { code: 'HSC-121', title: 'Logic (1st & 2nd Paper)', stream: 'Humanities' },
  { code: 'HSC-125', title: 'Geography (1st & 2nd Paper)', stream: 'Humanities' },
  { code: 'HSC-123', title: 'Psychology (1st & 2nd Paper)', stream: 'Humanities' },
];

const UNIVERSITY_SUBJECT_TEMPLATES: Omit<UniversityCourseSpec, 'year' | 'semester'>[] = [
  { code: 'CSE-101', title: 'Structured Programming & Algorithms', department: 'Computer Science & Engineering (CSE)' },
  { code: 'MAT-105', title: 'Differential & Integral Calculus', department: 'Computer Science & Engineering (CSE)' },
  { code: 'CSE-211', title: 'Data Structures & Discrete Math', department: 'Computer Science & Engineering (CSE)' },
  { code: 'CSE-221', title: 'Object-Oriented Programming (Java)', department: 'Computer Science & Engineering (CSE)' },
  { code: 'CSE-341', title: 'Computer Networking', department: 'Computer Science & Engineering (CSE)' },
  { code: 'CSE-345', title: 'Software Engineering & Architecture', department: 'Software Engineering (SE)' },
  { code: 'CSE-343', title: 'Computer Architecture', department: 'Computer Science & Engineering (CSE)' },
  { code: 'CSE-401', title: 'Distributed Systems & Cloud Security', department: 'Computer Science & Engineering (CSE)' },
  { code: 'BBA-204', title: 'Principles of Management & Analytics', department: 'Business Administration (BBA)' },
  { code: 'ENG-112', title: 'Academic & Technical Communication', department: 'Computer Science & Engineering (CSE)' },
];

const TEACHER_FIRST_NAMES = [
  'Abdul Ahad', 'Nasrin', 'Tanvir', 'Farhana', 'Mahmudul',
  'Sharmin', 'Kamrul', 'Nusrat', 'Tariqul', 'Sabina',
  'Rashedul', 'Mehnaz', 'Ashraful', 'Lamia', 'Rezaul',
  'Samira', 'Habibur', 'Tanjina', 'Zahidul', 'Sumaiya',
];

const TEACHER_LAST_NAMES = [
  'Emon', 'Akter', 'Hasan', 'Islam', 'Chowdhury',
  'Rahman', 'Hossain', 'Begum', 'Ahmed', 'Khatun',
  'Siddiqui', 'Khan', 'Mia', 'Sarker', 'Bhuiyan',
];

const STUDENT_FIRST_NAMES = [
  'Arafat', 'Mim', 'Sajib', 'Tania', 'Nabil',
  'Raisa', 'Fahim', 'Jannat', 'Mehedi', 'Bristi',
  'Asif', 'Prity', 'Sakib', 'Farzana', 'Riad',
  'Nadia', 'Imran', 'Anika', 'Shuvo', 'Maliha',
];

function buildClassSpecs(): ClassSubjectSpec[] {
  const specs: ClassSubjectSpec[] = [];

  for (let cls = 1; cls <= 5; cls++) {
    for (const item of [...SCHOOL_CORE_TEMPLATES, ...PRIMARY_EXTRA_TEMPLATES]) {
      specs.push({
        tier: '1',
        classNumber: cls,
        code: `${item.code}-C${cls}`,
        title: `${item.title} (Class ${cls})`,
        stream: item.stream,
      });
    }
  }

  for (let cls = 6; cls <= 8; cls++) {
    for (const item of [...SCHOOL_CORE_TEMPLATES, ...JUNIOR_EXTRA_TEMPLATES]) {
      specs.push({
        tier: '1',
        classNumber: cls,
        code: `${item.code}-C${cls}`,
        title: `${item.title} (Class ${cls})`,
        stream: item.stream,
      });
    }
  }

  for (let cls = 9; cls <= 10; cls++) {
    for (const item of SSC_SUBJECT_TEMPLATES) {
      specs.push({
        tier: '1',
        classNumber: cls,
        code: `${item.code}-C${cls}`,
        title: `${item.title} (Class ${cls})`,
        stream: item.stream,
      });
    }
  }

  for (let cls = 11; cls <= 12; cls++) {
    for (const item of HSC_SUBJECT_TEMPLATES) {
      specs.push({
        tier: '2',
        classNumber: cls,
        code: `${item.code}-C${cls}`,
        title: `${item.title} (Class ${cls})`,
        stream: item.stream,
      });
    }
  }

  return specs;
}

function buildUniversitySpecs(): UniversityCourseSpec[] {
  const specs: UniversityCourseSpec[] = [];

  for (const year of [1, 2, 3, 4] as AcademicYear[]) {
    for (const semester of [1, 2, 3] as const) {
      const startIdx = ((year - 1) * 3 + (semester - 1)) * 2;
      for (let offset = 0; offset < 2; offset++) {
        const tpl =
          UNIVERSITY_SUBJECT_TEMPLATES[
            (startIdx + offset) % UNIVERSITY_SUBJECT_TEMPLATES.length
          ];
        specs.push({
          year,
          semester,
          code: `${tpl.code}-Y${year}S${semester}`,
          title: `${tpl.title} (Year ${year} • Sem ${semester})`,
          department: tpl.department,
        });
      }
    }
  }

  return specs;
}

function resolveProfileTier(profile: Profile): '1' | '2' | '3' {
  const instId = profile.institutionalId ?? '';
  if (/^\d{13}$/.test(instId) && ['1', '2', '3'].includes(instId[4])) {
    return instId[4] as '1' | '2' | '3';
  }
  if (/^\d{7}$/.test(instId) && ['1', '2', '3'].includes(instId[0])) {
    return instId[0] as '1' | '2' | '3';
  }
  if (profile.id.includes('col')) return '2';
  if (profile.id.includes('sch')) return '1';
  return '3';
}

function buildTierAchievements(
  profiles: Profile[],
  _attempts: ExamAttempt[],
  _attendance: AttendanceRecord[]
): MockDatabase['achievements'] {
  const tiers: ('1' | '2' | '3')[] = ['1', '2', '3'];
  const achievementTierMap: Record<
    '1' | '2' | '3',
    MockDatabase['achievements'][number]['tier']
  > = {
    '1': 'silver',
    '2': 'gold',
    '3': 'platinum',
  };
  const seeded: MockDatabase['achievements'] = [];

  for (const tier of tiers) {
    const studentIds = profiles
      .filter((p) => p.role === 'student' && resolveProfileTier(p) === tier)
      .map((p) => p.id);

    const teacherIds = profiles
      .filter((p) => p.role === 'teacher' && resolveProfileTier(p) === tier)
      .map((p) => p.id);

    const tierLabel =
      tier === '1'
        ? 'School (SSC)'
        : tier === '2'
          ? 'College (HSC)'
          : 'University';

    const studentMilestones: {
      suffix: string;
      title: string;
      description: string;
      criteriaLabel: string;
      medal: MockDatabase['achievements'][number]['tier'];
    }[] = [
      {
        suffix: 'first-attempt-ace',
        title: `${tierLabel} First-Attempt Ace`,
        description: `Completed first-attempt checkpoints with strong mastery in ${tierLabel}.`,
        criteriaLabel: 'First-Attempt Checkpoint Milestone',
        medal: achievementTierMap[tier],
      },
      {
        suffix: 'session-streak',
        title: `${tierLabel} Session Streak`,
        description: `Maintained steady lecture attendance across ${tierLabel} classes.`,
        criteriaLabel: 'Consistent Session Attendance',
        medal: 'bronze',
      },
      {
        suffix: 'retake-improver',
        title: `${tierLabel} Growth & Retake Mastery`,
        description: `Demonstrated topic mastery and steady improvement in ${tierLabel}.`,
        criteriaLabel: 'Assessment Mastery & Growth',
        medal: achievementTierMap[tier],
      },
      {
        suffix: 'honor-scholar',
        title: `${tierLabel} Honor Scholar`,
        description: `Active scholar milestone across ${tierLabel} subjects and labs.`,
        criteriaLabel: 'Active Tier Scholar',
        medal: tier === '3' ? 'platinum' : 'gold',
      },
    ];

    for (const m of studentMilestones) {
      seeded.push({
        id: `ach-tier-${tier}-stu-${m.suffix}`,
        title: m.title,
        description: m.description,
        criteriaLabel: m.criteriaLabel,
        roleScope: 'student',
        tier: m.medal,
        unlockedByProfileIds: studentIds,
      });
    }

    const teacherMilestones: {
      suffix: string;
      title: string;
      description: string;
      criteriaLabel: string;
      medal: MockDatabase['achievements'][number]['tier'];
    }[] = [
      {
        suffix: 'instructional-lead',
        title: `${tierLabel} Instructional Excellence`,
        description: `Delivered structured sessions and notes across ${tierLabel}.`,
        criteriaLabel: 'Active Tier Faculty',
        medal: achievementTierMap[tier],
      },
      {
        suffix: 'attendance-mentor',
        title: `${tierLabel} Attendance & Feedback Mentor`,
        description: `Maintained timely attendance logs and assessment reviews in ${tierLabel}.`,
        criteriaLabel: 'Attendance & Grading Mentorship',
        medal: 'silver',
      },
    ];

    for (const tm of teacherMilestones) {
      seeded.push({
        id: `ach-tier-${tier}-tch-${tm.suffix}`,
        title: tm.title,
        description: tm.description,
        criteriaLabel: tm.criteriaLabel,
        roleScope: 'teacher',
        tier: tm.medal,
        unlockedByProfileIds: teacherIds,
      });
    }
  }

  return seeded;
}

const RAW_MOCK_DB: MockDatabase = {
  institutionSettings: {
    lateAttendanceWeight: 0.5,
    teacherLeaderboardStudentVisibility: 'full',
    studentLeaderboardWindowMode: 'top10_plus_neighborhood',
  },

  profiles: [
    {
      id: 'stu-reehan',
      institutionalId: '2024321130069',
      fullName: 'Reehan Khadem',
      initials: 'RK',
      role: 'student',
      department: 'Computer Science & Engineering (CSE)',
      email: 'reehan.khadem@medhatrack.edu',
      phone: '+880 1711-220069',
      location: 'Dhaka, Bangladesh',
      officeOrStudyNote: 'Distributed Systems & Secure Networking',
      bio: 'Year 3 CSE undergraduate focused on protocol engineering and clean software architecture.',
      academicYear: 3,
      academicSemester: 1 as AcademicSemester,
    },
    {
      id: 'stu-col-ayesha',
      institutionalId: '2025201120001',
      fullName: 'Ayesha Siddika',
      initials: 'AS',
      role: 'student',
      department: 'College — Science (Class 12)',
      email: 'ayesha.siddika@medhatrack.edu',
      phone: '+880 1712-440001',
      location: 'Dhaka, Bangladesh',
      officeOrStudyNote: 'HSC Science • ICT, Physics & Organic Chemistry',
      bio: 'Class 12 HSC Science student preparing for board examinations.',
      academicYear: 2,
      academicSemester: 1 as AcademicSemester,
    },
    {
      id: 'stu-sch-rafi',
      institutionalId: '2025101100001',
      fullName: 'Rafiul Karim',
      initials: 'RK',
      role: 'student',
      department: 'School — Science (Class 10)',
      email: 'rafiul.karim@medhatrack.edu',
      phone: '+880 1713-550001',
      location: 'Chattogram, Bangladesh',
      officeOrStudyNote: 'SSC Science • Physics, Chemistry & Mathematics',
      bio: 'Class 10 SSC Science candidate focused on analytical problem solving.',
      academicYear: 2,
      academicSemester: 1 as AcademicSemester,
    },
    {
      id: 'tch-shah',
      institutionalId: '3210420',
      fullName: 'Shah Naohaj Khan',
      initials: 'SK',
      role: 'teacher',
      department: 'Computer Science & Engineering (CSE)',
      email: 'shah.naohaj@medhatrack.edu',
      phone: '+880 1711-330420',
      location: 'Dhaka, Bangladesh',
      officeOrStudyNote: 'Room 402 • Sun & Tue 2:00 PM – 4:00 PM',
      bio: 'Associate Professor teaching Computer Networking and Object-Oriented Java Systems.',
    },
    {
      id: 'tch-col-nasrin',
      institutionalId: '2010001',
      fullName: 'Prof. Nasrin Akter',
      initials: 'NA',
      role: 'teacher',
      department: 'College — Science',
      email: 'nasrin.akter@medhatrack.edu',
      phone: '+880 1712-660001',
      location: 'Dhaka, Bangladesh',
      officeOrStudyNote: 'College Science Wing • Lab 204',
      bio: 'Senior Lecturer in HSC Information & Communication Technology, Physics, Chemistry, and Higher Math.',
    },
    {
      id: 'tch-sch-emon',
      institutionalId: '1010001',
      fullName: 'Abdul Ahad Emon',
      initials: 'AE',
      role: 'teacher',
      department: 'School — Science',
      email: 'abdul.ahad.emon@medhatrack.edu',
      phone: '+880 1713-770001',
      location: 'Dhaka, Bangladesh',
      officeOrStudyNote: 'Secondary Academic Block • Room 12',
      bio: 'Lead School Teacher for SSC Physics, Chemistry, Biology, and General Mathematics.',
    },
    {
      id: 'adm-root',
      institutionalId: 'EMP-2024-0469',
      fullName: 'Labib Siddiky',
      initials: 'LS',
      role: 'admin',
      department: 'Academic Operations & Governance',
      email: 'labib.siddiky@medhatrack.edu',
      phone: '+880 1711-990469',
      location: 'Dhaka, Bangladesh',
      officeOrStudyNote: 'Registrar & Academic Systems Desk • Bldg A',
      bio: 'Platform administrator overseeing institutional IDs, role assignments, and course catalogs.',
    },
  ],

  courses: [],
  teacherCourses: [],
  studentCourses: [],
  lectures: [],
  lectureNotes: [],
  exams: [],
  attempts: [],
  attendance: [],
  questions: [],
  previousQuestions: [],
  achievements: [],
};

function seedOfferingRecords(
  params: {
    idPrefix: string;
    tier: '1' | '2' | '3';
    code: string;
    title: string;
    section: string;
    department: string;
    offeringTerm: string;
    catalogYear: AcademicYear;
    catalogSemester: AcademicSemester;
    seedIndex: number;
  },
  collections: {
    profiles: Profile[];
    courses: Course[];
    teacherCourses: TeacherCourse[];
    studentCourses: StudentCourse[];
    lectures: Lecture[];
    lectureNotes: LectureNote[];
    exams: Exam[];
    attempts: ExamAttempt[];
    attendance: AttendanceRecord[];
    existingProfileIds: Set<string>;
    existingCourseIds: Set<string>;
  }
) {
  const {
    idPrefix,
    tier,
    code,
    title,
    section,
    department,
    offeringTerm,
    catalogYear,
    catalogSemester,
    seedIndex,
  } = params;
  const {
    profiles,
    courses,
    teacherCourses,
    studentCourses,
    lectures,
    lectureNotes,
    exams,
    attempts,
    attendance,
    existingProfileIds,
    existingCourseIds,
  } = collections;

  const tFirst = TEACHER_FIRST_NAMES[seedIndex % TEACHER_FIRST_NAMES.length].trim();
  const tLast = TEACHER_LAST_NAMES[(seedIndex * 3) % TEACHER_LAST_NAMES.length];
  const teacherId = `tch-${idPrefix}`;

  const blockCode = String(100 + (seedIndex % 900));
  const serialCode = String(100 + ((seedIndex * 7) % 900));
  const teacherInstId = `${tier}${blockCode}${serialCode}`;

  if (!existingProfileIds.has(teacherId)) {
    profiles.push({
      id: teacherId,
      institutionalId: teacherInstId,
      fullName: `${tFirst} ${tLast}`,
      initials: `${tFirst[0]}${tLast[0]}`,
      role: 'teacher',
      department,
      email: `${tFirst.toLowerCase()}.${tLast.toLowerCase()}.${seedIndex + 1}@medhatrack.edu`,
    });
    existingProfileIds.add(teacherId);
  }

  const courseId = `crs-${idPrefix}`;
  if (!existingCourseIds.has(courseId)) {
    courses.push({
      id: courseId,
      code,
      title,
      section,
      department,
      catalogYear,
      catalogSemester,
      offeringTerm,
      difficultyWeight: 1.0,
    });
    existingCourseIds.add(courseId);
  }

  teacherCourses.push({
    id: `tc-${idPrefix}`,
    teacherId,
    courseId,
    isLead: section === 'Section A',
  });

  const lectureId = `lec-${idPrefix}-1`;
  lectures.push({
    id: lectureId,
    courseId,
    lectureNumber: 1,
    title: `${title} — Core Concepts`,
    description: `Core instructional session for ${title} (${section}).`,
    scheduledDate: '2026-11-15',
    isCompletedByTeacher: true,
    completedAt: '2026-11-15T10:00:00Z',
    completedByTeacherId: teacherId,
  });

  lectureNotes.push({
    id: `note-${idPrefix}-1`,
    lectureId,
    courseId,
    title: `${code} Lecture 1 Notes`,
    fileName: `${code.toLowerCase()}-lec-01.pdf`,
    fileType: 'PDF',
    fileSizeLabel: '1.2 MB',
    uploadedByTeacherId: teacherId,
    uploadedAt: '2026-11-15T10:15:00Z',
    accessScope: 'enrolled_and_assigned_only',
  });

  const examId = `exm-${idPrefix}-1`;
  const totalMarks = 20;
  exams.push({
    id: examId,
    courseId,
    lectureId,
    title: `${code} Checkpoint Assessment`,
    description: `First-attempt checkpoint evaluation for ${title}.`,
    totalMarks,
    durationMinutes: 15,
    retakeAllowed: true,
    retakeDurationMinutes: 15,
    passingScorePercent: 60,
    availableFrom: '2026-11-15T08:00:00Z',
    availableUntil: '2026-12-25T23:59:59Z',
    discloseAnswersAfterSubmit: true,
    discloseExplanationsAfterSubmit: true,
    createdByTeacherId: teacherId,
  });

  for (let sIdx = 0; sIdx < 4; sIdx++) {
    const sFirst = STUDENT_FIRST_NAMES[(seedIndex * 4 + sIdx) % STUDENT_FIRST_NAMES.length];
    const sLast = TEACHER_LAST_NAMES[(seedIndex + sIdx) % TEACHER_LAST_NAMES.length];
    const studentId = `stu-${idPrefix}-${sIdx + 1}`;

    const yearPrefix = String(2025 + (seedIndex % 2));
    const studentSerial = String(
      10000000 + ((seedIndex * 13 + sIdx) % 89999999)
    );
    const studentInstId = `${yearPrefix}${tier}${studentSerial}`;

    if (!existingProfileIds.has(studentId)) {
      profiles.push({
        id: studentId,
        institutionalId: studentInstId,
        fullName: `${sFirst} ${sLast}`,
        initials: `${sFirst[0]}${sLast[0]}`,
        role: 'student',
        department,
        email: `${sFirst.toLowerCase()}.${sLast.toLowerCase()}.${seedIndex}.${sIdx}@student.medhatrack.edu`,
        academicYear: catalogYear,
        academicSemester: catalogSemester,
      });
      existingProfileIds.add(studentId);
    }

    studentCourses.push({
      id: `sc-${idPrefix}-${sIdx + 1}`,
      studentId,
      courseId,
      enrolledAt: '2026-09-01T08:00:00Z',
      enrolledTerm: offeringTerm,
      enrollmentType: 'regular',
    });

    const initialStatus = pickRandomAttendanceStatus(
      `${idPrefix}-${sIdx + 1}-${seedIndex}`
    );
    attendance.push({
      id: `attnd-${idPrefix}-${sIdx + 1}`,
      lectureId,
      courseId,
      studentId,
      status: initialStatus,
      markedByTeacherId: teacherId,
      markedAt: '2026-11-15T10:05:00Z',
    });

    const pct = getVariedStudentScorePercent(seedIndex, sIdx);
    attempts.push({
      id: `att-${idPrefix}-${sIdx + 1}`,
      examId,
      courseId,
      studentId,
      attemptType: 'original',
      startedAt: '2026-11-16T09:50:00Z',
      serverSubmittedAt: '2026-11-16T10:00:00Z',
      serverElapsedSeconds: 600 + sIdx * 40,
      timedOut: false,
      earnedMarks: Math.round((pct / 100) * totalMarks),
      availableMarks: totalMarks,
      gradingStatus: 'auto_graded',
      answers: [],
    });
  }
}

function buildCompleteDatabase(baseDb: MockDatabase): MockDatabase {
  const profiles: Profile[] = [...baseDb.profiles];
  const courses: Course[] = [...baseDb.courses];
  const teacherCourses: TeacherCourse[] = [...baseDb.teacherCourses];
  const studentCourses: StudentCourse[] = [...baseDb.studentCourses];
  const lectures: Lecture[] = [...baseDb.lectures];
  const lectureNotes: LectureNote[] = [...baseDb.lectureNotes];
  const exams: Exam[] = [...baseDb.exams];
  const attempts: ExamAttempt[] = [...baseDb.attempts];
  const attendance: AttendanceRecord[] = [...baseDb.attendance];

  const existingProfileIds = new Set(profiles.map((p) => p.id));
  const existingCourseIds = new Set(courses.map((c) => c.id));

  const collections = {
    profiles,
    courses,
    teacherCourses,
    studentCourses,
    lectures,
    lectureNotes,
    exams,
    attempts,
    attendance,
    existingProfileIds,
    existingCourseIds,
  };

  const sections = ['Section A', 'Section B', 'Section C', 'Section D'];
  let seedIndex = 0;

  for (const spec of buildClassSpecs()) {
    const isSchool = spec.tier === '1';
    const department = isSchool
      ? `School — ${spec.stream} (Class ${spec.classNumber})`
      : `College — ${spec.stream} (Class ${spec.classNumber})`;
    const offeringTerm = isSchool
      ? `SSC Class ${spec.classNumber}`
      : `HSC Class ${spec.classNumber}`;
    const mappedYear = (
      isSchool
        ? (Math.min(4, Math.max(1, ((spec.classNumber - 1) % 4) + 1)) as AcademicYear)
        : ((spec.classNumber - 10) as AcademicYear)
    );
    const mappedSemester = (((spec.classNumber % 3) + 1) as AcademicSemester);

    for (let secIdx = 0; secIdx < sections.length; secIdx++) {
      seedOfferingRecords(
        {
          idPrefix: `${spec.tier}-c${spec.classNumber}-${spec.code}-s${secIdx + 1}`,
          tier: spec.tier,
          code: spec.code,
          title: spec.title,
          section: sections[secIdx],
          department,
          offeringTerm,
          catalogYear: mappedYear,
          catalogSemester: mappedSemester,
          seedIndex: seedIndex++,
        },
        collections
      );
    }
  }

  for (const uSpec of buildUniversitySpecs()) {
    for (let secIdx = 0; secIdx < 3; secIdx++) {
      seedOfferingRecords(
        {
          idPrefix: `3-y${uSpec.year}-s${uSpec.semester}-${uSpec.code}-sec${secIdx + 1}`,
          tier: '3',
          code: uSpec.code,
          title: uSpec.title,
          section: sections[secIdx],
          department: uSpec.department,
          offeringTerm: `Year ${uSpec.year} • Semester ${uSpec.semester}`,
          catalogYear: uSpec.year,
          catalogSemester: uSpec.semester as AcademicSemester,
          seedIndex: seedIndex++,
        },
        collections
      );
    }
  }

  const achievements = [
    ...baseDb.achievements,
    ...buildTierAchievements(profiles, attempts, attendance),
  ];

  return {
    ...baseDb,
    profiles,
    courses,
    teacherCourses,
    studentCourses,
    lectures,
    lectureNotes,
    exams,
    attempts,
    attendance,
    achievements,
  };
}

export const INITIAL_MOCK_DB: MockDatabase = buildCompleteDatabase(RAW_MOCK_DB);