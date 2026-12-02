import {
  Attempt,
  AttendanceRecord,
  Course,
  Exam,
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

interface CurriculumSubjectSpec {
  tier: '1' | '2';
  classNumber: number;
  code: string;
  title: string;
  stream: 'General' | 'Science' | 'Business Studies' | 'Humanities';
}

const SCHOOL_SUBJECT_TEMPLATES: Omit<
  CurriculumSubjectSpec,
  'tier' | 'classNumber'
>[] = [
  { code: 'BAN', title: 'Bangla', stream: 'General' },
  { code: 'ENG', title: 'English', stream: 'General' },
  { code: 'MAT', title: 'Mathematics', stream: 'General' },
  { code: 'REL', title: 'Religion & Moral Education', stream: 'General' },
];

const PRIMARY_EXTRA_TEMPLATES: Omit<
  CurriculumSubjectSpec,
  'tier' | 'classNumber'
>[] = [
  { code: 'SCI-P', title: 'Elementary Science', stream: 'General' },
  { code: 'BGS-P', title: 'Bangladesh & Global Studies', stream: 'General' },
];

const JUNIOR_EXTRA_TEMPLATES: Omit<
  CurriculumSubjectSpec,
  'tier' | 'classNumber'
>[] = [
  { code: 'ICT-J', title: 'Information & Communication Technology', stream: 'General' },
  { code: 'SCI-J', title: 'General Science', stream: 'General' },
  { code: 'BGS-J', title: 'Bangladesh & Global Studies', stream: 'General' },
];

const SSC_SUBJECT_TEMPLATES: Omit<
  CurriculumSubjectSpec,
  'tier' | 'classNumber'
>[] = [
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

const HSC_SUBJECT_TEMPLATES: Omit<
  CurriculumSubjectSpec,
  'tier' | 'classNumber'
>[] = [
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

const TEACHER_FIRST_NAMES = [
  'Abdul Ahad',
  'Nasrin',
  'Tanvir',
  'Farhana',
  'Mahmudul',
  'Sharmin',
  'Kamrul',
  'Nusrat',
  'Tariqul',
  'Sabina',
  'Rashedul',
  'Mehnaz',
  'Ashraful',
  'Lamia',
  'Rezaul',
  'Samira',
  'Habibur',
  'Tanjina',
  'Zahidul',
  'Sumaiya',
];

const TEACHER_LAST_NAMES = [
  'Emon',
  'Akter',
  'Hasan',
  'Islam',
  'Chowdhury',
  'Rahman',
  'Hossain',
  'Begum',
  'Ahmed',
  'Khatun',
  'Siddiqui',
  'Khan',
  'Mia',
  'Sarker',
  'Bhuiyan',
];

const STUDENT_FIRST_NAMES = [
  'Arafat',
  'Mim',
  'Sajib',
  'Tania',
  'Nabil',
  'Raisa',
  'Fahim',
  'Jannat',
  'Mehedi',
  'Bristi',
  'Asif',
  'Prity',
  'Sakib',
  'Farzana',
  'Riad',
  'Nadia',
  'Imran',
  'Anika',
  'Shuvo',
  'Maliha',
];

function buildCurriculumSpecs(): CurriculumSubjectSpec[] {
  const specs: CurriculumSubjectSpec[] = [];

  for (let cls = 1; cls <= 5; cls++) {
    for (const item of [
      ...SCHOOL_SUBJECT_TEMPLATES,
      ...PRIMARY_EXTRA_TEMPLATES,
    ]) {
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
    for (const item of [
      ...SCHOOL_SUBJECT_TEMPLATES,
      ...JUNIOR_EXTRA_TEMPLATES,
    ]) {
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

const RAW_MOCK_DB: MockDatabase = {
  institutionSettings: {
    lateAttendanceWeight: 0.5,
    teacherLeaderboardStudentVisibility: 'full',
    studentLeaderboardWindowMode: 'top10_plus_neighborhood',
  },

  profiles: [
    // UNIVERSITY STUDENTS (Level 3 — 13-digit IDs: YYYY 3 GG CC RRRR)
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
      academicSemester: 1,
    },
    {
      id: 'stu-nusrat',
      institutionalId: '2024321130002',
      fullName: 'Nusrat Jahan',
      initials: 'NJ',
      role: 'student',
      department: 'Computer Science & Engineering (CSE)',
      email: 'nusrat.jahan@medhatrack.edu',
      academicYear: 3,
      academicSemester: 1,
    },
    {
      id: 'stu-samiul',
      institutionalId: '2024321130003',
      fullName: 'Samiul Islam',
      initials: 'SI',
      role: 'student',
      department: 'Computer Science & Engineering (CSE)',
      email: 'samiul.islam@medhatrack.edu',
      academicYear: 3,
      academicSemester: 1,
    },
    {
      id: 'stu-tasnim',
      institutionalId: '2025321130004',
      fullName: 'Tasnim Akter',
      initials: 'TA',
      role: 'student',
      department: 'Computer Science & Engineering (CSE)',
      email: 'tasnim.akter@medhatrack.edu',
      academicYear: 2,
      academicSemester: 2,
    },
    {
      id: 'stu-mahmudul',
      institutionalId: '2023321130005',
      fullName: 'Mahmudul Hasan',
      initials: 'MH',
      role: 'student',
      department: 'Computer Science & Engineering (CSE)',
      email: 'mahmudul.hasan@medhatrack.edu',
      academicYear: 4,
      academicSemester: 1,
    },
    {
      id: 'stu-nadia',
      institutionalId: '2024323130006',
      fullName: 'Nadia Chowdhury',
      initials: 'NC',
      role: 'student',
      department: 'Software Engineering (SE)',
      email: 'nadia.chowdhury@medhatrack.edu',
      academicYear: 3,
      academicSemester: 1,
    },
    {
      id: 'stu-farhan',
      institutionalId: '2024321130007',
      fullName: 'Farhan Sadik',
      initials: 'FS',
      role: 'student',
      department: 'Computer Science & Engineering (CSE)',
      email: 'farhan.sadik@medhatrack.edu',
      academicYear: 3,
      academicSemester: 1,
    },
    {
      id: 'stu-uni-maliha',
      institutionalId: '2024301130008',
      fullName: 'Maliha Tabassum',
      initials: 'MT',
      role: 'student',
      department: 'Business Administration (BBA)',
      email: 'maliha.tabassum@medhatrack.edu',
      academicYear: 3,
      academicSemester: 1,
    },

    // COLLEGE STUDENTS (Level 2)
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
      academicSemester: 1,
    },
    {
      id: 'stu-col-shakil',
      institutionalId: '2025201120002',
      fullName: 'Shakil Mahmud',
      initials: 'SM',
      role: 'student',
      department: 'College — Science (Class 12)',
      email: 'shakil.mahmud@medhatrack.edu',
      academicYear: 2,
      academicSemester: 1,
    },
    {
      id: 'stu-col-raisa',
      institutionalId: '2025201120003',
      fullName: 'Raisa Rahman',
      initials: 'RR',
      role: 'student',
      department: 'College — Science (Class 12)',
      email: 'raisa.rahman@medhatrack.edu',
      academicYear: 2,
      academicSemester: 1,
    },
    {
      id: 'stu-col-fariha',
      institutionalId: '2026202110004',
      fullName: 'Fariha Binte Karim',
      initials: 'FK',
      role: 'student',
      department: 'College — Commerce (Class 11)',
      email: 'fariha.karim@medhatrack.edu',
      academicYear: 1,
      academicSemester: 1,
    },
    {
      id: 'stu-col-tanvir',
      institutionalId: '2026203110005',
      fullName: 'Tanvir Alam',
      initials: 'TA',
      role: 'student',
      department: 'College — Arts (Class 11)',
      email: 'tanvir.alam@medhatrack.edu',
      academicYear: 1,
      academicSemester: 1,
    },

    // SCHOOL STUDENTS (Level 1)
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
      academicSemester: 1,
    },
    {
      id: 'stu-sch-mim',
      institutionalId: '2025101100002',
      fullName: 'Sanjida Akter Mim',
      initials: 'SM',
      role: 'student',
      department: 'School — Science (Class 10)',
      email: 'sanjida.mim@medhatrack.edu',
      academicYear: 2,
      academicSemester: 1,
    },
    {
      id: 'stu-sch-nafis',
      institutionalId: '2025101100003',
      fullName: 'Nafis Fuad',
      initials: 'NF',
      role: 'student',
      department: 'School — Science (Class 10)',
      email: 'nafis.fuad@medhatrack.edu',
      academicYear: 2,
      academicSemester: 1,
    },
    {
      id: 'stu-sch-joy',
      institutionalId: '2026102090004',
      fullName: 'Hasibul Hasan Joy',
      initials: 'HJ',
      role: 'student',
      department: 'School — Commerce (Class 9)',
      email: 'hasibul.joy@medhatrack.edu',
      academicYear: 1,
      academicSemester: 1,
    },
    {
      id: 'stu-sch-suborna',
      institutionalId: '2026103080005',
      fullName: 'Suborna Yasmin',
      initials: 'SY',
      role: 'student',
      department: 'School — Arts & Humanities (Class 8)',
      email: 'suborna.yasmin@medhatrack.edu',
      academicYear: 1,
      academicSemester: 1,
    },

    // TEACHERS — UNIVERSITY (3), COLLEGE (2), SCHOOL (1)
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
      id: 'tch-rahman',
      institutionalId: '3230002',
      fullName: 'Prof. Tariq Rahman',
      initials: 'TR',
      role: 'teacher',
      department: 'Software Engineering (SE)',
      email: 'tariq.rahman@medhatrack.edu',
      officeOrStudyNote: 'Room 308 • Mon & Wed 11:00 AM – 1:00 PM',
      bio: 'Faculty lead for Software Engineering and Systems Design.',
    },
    {
      id: 'tch-mizanur',
      institutionalId: '3210003',
      fullName: 'Dr. Mizanur Rahman',
      initials: 'MR',
      role: 'teacher',
      department: 'Computer Science & Engineering (CSE)',
      email: 'mizanur.rahman@medhatrack.edu',
      officeOrStudyNote: 'Room 415 • Tue & Thu 10:30 AM – 12:30 PM',
      bio: 'Professor specializing in Computer Architecture and High-Speed Networks.',
    },
    {
      id: 'tch-uni-farida',
      institutionalId: '3210004',
      fullName: 'Dr. Farida Yasmin',
      initials: 'FY',
      role: 'teacher',
      department: 'Computer Science & Engineering (CSE)',
      email: 'farida.yasmin@medhatrack.edu',
      officeOrStudyNote: 'Room 418 • Mon & Wed 2:30 PM – 4:30 PM',
      bio: 'Assistant Professor teaching Software Architecture and Systems Analysis.',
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
      id: 'tch-col-habib',
      institutionalId: '2020002',
      fullName: 'Md. Habibur Rahman',
      initials: 'HR',
      role: 'teacher',
      department: 'College — Commerce',
      email: 'habibur.rahman@medhatrack.edu',
      officeOrStudyNote: 'Commerce Faculty Room 105',
      bio: 'Lecturer in HSC Finance, Banking & Insurance and Accounting.',
    },
    {
      id: 'tch-col-farzana',
      institutionalId: '2030003',
      fullName: 'Farzana Yasmin',
      initials: 'FY',
      role: 'teacher',
      department: 'College — Arts & Humanities',
      email: 'farzana.yasmin@medhatrack.edu',
      officeOrStudyNote: 'Humanities Faculty Room 202',
      bio: 'Lecturer in HSC Economics & Civics.',
    },
    {
      id: 'tch-col-kamrul',
      institutionalId: '2010004',
      fullName: 'Kamrul Hasan',
      initials: 'KH',
      role: 'teacher',
      department: 'College — Science',
      email: 'kamrul.hasan@medhatrack.edu',
      officeOrStudyNote: 'College Science Wing • Room 210',
      bio: 'Lecturer in HSC Physics and Higher Mathematics.',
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
      id: 'tch-sch-salma',
      institutionalId: '1020002',
      fullName: 'Salma Begum',
      initials: 'SB',
      role: 'teacher',
      department: 'School — Commerce',
      email: 'salma.begum@medhatrack.edu',
      officeOrStudyNote: 'Secondary Academic Block • Room 08',
      bio: 'School Teacher for SSC Accounting & Business Studies.',
    },
    {
      id: 'tch-sch-mahbub',
      institutionalId: '1030003',
      fullName: 'Mahbubur Rahman',
      initials: 'MR',
      role: 'teacher',
      department: 'School — General & Humanities',
      email: 'mahbub.rahman@medhatrack.edu',
      officeOrStudyNote: 'Secondary Academic Block • Room 05',
      bio: 'Senior Teacher for SSC English & General Studies.',
    },
    {
      id: 'tch-sch-anwar',
      institutionalId: '1010004',
      fullName: 'Anwar Hossain',
      initials: 'AH',
      role: 'teacher',
      department: 'School — Science',
      email: 'anwar.hossain@medhatrack.edu',
      officeOrStudyNote: 'Secondary Academic Block • Room 15',
      bio: 'Assistant Teacher for SSC Chemistry and Biology.',
    },

    // ADMIN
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

  courses: [
    {
      id: 'crs-cn-a',
      code: 'CSE-341',
      title: 'Computer Networking',
      section: 'Section A',
      department: 'Computer Science & Engineering (CSE)',
      catalogYear: 3,
      catalogSemester: 1,
      offeringTerm: 'Fall 2026',
      difficultyWeight: 1.02,
    },
    {
      id: 'crs-cn-b',
      code: 'CSE-341',
      title: 'Computer Networking',
      section: 'Section B',
      department: 'Computer Science & Engineering (CSE)',
      catalogYear: 3,
      catalogSemester: 1,
      offeringTerm: 'Fall 2026',
      difficultyWeight: 1.02,
    },
    {
      id: 'crs-cn-c',
      code: 'CSE-341',
      title: 'Computer Networking',
      section: 'Section C',
      department: 'Computer Science & Engineering (CSE)',
      catalogYear: 3,
      catalogSemester: 1,
      offeringTerm: 'Fall 2026',
      difficultyWeight: 1.02,
    },
    {
      id: 'crs-java',
      code: 'CSE-221',
      title: 'Java Programming',
      section: 'Section A',
      department: 'Computer Science & Engineering (CSE)',
      catalogYear: 2,
      catalogSemester: 2,
      offeringTerm: 'Fall 2026',
      difficultyWeight: 1.0,
    },
    {
      id: 'crs-se',
      code: 'CSE-345',
      title: 'Software Engineering',
      section: 'Section A',
      department: 'Software Engineering (SE)',
      catalogYear: 3,
      catalogSemester: 1,
      offeringTerm: 'Fall 2026',
      difficultyWeight: 0.99,
    },
    {
      id: 'crs-ca',
      code: 'CSE-343',
      title: 'Computer Architecture',
      section: 'Section A',
      department: 'Computer Science & Engineering (CSE)',
      catalogYear: 3,
      catalogSemester: 1,
      offeringTerm: 'Fall 2026',
      difficultyWeight: 1.03,
    },
  ],

  teacherCourses: [
    { id: 'tc-1', teacherId: 'tch-shah', courseId: 'crs-cn-a', isLead: true },
    { id: 'tc-2', teacherId: 'tch-shah', courseId: 'crs-java', isLead: true },
    { id: 'tc-3', teacherId: 'tch-rahman', courseId: 'crs-cn-b', isLead: true },
    { id: 'tc-4', teacherId: 'tch-rahman', courseId: 'crs-se', isLead: true },
    { id: 'tc-5', teacherId: 'tch-mizanur', courseId: 'crs-cn-c', isLead: true },
    { id: 'tc-6', teacherId: 'tch-mizanur', courseId: 'crs-ca', isLead: true },
    { id: 'tc-6b', teacherId: 'tch-uni-farida', courseId: 'crs-se', isLead: false },
  ],

  studentCourses: [
    { id: 'sc-1', studentId: 'stu-reehan', courseId: 'crs-cn-a', enrolledAt: '2026-09-01T08:00:00Z', enrolledTerm: 'Fall 2026', enrollmentType: 'regular' },
    { id: 'sc-2', studentId: 'stu-reehan', courseId: 'crs-java', enrolledAt: '2026-09-01T08:00:00Z', enrolledTerm: 'Fall 2026', enrollmentType: 'cross_cohort' },
    { id: 'sc-3', studentId: 'stu-reehan', courseId: 'crs-se', enrolledAt: '2026-09-01T08:00:00Z', enrolledTerm: 'Fall 2026', enrollmentType: 'regular' },
    { id: 'sc-4', studentId: 'stu-reehan', courseId: 'crs-ca', enrolledAt: '2026-09-01T08:00:00Z', enrolledTerm: 'Fall 2026', enrollmentType: 'regular' },
    { id: 'sc-5', studentId: 'stu-nusrat', courseId: 'crs-cn-a', enrolledAt: '2026-09-01T08:00:00Z', enrolledTerm: 'Fall 2026', enrollmentType: 'regular' },
    { id: 'sc-6', studentId: 'stu-nusrat', courseId: 'crs-java', enrolledAt: '2026-09-01T08:00:00Z', enrolledTerm: 'Fall 2026', enrollmentType: 'cross_cohort' },
    { id: 'sc-7', studentId: 'stu-nusrat', courseId: 'crs-se', enrolledAt: '2026-09-01T08:00:00Z', enrolledTerm: 'Fall 2026', enrollmentType: 'regular' },
    { id: 'sc-8', studentId: 'stu-samiul', courseId: 'crs-cn-a', enrolledAt: '2026-09-01T08:00:00Z', enrolledTerm: 'Fall 2026', enrollmentType: 'regular' },
    { id: 'sc-9', studentId: 'stu-samiul', courseId: 'crs-java', enrolledAt: '2026-09-01T08:00:00Z', enrolledTerm: 'Fall 2026', enrollmentType: 'cross_cohort' },
    { id: 'sc-10', studentId: 'stu-samiul', courseId: 'crs-se', enrolledAt: '2026-09-01T08:00:00Z', enrolledTerm: 'Fall 2026', enrollmentType: 'regular' },
    { id: 'sc-11', studentId: 'stu-tasnim', courseId: 'crs-cn-a', enrolledAt: '2026-09-01T08:00:00Z', enrolledTerm: 'Fall 2026', enrollmentType: 'cross_cohort' },
    { id: 'sc-12', studentId: 'stu-tasnim', courseId: 'crs-java', enrolledAt: '2026-09-01T08:00:00Z', enrolledTerm: 'Fall 2026', enrollmentType: 'regular' },
    { id: 'sc-13', studentId: 'stu-mahmudul', courseId: 'crs-cn-a', enrolledAt: '2026-09-01T08:00:00Z', enrolledTerm: 'Fall 2026', enrollmentType: 'cross_cohort' },
    { id: 'sc-14', studentId: 'stu-mahmudul', courseId: 'crs-se', enrolledAt: '2026-09-01T08:00:00Z', enrolledTerm: 'Fall 2026', enrollmentType: 'cross_cohort' },
    { id: 'sc-15', studentId: 'stu-nadia', courseId: 'crs-cn-b', enrolledAt: '2026-09-01T08:00:00Z', enrolledTerm: 'Fall 2026', enrollmentType: 'regular' },
    { id: 'sc-16', studentId: 'stu-farhan', courseId: 'crs-cn-c', enrolledAt: '2026-09-01T08:00:00Z', enrolledTerm: 'Fall 2026', enrollmentType: 'regular' },
    { id: 'sc-16b', studentId: 'stu-uni-maliha', courseId: 'crs-se', enrolledAt: '2026-09-01T08:00:00Z', enrolledTerm: 'Fall 2026', enrollmentType: 'cross_cohort' },
  ],

  lectures: [
    {
      id: 'lec-cn-1',
      courseId: 'crs-cn-a',
      lectureNumber: 1,
      title: 'OSI Model & TCP/IP Protocol Stack',
      description: 'Layer responsibilities, packet encapsulation, and transport-layer handshakes.',
      scheduledDate: '2026-11-10',
      isCompletedByTeacher: true,
      completedAt: '2026-11-10T11:30:00Z',
      completedByTeacherId: 'tch-shah',
    },
    {
      id: 'lec-cn-2',
      courseId: 'crs-cn-a',
      lectureNumber: 2,
      title: 'IPv4 Subnetting, Routing & NAT',
      description: 'CIDR blocks, static vs dynamic routing, and Network Address Translation.',
      scheduledDate: '2026-11-17',
      isCompletedByTeacher: true,
      completedAt: '2026-11-17T11:30:00Z',
      completedByTeacherId: 'tch-shah',
    },
    {
      id: 'lec-cn-3',
      courseId: 'crs-cn-a',
      lectureNumber: 3,
      title: 'Application Layer Security & HTTPS/TLS',
      description: 'HTTP vs HTTPS, certificate chains, and TLS handshake verification.',
      scheduledDate: '2026-12-03',
      isCompletedByTeacher: false,
    },
    {
      id: 'lec-java-1',
      courseId: 'crs-java',
      lectureNumber: 1,
      title: 'OOP Foundations & Dynamic Polymorphism',
      description: 'Interfaces, abstract classes, and runtime method dispatch in Java.',
      scheduledDate: '2026-11-12',
      isCompletedByTeacher: true,
      completedAt: '2026-11-12T10:00:00Z',
      completedByTeacherId: 'tch-shah',
    },
    {
      id: 'lec-se-1',
      courseId: 'crs-se',
      lectureNumber: 1,
      title: 'Requirements Engineering & System Architecture',
      description: 'Functional vs non-functional specs, UML modeling, and traceability.',
      scheduledDate: '2026-11-14',
      isCompletedByTeacher: true,
      completedAt: '2026-11-14T14:00:00Z',
      completedByTeacherId: 'tch-rahman',
    },
    {
      id: 'lec-ca-1',
      courseId: 'crs-ca',
      lectureNumber: 1,
      title: 'Instruction Pipelining & Hazard Resolution',
      description: 'Data hazards, forwarding paths, and branch prediction pipelines.',
      scheduledDate: '2026-11-25',
      isCompletedByTeacher: true,
      completedAt: '2026-11-25T15:00:00Z',
      completedByTeacherId: 'tch-mizanur',
    },
  ],

  lectureNotes: [],
  exams: [],
  attempts: [],
  attendance: [],
};

function expandDatabaseWithClasses(baseDb: MockDatabase): MockDatabase {
  const specs = buildCurriculumSpecs();
  const profiles: Profile[] = [...baseDb.profiles];
  const courses: Course[] = [...baseDb.courses];
  const teacherCourses: TeacherCourse[] = [...baseDb.teacherCourses];
  const studentCourses: StudentCourse[] = [...baseDb.studentCourses];
  const lectures: Lecture[] = [...baseDb.lectures];
  const lectureNotes: LectureNote[] = [...baseDb.lectureNotes];
  const exams: Exam[] = [...baseDb.exams];
  const attempts: Attempt[] = [...baseDb.attempts];
  const attendance: AttendanceRecord[] = [...baseDb.attendance];

  const existingProfileIds = new Set(profiles.map((p) => p.id));
  const existingCourseIds = new Set(courses.map((c) => c.id));
  const sections = ['Section A', 'Section B', 'Section C', 'Section D'];

  specs.forEach((spec, specIndex) => {
    const isSchool = spec.tier === '1';
    const departmentLabel = isSchool
      ? `School — ${spec.stream} (Class ${spec.classNumber})`
      : `College — ${spec.stream} (Class ${spec.classNumber})`;
    const termLabel = isSchool
      ? `SSC Class ${spec.classNumber}`
      : `HSC Class ${spec.classNumber}`;
    const mappedYear = (
      isSchool
        ? Math.min(4, Math.max(1, ((spec.classNumber - 1) % 4) + 1))
        : spec.classNumber - 10
    ) as 1 | 2 | 3 | 4;
    const mappedSemester = ((spec.classNumber % 2) + 1) as 1 | 2;

    sections.forEach((sectionName, secIdx) => {
      const globalIdx = specIndex * sections.length + secIdx;
      const firstName =
        TEACHER_FIRST_NAMES[globalIdx % TEACHER_FIRST_NAMES.length].trim();
      const lastName =
        TEACHER_LAST_NAMES[(globalIdx * 3 + secIdx) % TEACHER_LAST_NAMES.length];
      const teacherId = `tch-gen-${spec.tier}-${spec.classNumber}-${spec.code}-${secIdx + 1}`;
      const groupCode = String((globalIdx % 90) + 10);
      const serialCode = String(1000 + (globalIdx % 8999));
      const institutionalId = `${spec.tier}00L${groupCode}${serialCode}`;

      let teacherProfile = profiles.find((p) => p.id === teacherId);
      if (!teacherProfile && !existingProfileIds.has(teacherId)) {
        teacherProfile = {
          id: teacherId,
          institutionalId,
          fullName: `${firstName} ${lastName}`,
          initials: `${firstName[0]}${lastName[0]}`,
          role: 'teacher',
          department: departmentLabel,
          email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}.${globalIdx + 1}@medhatrack.edu`,
        };
        profiles.push(teacherProfile);
        existingProfileIds.add(teacherId);
      }

      const courseId = `crs-gen-${spec.tier}-${spec.classNumber}-${spec.code}-${secIdx + 1}`;
      if (!existingCourseIds.has(courseId)) {
        courses.push({
          id: courseId,
          code: spec.code,
          title: spec.title,
          section: sectionName,
          department: departmentLabel,
          catalogYear: mappedYear,
          catalogSemester: mappedSemester,
          offeringTerm: termLabel,
          difficultyWeight: 1.0,
        });
        existingCourseIds.add(courseId);
      }

      if (teacherProfile) {
        teacherCourses.push({
          id: `tc-gen-${courseId}-${teacherProfile.id}`,
          teacherId: teacherProfile.id,
          courseId,
          isLead: secIdx === 0,
        });
      }

      const lec1Id = `lec-${courseId}-1`;
      lectures.push({
        id: lec1Id,
        courseId,
        lectureNumber: 1,
        title: `${spec.title} — Core Concepts & Foundations`,
        description: `Foundational topic delivery for ${sectionName} in ${termLabel}.`,
        scheduledDate: '2026-11-15',
        isCompletedByTeacher: true,
        completedAt: '2026-11-15T10:00:00Z',
        completedByTeacherId: teacherProfile?.id,
      });

      lectureNotes.push({
        id: `note-${courseId}-1`,
        lectureId: lec1Id,
        courseId,
        title: `${spec.code} Lecture 1 Notes`,
        content: `Core concepts and worked examples for ${spec.title} (${sectionName}).`,
      });

      const examId = `exm-${courseId}-1`;
      exams.push({
        id: examId,
        courseId,
        lectureId: lec1Id,
        title: `${spec.code} Checkpoint Assessment`,
        totalMarks: 20,
        durationMinutes: 15,
      });

      const baseScorePattern = [96, 88, 88, 76];
      for (let sIdx = 0; sIdx < 4; sIdx++) {
        const sFirst =
          STUDENT_FIRST_NAMES[
            (globalIdx * 4 + sIdx) % STUDENT_FIRST_NAMES.length
          ];
        const sLast =
          TEACHER_LAST_NAMES[(globalIdx + sIdx) % TEACHER_LAST_NAMES.length];
        const studentId = `stu-gen-${spec.tier}-${spec.classNumber}-${spec.code}-${secIdx + 1}-${sIdx + 1}`;
        const studentInstId = `${String(2025 + (globalIdx % 2))}L${spec.tier}${String(1000000 + ((globalIdx * 13 + sIdx) % 8999999))}`;

        if (!existingProfileIds.has(studentId)) {
          profiles.push({
            id: studentId,
            institutionalId: studentInstId,
            fullName: `${sFirst} ${sLast}`,
            initials: `${sFirst[0]}${sLast[0]}`,
            role: 'student',
            department: departmentLabel,
            email: `${sFirst.toLowerCase()}.${sLast.toLowerCase()}.${globalIdx}.${sIdx}@student.medhatrack.edu`,
            academicYear: mappedYear,
            academicSemester: mappedSemester,
          });
          existingProfileIds.add(studentId);
        }

        studentCourses.push({
          id: `sc-${courseId}-${studentId}`,
          studentId,
          courseId,
          enrolledAt: '2026-09-01T08:00:00Z',
          enrolledTerm: termLabel,
          enrollmentType: 'regular',
        });

        attendance.push({
          id: `attnd-${lec1Id}-${studentId}`,
          lectureId: lec1Id,
          courseId,
          studentId,
          status: sIdx === 3 ? 'late' : 'present',
        });

        const score =
          baseScorePattern[(sIdx + secIdx) % baseScorePattern.length] -
          (sIdx === 3 ? globalIdx % 7 : 0);

        attempts.push({
          id: `att-${examId}-${studentId}`,
          examId,
          courseId,
          studentId,
          attemptType: 'original',
          scorePercent: Math.max(45, Math.min(100, score)),
          submittedAt: '2026-11-16T10:00:00Z',
        });
      }
    });
  });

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
  };
}

export const INITIAL_MOCK_DB: MockDatabase =
  expandDatabaseWithClasses(RAW_MOCK_DB);