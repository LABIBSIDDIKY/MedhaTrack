export type InstitutionLevelCode = '1' | '2' | '3';
export type InstitutionKind = 'school' | 'college' | 'university';
export type DisciplineCategory =
  | 'General'
  | 'Science'
  | 'Commerce'
  | 'Arts'
  | 'Commercial'
  | 'Science & Engineering';

export const INSTITUTION_LEVELS: Record<
  InstitutionLevelCode,
  { key: InstitutionKind; label: string }
> = {
  '1': { key: 'school', label: 'School' },
  '2': { key: 'college', label: 'College' },
  '3': { key: 'university', label: 'University' },
};

/** School & College Group Codes (2 digits) */
export const SCHOOL_COLLEGE_GROUPS: Record<
  string,
  { label: string; category: DisciplineCategory }
> = {
  '00': { label: 'General (Pre-Stream)', category: 'General' },
  '01': { label: 'Science', category: 'Science' },
  '02': { label: 'Commerce', category: 'Commerce' },
  '03': { label: 'Arts', category: 'Arts' },
};

/**
 * University Subject / Department Codes (2 digits):
 * 01–10: Commercial subjects
 * 11–20: Arts subjects
 * 21–30: Science & Engineering subjects
 */
export const UNIVERSITY_SUBJECT_CODES: Record<
  string,
  { label: string; category: 'Commercial' | 'Arts' | 'Science & Engineering' }
> = {
  '01': { label: 'Business Administration (BBA)', category: 'Commercial' },
  '02': { label: 'Accounting & Finance', category: 'Commercial' },
  '03': { label: 'Economics', category: 'Commercial' },
  '04': { label: 'Marketing', category: 'Commercial' },
  '05': { label: 'Management', category: 'Commercial' },
  '06': { label: 'Banking & Insurance', category: 'Commercial' },
  '07': { label: 'Supply Chain Management', category: 'Commercial' },
  '08': { label: 'International Business', category: 'Commercial' },
  '09': { label: 'Management Information Systems (MIS)', category: 'Commercial' },
  '10': { label: 'Tourism & Hospitality Management', category: 'Commercial' },

  '11': { label: 'English', category: 'Arts' },
  '12': { label: 'Bangla', category: 'Arts' },
  '13': { label: 'History', category: 'Arts' },
  '14': { label: 'Law (LLB / LLM)', category: 'Arts' },
  '15': { label: 'Philosophy', category: 'Arts' },
  '16': { label: 'Sociology', category: 'Arts' },
  '17': { label: 'Political Science', category: 'Arts' },
  '18': { label: 'International Relations', category: 'Arts' },
  '19': { label: 'Journalism & Media Studies', category: 'Arts' },
  '20': { label: 'Fine Arts & Design', category: 'Arts' },

  '21': { label: 'Computer Science & Engineering (CSE)', category: 'Science & Engineering' },
  '22': { label: 'Electrical & Electronic Engineering (EEE)', category: 'Science & Engineering' },
  '23': { label: 'Software Engineering (SE)', category: 'Science & Engineering' },
  '24': { label: 'Civil Engineering', category: 'Science & Engineering' },
  '25': { label: 'Mechanical Engineering', category: 'Science & Engineering' },
  '26': { label: 'Architecture', category: 'Science & Engineering' },
  '27': { label: 'Physics', category: 'Science & Engineering' },
  '28': { label: 'Mathematics', category: 'Science & Engineering' },
  '29': { label: 'Chemistry', category: 'Science & Engineering' },
  '30': { label: 'Biotechnology & Pharmacy', category: 'Science & Engineering' },
};

export interface ParsedStudentIdCode {
  raw: string;
  admissionYear: number;
  institutionLevelCode: InstitutionLevelCode;
  institutionKind: InstitutionKind;
  institutionLabel: string;
  groupOrDeptCode: string;
  groupOrDeptLabel: string;
  disciplineCategory: DisciplineCategory;
  classOrLevelCode: string;
  classOrLevelNumber: number;
  classOrLevelLabel: string;
  serialOrRoll: string;
}

export interface ParsedTeacherMentorCode {
  raw: string;
  institutionLevelCode: InstitutionLevelCode;
  institutionKind: InstitutionKind;
  institutionLabel: string;
  departmentCode: string;
  departmentLabel: string;
  disciplineCategory: DisciplineCategory;
  serialNumber: string;
}

export interface ParsedAdminEmployeeId {
  raw: string;
  hireYear: number;
  serialNumber: string;
}

