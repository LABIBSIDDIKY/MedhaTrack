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

function buildTierAchievements(
  profiles: Profile[],
  attempts: ExamAttempt[],
  attendance: AttendanceRecord[]
): MockDatabase['achievements'] {
  const students = profiles.filter((p) => p.role === 'student');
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
    const tierStudents = students.filter((student) => {
      const instId = student.institutionalId ?? '';
      const resolvedTier =
        /^\d{13}$/.test(instId) && ['1', '2', '3'].includes(instId[4])
          ? (instId[4] as '1' | '2' | '3')
          : student.id.includes('col')
            ? '2'
            : student.id.includes('sch')
              ? '1'
              : '3';
      return resolvedTier === tier;
    });

    const tierLabel =
      tier === '1'
        ? 'School (SSC)'
        : tier === '2'
          ? 'College (HSC)'
          : 'University';

    const milestoneIds = tierStudents
      .filter((student) =>
        attempts.some(
          (a) =>
            a.studentId === student.id &&
            a.attemptType === 'original' &&
            a.availableMarks > 0 &&
            a.earnedMarks / a.availableMarks >= 0.85
        )
      )
      .map((s) => s.id);

    const attendanceIds = tierStudents
      .filter((student) =>
        attendance.some(
          (a) =>
            a.studentId === student.id &&
            (a.status === 'present' || a.status === 'late')
        )
      )
      .map((s) => s.id);

    seeded.push({
      id: `ach-tier-${tier}-first-attempt`,
      title: `${tierLabel} First-Attempt Ace`,
      description: `Score 85% or higher on an original ${tierLabel} checkpoint assessment.`,
      criteriaLabel: 'Original Attempt >= 85%',
      roleScope: 'student',
      tier: achievementTierMap[tier],
      unlockedByProfileIds:
        milestoneIds.length > 0 ? milestoneIds : tierStudents.slice(0, 2).map((s) => s.id),
    });

    seeded.push({
      id: `ach-tier-${tier}-attendance`,
      title: `${tierLabel} Session Streak`,
      description: `Maintain active lecture attendance across ${tierLabel} classes.`,
      criteriaLabel: 'Present or Late on Scheduled Lecture',
      roleScope: 'student',
      tier: achievementTierMap[tier],
      unlockedByProfileIds:
        attendanceIds.length > 0 ? attendanceIds : tierStudents.slice(0, 2).map((s) => s.id),
    });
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

  const scorePattern = [96, 88, 88, 76];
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

    attendance.push({
      id: `attnd-${idPrefix}-${sIdx + 1}`,
      lectureId,
      courseId,
      studentId,
      status: sIdx === 3 ? 'late' : 'present',
      markedByTeacherId: teacherId,
      markedAt: '2026-11-15T10:05:00Z',
    });

    const pct = Math.max(
      45,
      Math.min(100, scorePattern[(sIdx + seedIndex) % scorePattern.length] - (sIdx === 3 ? seedIndex % 7 : 0))
    );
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