// Uses Neuro Campus's single Supabase client (src/supabaseClient.js)
// @ts-ignore - JS module
import { supabase } from '../../supabaseClient';
export { supabase };

// Teacher authentication functions
export const teacherAuth = {
  // Login teacher
  async login(teacherId: string, password: string) {
    try {
      const cleanId = (teacherId || '').trim();
      const cleanPw = (password || '').trim();
      if (!cleanId || !cleanPw) {
        throw new Error('Teacher ID and password are required');
      }

      // Query teacher_auth table (consistent schema usage)
      const { data: authData, error: authError } = await supabase
        .from('teacher_auth')
        .select('teacher_id, password, must_reset')
        .eq('teacher_id', cleanId)
        .single();

      if (authError || !authData) {
        throw new Error('Invalid credentials');
      }

      // Validate password
      if (authData.password !== cleanPw) {
        throw new Error('Invalid credentials');
      }

      // Get teacher details (query only existing non-sensitive columns; omit salary)
      const { data: teacherData, error: teacherError } = await supabase
        .from('teachers')
        .select('teacher_id, teacher_name, email, phone_number')
        .eq('teacher_id', cleanId)
        .single();

      if (teacherError) {
        throw new Error('Failed to fetch teacher details');
      }

      const safeTeacher = {
        teacher_id: teacherData.teacher_id,
        teacher_name: teacherData.teacher_name,
        email: teacherData.email,
        phone_number: teacherData.phone_number,
      };

      // Store non-sensitive session state (never store password in browser storage)
      const sessionData = {
        teacher: safeTeacher,
        teacher_id: authData.teacher_id,
        must_reset: Boolean(authData.must_reset),
        teacher_name: teacherData.teacher_name,
        logged_in_at: new Date().toISOString()
      };

      localStorage.setItem('teacher_session', JSON.stringify(sessionData));

      return {
        success: true,
        data: {
          teacher_id: authData.teacher_id,
          must_reset: Boolean(authData.must_reset),
          teacher: safeTeacher
        }
      };
    } catch (err) {
      return {
        success: false,
        error: (err as Error).message
      };
    }
  },

  // Check if teacher is logged in
  isLoggedIn() {
    const session = localStorage.getItem('teacher_session');
    if (!session) return false;

    try {
      const sessionData = JSON.parse(session);
      const loginTime = new Date(sessionData.logged_in_at);
      const now = new Date();
      const hoursDiff =
        (now.getTime() - loginTime.getTime()) / (1000 * 60 * 60);

      const valid = Number.isFinite(hoursDiff) && hoursDiff >= 0 && hoursDiff < 24 && Boolean(sessionData?.teacher?.teacher_id);
      if (!valid) {
        localStorage.removeItem('teacher_session');
      }
      return valid;
    } catch {
      localStorage.removeItem('teacher_session');
      return false;
    }
  },

  // Get current teacher session
  getCurrentTeacher() {
    if (!this.isLoggedIn()) return null;
    const session = localStorage.getItem('teacher_session');
    if (!session) return null;

    try {
      return JSON.parse(session);
    } catch {
      return null;
    }
  },

  // Logout teacher
  logout() {
    localStorage.removeItem('teacher_session');
  },

  // Change password - FIXED: Use consistent schema and existing tables
  async changePassword(
    teacherId: string,
    oldPassword: string,
    newPassword: string
  ) {
    try {
      const trimmedNew = newPassword.trim();
      if (trimmedNew.length < 6) {
        throw new Error('Password must be at least 6 characters long');
      }

      // Verify old password using the same table structure as login
      const { data: authData, error: authError } = await supabase
        .from('teacher_auth')
        .select('teacher_id, password')
        .eq('teacher_id', teacherId)
        .single();

      if (authError || !authData) {
        throw new Error('Failed to verify current password');
      }

      // Check if old password matches
      if (authData.password !== oldPassword) {
        throw new Error('Current password is incorrect');
      }

      if (trimmedNew === oldPassword || trimmedNew === 'svvv@123') {
        throw new Error('Please choose a new personal password different from your current/default password');
      }

      // Update password in teacher_auth table
      const { error: updateError } = await supabase
        .from('teacher_auth')
        .update({
          password: trimmedNew,
          must_reset: false,
          updated_at: new Date().toISOString()
        })
        .eq('teacher_id', teacherId);

      if (updateError) {
        throw new Error('Failed to update password');
      }

      const current = this.getCurrentTeacher();
      if (current) {
        localStorage.setItem('teacher_session', JSON.stringify({ ...current, must_reset: false }));
      }

      return { success: true };
    } catch (err) {
      return {
        success: false,
        error: (err as Error).message
      };
    }
  }
};

