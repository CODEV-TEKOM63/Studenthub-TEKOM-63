"use client";

import {
  createContext,
  useContext,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";
import {
  MOCK_COURSE_PJS,
  MOCK_COURSES,
  MOCK_ROLE_USERS,
} from "@/lib/fixtures/courses-roles";
import type {
  CourseEntry,
  CoursePjAssignment,
  RoleUserEntry,
} from "@/types/admin-courses-roles";

interface AdminCoursesRolesContextValue {
  courses: CourseEntry[];
  setCourses: Dispatch<SetStateAction<CourseEntry[]>>;
  users: RoleUserEntry[];
  setUsers: Dispatch<SetStateAction<RoleUserEntry[]>>;
  assignments: CoursePjAssignment[];
  setAssignments: Dispatch<SetStateAction<CoursePjAssignment[]>>;
}

const AdminCoursesRolesContext =
  createContext<AdminCoursesRolesContextValue | null>(null);

export function AdminCoursesRolesSession({
  children,
  initialCourses = MOCK_COURSES,
  initialUsers = MOCK_ROLE_USERS,
  initialAssignments = MOCK_COURSE_PJS,
}: {
  children: ReactNode;
  initialCourses?: CourseEntry[];
  initialUsers?: RoleUserEntry[];
  initialAssignments?: CoursePjAssignment[];
}) {
  const [courses, setCourses] = useState<CourseEntry[]>(initialCourses);
  const [users, setUsers] = useState<RoleUserEntry[]>(initialUsers);
  const [assignments, setAssignments] =
    useState<CoursePjAssignment[]>(initialAssignments);

  return (
    <AdminCoursesRolesContext.Provider
      value={{
        courses,
        setCourses,
        users,
        setUsers,
        assignments,
        setAssignments,
      }}
    >
      {children}
    </AdminCoursesRolesContext.Provider>
  );
}

/**
 * Returns the shared admin session when rendered inside AdminLayout,
 * or null when a component is mounted standalone (e.g. isolated unit tests).
 */
export function useAdminCoursesRolesSession() {
  return useContext(AdminCoursesRolesContext);
}
