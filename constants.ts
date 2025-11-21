
import { RoleConfig, UserRole, User, Department, Course, FeedbackForm } from './types';

export const INITIAL_ROLE_CONFIG: RoleConfig = {
  roles: {
    [UserRole.Admin]: ["manage_users", "manage_departments", "manage_courses", "manage_forms", "view_all_reports", "edit_role_config", "view_audit_log"],
    [UserRole.Principal]: ["view_institution_reports", "export_data", "manage_forms"],
    [UserRole.HOD]: ["view_department_reports", "export_data", "manage_forms"],
    [UserRole.Faculty]: ["view_course_reports", "manage_forms"],
    [UserRole.Student]: ["submit_feedback", "view_own_history"]
  }
};

export const SEED_DEPARTMENTS: Department[] = [
  { id: 'dept-cse', name: 'Computer Science & Engineering' },
  { id: 'dept-ece', name: 'Electronics & Communication' }
];

export const SEED_COURSES: Course[] = [
  { id: 'cs101', code: 'CS101', name: 'Data Structures', departmentId: 'dept-cse' },
  { id: 'cs102', code: 'CS102', name: 'Database Systems', departmentId: 'dept-cse' }
];

export const SEED_USERS: User[] = [
  { uid: 'admin-1', email: 'admin@uni.local', name: 'Super Admin', role: UserRole.Admin },
  { uid: 'principal-1', email: 'principal@uni.local', name: 'Dr. Principal', role: UserRole.Principal },
  { uid: 'hod-cse', email: 'hod@uni.local', name: 'Dr. Alan Turing', role: UserRole.HOD, departmentId: 'dept-cse' },
  { uid: 'fac-1', email: 'fac1@uni.local', name: 'Prof. Knuth', role: UserRole.Faculty, departmentId: 'dept-cse' },
  { uid: 'student-1', email: 'student1@uni.local', name: 'Alice Student', role: UserRole.Student, departmentId: 'dept-cse' },
];

export const SEED_FORMS: FeedbackForm[] = [
  {
    id: 'form-cs101-midterm',
    groupId: 'form-cs101-midterm',
    version: 1,
    title: 'CS101 Mid-Term Feedback',
    description: 'Please evaluate the course content and delivery for Data Structures.',
    formType: 'course',
    status: 'open',
    anonymousEnabled: true,
    openDate: new Date().toISOString(),
    closeDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // +30 days
    assignedDepartmentId: 'dept-cse',
    assignedCourseId: 'cs101',
    questions: [
      { id: 'q1', type: 'rating', text: 'How would you rate the instructor\'s clarity?' },
      { id: 'q2', type: 'rating', text: 'How relevant were the assignments?' },
      { id: 'q3', type: 'text', text: 'What improvements would you suggest?' },
      { id: 'q4', type: 'mcq', text: 'Pace of the course', options: ['Too Slow', 'Just Right', 'Too Fast'] }
    ]
  }
];