// Fetch teacher subjects without "credits", with fallback to teacher_subjects_read / separate subjects lookup
export async function fetchTeacherSubjects(teacherId: string) {
  try {
    const { data, error } = await supabase
      .from('teacher_subjects')
      .select(
        `
        *,
        subjects(subject_name, subject_code, class_name, semester)
      `
      )
      .eq('teacher_id', teacherId);

    if (!error && Array.isArray(data)) {
      const missingMetaIds = data
        .filter((row: any) => row.subject_id && !row.subjects)
        .map((row: any) => row.subject_id);

      if (missingMetaIds.length === 0) return data;

      const { data: subjectRows } = await supabase
        .from('subjects')
        .select('subject_id, subject_name, subject_code, class_name, semester')
        .in('subject_id', Array.from(new Set(missingMetaIds)));

      if (Array.isArray(subjectRows)) {
        const byId = new Map(subjectRows.map((s: any) => [s.subject_id, s]));
        return data.map((row: any) => ({
          ...row,
          subjects: row.subjects || byId.get(row.subject_id),
        }));
      }
      return data;
    }

    // Fallback: query teacher_subjects and subjects independently (also handles missing FK metadata)
    const { data: tsRows, error: tsError } = await supabase
      .from('teacher_subjects')
      .select('*')
      .eq('teacher_id', teacherId);

    if (tsError) {
      console.error('Subjects fetch error:', error || tsError);
      throw tsError;
    }

    if (!tsRows || tsRows.length === 0) return [];

    const subjectIds = Array.from(new Set(tsRows.map((r: any) => r.subject_id).filter(Boolean)));
    const { data: subjectDetails } = subjectIds.length
      ? await supabase
          .from('subjects')
          .select('subject_id, subject_name, subject_code, class_name, semester')
          .in('subject_id', subjectIds)
      : { data: [] as any[] };

    const detailsMap = new Map((subjectDetails || []).map((s: any) => [s.subject_id, s]));
    return tsRows.map((row: any) => ({
      ...row,
      subjects: detailsMap.get(row.subject_id),
    }));
  } catch (err) {
    console.error('Fetch teacher subjects error:', err);
    throw err;
  }
}

export async function testTeacherConnection(): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('teachers')
      .select('teacher_id', { head: true, count: 'exact' })
      .limit(1);
    return !error;
  } catch {
    return false;
  }
}

export async function fetchTeacherProfile(teacherId: string) {
  const { data, error } = await supabase
    .from('teachers')
    .select('teacher_id, teacher_name, email, phone_number')
    .eq('teacher_id', teacherId)
    .single();

  if (error) {
    throw new Error(`Failed to fetch teacher: ${error.message}`);
  }
  return data;
}

export function yearsSinceDate(isoDate: string): number {
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return 0;
  const now = new Date();
  let years = now.getFullYear() - y;
  if (now.getMonth() < m - 1 || (now.getMonth() === m - 1 && now.getDate() < d)) years--;
  return Math.max(0, years);
}

export function computeTeacherStats(
  subjects: Array<{ subject_id?: string; section?: string | null; semester?: number | string | null; subjects?: { semester?: number | string | null } }>,
  joiningDate?: string | null,
  fallbackStart = '2023-12-12'
) {
  const sectionSet = new Set(
    subjects.map((s) => String(s.section ?? '').trim()).filter(Boolean)
  );
  const semesterSet = new Set(
    subjects
      .map((s) => s.semester ?? s.subjects?.semester)
      .filter((sem) => sem !== null && sem !== undefined && String(sem).trim() !== '')
      .map((sem) => String(sem).trim())
  );

  return {
    subjectsCount: subjects.length,
    sectionsCount: sectionSet.size,
    semestersCount: semesterSet.size,
    experienceYears: yearsSinceDate(joiningDate?.slice(0, 10) || fallbackStart),
  };
}

export async function fetchTeacherDashboardData(teacherId: string) {
  const [teacher, subjectsResult] = await Promise.all([
    fetchTeacherProfile(teacherId),
    fetchTeacherSubjects(teacherId).catch((err) => {
      console.error('Teacher subjects fetch error:', err);
      return [];
    }),
  ]);

  const subjects = Array.isArray(subjectsResult) ? subjectsResult : [];
  const stats = computeTeacherStats(subjects, (teacher as { joining_date?: string })?.joining_date);
  return { teacher, subjects, stats };
}
