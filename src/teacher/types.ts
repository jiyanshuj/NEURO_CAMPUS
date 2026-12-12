// Shared types for the teacher panel
export interface Teacher {
  teacher_id: string;
  teacher_name: string;
  email?: string;
  phone_number?: string;
  department?: string;
  qualification?: string;
  experience_years?: number;
  specialization?: string;
}

export interface Subject {
  subject_id?: string;
  subject_code: string;
  subject_name: string;
  class_name: string;
  semester: number;
  credits?: number;
  theory_hours?: number;
  practical_hours?: number;
}

export interface TeacherSubject {
  id?: number;
  teacher_id: string;
  subject_id: string;
  section: string;
  semester: number;
  subjects?: Subject;
}

export interface Notice {
  id: number;
  title: string;
  content: string;
  date: string;
  priority: 'high' | 'medium' | 'low';
  category: string;
  icon: string;
  author: string;
  readTime: string;
}

export interface Holiday {
  date: string;
  name: string;
  type: 'national' | 'festival' | 'weekend' | string;
  description: string;
}
