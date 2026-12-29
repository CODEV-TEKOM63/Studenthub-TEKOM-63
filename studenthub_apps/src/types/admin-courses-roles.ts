export type AdminRole = "admin" | "pj_matkul" | "curator";

export interface CourseEntry {
  id: string;
  code: string;
  name: string;
  semester: string;
  is_active: boolean;
  created_at: string;
}

export interface CourseFormInput {
  code: string;
  name: string;
  semester: string;
}

export interface CourseFieldErrors {
  code?: string;
  name?: string;
  semester?: string;
  general?: string;
}

export interface CoursePjAssignment {
  course_id: string;
  user_id: string;
  assigned_by: string;
  created_at: string;
}

export interface RoleUserEntry {
  id: string;
  nim: string;
  full_name: string;
  email: string;
  is_active: boolean;
  roles: AdminRole[];
}
