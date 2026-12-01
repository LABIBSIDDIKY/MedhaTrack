import { LeaderboardEntry, Profile } from '../types/medhatrack';
import { YearHierarchyGroup } from './grouping';

export function matchesNameQuery(fullName: string, rawQuery: string): boolean {
  const normalizedQuery = rawQuery.trim().toLowerCase();
  if (!normalizedQuery) return true;

  const cleanName = fullName.toLowerCase().replace(/[.,]/g, '');
  const tokens = normalizedQuery.replace(/[.,]/g, '').split(/\s+/).filter(Boolean);

  return tokens.every((token) => cleanName.includes(token));
}

export function searchProfilesByName(
  profiles: Profile[],
  query: string,
  roleFilter?: 'student' | 'teacher' | 'all'
): Profile[] {
  return profiles.filter((profile) => {
    if (roleFilter && roleFilter !== 'all' && profile.role !== roleFilter) {
      return false;
    }
    if (profile.role === 'admin') return false;
    return matchesNameQuery(profile.fullName, query);
  });
}

export function searchLeaderboardByName<T extends LeaderboardEntry>(
  entries: T[],
  query: string
): T[] {
  if (!query.trim()) return entries;
  return entries.filter((entry) => matchesNameQuery(entry.displayName, query));
}

export function filterHierarchyTreeByStudentName(
  tree: YearHierarchyGroup[],
  query: string
): YearHierarchyGroup[] {
  if (!query.trim()) return tree;

  return tree
    .map((yearGroup) => {
      const semesters = yearGroup.semesters
        .map((semGroup) => {
          const subjects = semGroup.subjects
            .map((subj) => {
              const matchedStudents = subj.students.filter((item) =>
                matchesNameQuery(item.student.fullName, query)
              );
              return {
                ...subj,
                students: matchedStudents,
                crossCohortCount: matchedStudents.filter((s) => s.isCrossCohort).length,
              };
            })
            .filter((subj) => subj.students.length > 0);

          return {
            ...semGroup,
            subjects,
            totalEnrollments: subjects.reduce((sum, s) => sum + s.students.length, 0),
          };
        })
        .filter((sem) => sem.subjects.length > 0);

      return {
        ...yearGroup,
        semesters,
        totalEnrollments: semesters.reduce((sum, s) => sum + s.totalEnrollments, 0),
      };
    })
    .filter((year) => year.semesters.length > 0);
}