function validateClassForInstitution(
  institutionLevelCode: InstitutionLevelCode,
  levelNumber: number
): { valid: true; label: string } | { valid: false; error: string } {
  if (institutionLevelCode === '1') {
    if (levelNumber === 0) return { valid: true, label: 'Kindergarten' };
    if (levelNumber >= 1 && levelNumber <= 10) {
      return { valid: true, label: `Class ${levelNumber}` };
    }
    return {
      valid: false,
      error: 'For School (digit 5 = 1), class digits 8–9 must be 00 (KG) or 01–10.',
    };
  }

  if (institutionLevelCode === '2') {
    if (levelNumber === 11 || levelNumber === 12) {
      return { valid: true, label: `College Class ${levelNumber}` };
    }
    return {
      valid: false,
      error: 'For College (digit 5 = 2), class digits 8–9 must be 11 or 12.',
    };
  }

  if (levelNumber === 13) return { valid: true, label: 'Graduate Level' };
  if (levelNumber === 14) return { valid: true, label: 'Post-Graduate Level' };
  return {
    valid: false,
    error: 'For University (digit 5 = 3), level digits 8–9 must be 13 (Graduate) or 14 (Post-Graduate).',
  };
}

function resolveGroupOrDepartment(
  institutionKind: InstitutionKind,
  code: string,
  classOrLevelNumber?: number
): { valid: true; label: string; category: DisciplineCategory } | { valid: false; error: string } {
  const num = Number(code);

  if (institutionKind === 'university') {
    if (num < 1 || num > 30) {
      return {
        valid: false,
        error:
          'University subject code must be 01–10 (Commercial), 11–20 (Arts), or 21–30 (Science & Engineering).',
      };
    }
    const entry = UNIVERSITY_SUBJECT_CODES[code];
    if (entry) return { valid: true, label: entry.label, category: entry.category };
    const fallbackCategory: DisciplineCategory =
      num <= 10 ? 'Commercial' : num <= 20 ? 'Arts' : 'Science & Engineering';
    return { valid: true, label: `${fallbackCategory} Subject ${code}`, category: fallbackCategory };
  }

  if (
    code === '00' &&
    institutionKind === 'school' &&
    (classOrLevelNumber === undefined || classOrLevelNumber <= 8)
  ) {
    return { valid: true, label: 'General (Pre-Stream)', category: 'General' };
  }

  const group = SCHOOL_COLLEGE_GROUPS[code];
  if (!group || code === '00') {
    return {
      valid: false,
      error: 'School & College group code must be 01 (Science), 02 (Commerce), or 03 (Arts).',
    };
  }
  return { valid: true, label: group.label, category: group.category };
}

/** Generates a 13-digit Student ID: YYYY L GG CC RRRR */
export function generateStudentIdCode(params: {
  admissionYear: number;
  institutionLevelCode: InstitutionLevelCode;
  groupOrDeptCode: string | number;
  classOrLevelNumber: number;
  serialOrRoll: number;
}): string {
  const year = String(params.admissionYear).padStart(4, '0').slice(-4);
  const group = String(params.groupOrDeptCode).padStart(2, '0').slice(-2);
  const cls = String(params.classOrLevelNumber).padStart(2, '0').slice(-2);
  const serial = String(params.serialOrRoll).padStart(4, '0').slice(-4);
  return `${year}${params.institutionLevelCode}${group}${cls}${serial}`;
}

export function parseStudentIdCode(
  code: string
): { valid: true; parsed: ParsedStudentIdCode } | { valid: false; error: string } {
  const clean = code.trim();
  if (!/^\d{13}$/.test(clean)) {
    return {
      valid: false,
      error: 'Student ID must be exactly 13 numeric digits (YYYYLGGCCRRRR).',
    };
  }

  const admissionYear = Number(clean.slice(0, 4));
  if (admissionYear < 1990 || admissionYear > 2099) {
    return { valid: false, error: 'Admission year (digits 1–4) must be between 1990 and 2099.' };
  }

  const institutionLevelCode = clean[4] as InstitutionLevelCode;
  const levelInfo = INSTITUTION_LEVELS[institutionLevelCode];
  if (!levelInfo) {
    return {
      valid: false,
      error: 'Digit 5 must be 1 (School), 2 (College), or 3 (University).',
    };
  }

  const groupOrDeptCode = clean.slice(5, 7);
  const classOrLevelCode = clean.slice(7, 9);
  const classOrLevelNumber = Number(classOrLevelCode);

  const classRes = validateClassForInstitution(institutionLevelCode, classOrLevelNumber);
  if (!classRes.valid) return { valid: false, error: classRes.error };

  const groupRes = resolveGroupOrDepartment(
    levelInfo.key,
    groupOrDeptCode,
    classOrLevelNumber
  );
  if (!groupRes.valid) return { valid: false, error: groupRes.error };

  const serialOrRoll = clean.slice(9, 13);
  if (serialOrRoll === '0000') {
    return { valid: false, error: 'Serial / Roll No. (digits 10–13) must be 0001–9999.' };
  }

  return {
    valid: true,
    parsed: {
      raw: clean,
      admissionYear,
      institutionLevelCode,
      institutionKind: levelInfo.key,
      institutionLabel: levelInfo.label,
      groupOrDeptCode,
      groupOrDeptLabel: groupRes.label,
      disciplineCategory: groupRes.category,
      classOrLevelCode,
      classOrLevelNumber,
      classOrLevelLabel: classRes.label,
      serialOrRoll,
    },
  };
}

/** Generates a 7-digit Teacher Mentor Code: L GG SSSS */
export function generateTeacherMentorCode(params: {
  institutionLevelCode: InstitutionLevelCode;
  departmentCode: string | number;
  serialNumber: number;
}): string {
  const dept = String(params.departmentCode).padStart(2, '0').slice(-2);
  const serial = String(params.serialNumber).padStart(4, '0').slice(-4);
  return `${params.institutionLevelCode}${dept}${serial}`;
}

export function parseTeacherMentorCode(
  code: string
): { valid: true; parsed: ParsedTeacherMentorCode } | { valid: false; error: string } {
  const clean = code.trim();
  if (!/^\d{7}$/.test(clean)) {
    return { valid: false, error: 'Teacher Mentor Code must be exactly 7 numeric digits.' };
  }

  const levelChar = clean[0] as InstitutionLevelCode;
  const levelInfo = INSTITUTION_LEVELS[levelChar];
  if (!levelInfo) {
    return {
      valid: false,
      error: 'Digit 1 must be 1 (School), 2 (College), or 3 (University).',
    };
  }

  const departmentCode = clean.slice(1, 3);
  const deptRes = resolveGroupOrDepartment(levelInfo.key, departmentCode);
  if (!deptRes.valid) return { valid: false, error: deptRes.error };

  const serialNumber = clean.slice(3, 7);
  if (serialNumber === '0000') {
    return { valid: false, error: 'Serial number (last 4 digits) must be 0001–9999.' };
  }

  return {
    valid: true,
    parsed: {
      raw: clean,
      institutionLevelCode: levelChar,
      institutionKind: levelInfo.key,
      institutionLabel: levelInfo.label,
      departmentCode,
      departmentLabel: deptRes.label,
      disciplineCategory: deptRes.category,
      serialNumber,
    },
  };
}

export function generateAdminEmployeeId(hireYear: number, serialNumber: number): string {
  const year = String(hireYear).padStart(4, '0').slice(-4);
  const serial = String(serialNumber).padStart(4, '0').slice(-4);
  return `EMP-${year}-${serial}`;
}

export function parseAdminEmployeeId(
  code: string
): { valid: true; parsed: ParsedAdminEmployeeId } | { valid: false; error: string } {
  const clean = code.trim().toUpperCase();
  const match = /^EMP-(\d{4})-(\d{4})$/.exec(clean);
  if (!match) {
    return {
      valid: false,
      error: 'Employee ID must follow the format EMP-YYYY-SSSS (e.g., EMP-2024-0001).',
    };
  }
  const hireYear = Number(match[1]);
  const serialNumber = match[2];
  if (hireYear < 1990 || hireYear > 2099 || serialNumber === '0000') {
    return { valid: false, error: 'Employee ID contains an invalid year or serial number.' };
  }
  return {
    valid: true,
    parsed: { raw: clean, hireYear, serialNumber },
  };
}

/**
 * Classifies Student (13-digit) or Teacher (7-digit) User ID on the public /login screen.
 * Admin Employee IDs are excluded so /admin remains strictly isolated.
 */
export function classifyPublicUserId(
  rawId: string
): { role: 'student' | 'teacher'; summary: string } | { role: null; error: string } {
  const clean = rawId.trim();
  if (/^\d{13}$/.test(clean)) {
    const res = parseStudentIdCode(clean);
    if (!res.valid) return { role: null, error: res.error };
    const p = res.parsed;
    return {
      role: 'student',
      summary: `Student • ${p.institutionLabel} (${p.classOrLevelLabel}) • ${p.groupOrDeptLabel}`,
    };
  }
  if (/^\d{7}$/.test(clean)) {
    const res = parseTeacherMentorCode(clean);
    if (!res.valid) return { role: null, error: res.error };
    const p = res.parsed;
    return {
      role: 'teacher',
      summary: `Teacher • ${p.institutionLabel} • ${p.departmentLabel}`,
    };
  }
  return {
    role: null,
    error: 'Enter a valid 13-digit Student ID or 7-digit Teacher Mentor Code.',
  };
}

export function formatCodeSummary(code: string, role: 'student' | 'teacher' | 'admin'): string {
  if (role === 'admin') {
    const res = parseAdminEmployeeId(code);
    if (!res.valid) return code;
    return `Admin Employee • Joined ${res.parsed.hireYear} • #${res.parsed.serialNumber}`;
  }
  if (role === 'teacher') {
    const res = parseTeacherMentorCode(code);
    if (!res.valid) return code;
    const p = res.parsed;
    return `${p.institutionLabel} • ${p.disciplineCategory}: ${p.departmentLabel} • #${p.serialNumber}`;
  }
  const res = parseStudentIdCode(code);
  if (!res.valid) return code;
  const p = res.parsed;
  return `${p.admissionYear} • ${p.institutionLabel} (${p.classOrLevelLabel}) • ${p.disciplineCategory}: ${p.groupOrDeptLabel} • Roll #${p.serialOrRoll}`;
}