
export enum UserRole {
  Admin = 'Admin',
  Principal = 'Principal',
  HOD = 'HOD',
  Faculty = 'Faculty',
  Student = 'Student'
}

export interface User {
  uid: string;
  email: string;
  name: string;
  role: UserRole;
  departmentId?: string;
}

export interface Department {
  id: string;
  name: string;
  hodId?: string;
}

export interface Course {
  id: string;
  code: string;
  name: string;
  departmentId: string;
}

export type QuestionType = 'rating' | 'mcq' | 'text';

export interface Question {
  id: string;
  type: QuestionType;
  text: string;
  options?: string[]; // For MCQ
}

export interface FeedbackForm {
  id: string;
  groupId: string; // UUID shared across all versions of this form
  version: number;
  title: string;
  description: string;
  formType: 'course' | 'faculty' | 'infrastructure' | 'general';
  questions: Question[];
  anonymousEnabled: boolean;
  openDate: string; // ISO Date
  closeDate: string; // ISO Date
  status: 'draft' | 'open' | 'closed' | 'archived';
  assignedDepartmentId?: string;
  assignedCourseId?: string;
}

export interface FeedbackResponse {
  id: string;
  formId: string;
  answers: Record<string, string | number>; // questionId -> answer
  isAnonymous: boolean;
  submittedByEmail?: string;
  submissionId?: string; // UUID for anonymous tracking
  createdAt: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'success';
  isRead: boolean;
  createdAt: string;
}

export interface RolePermissions {
  [key: string]: string[];
}

export interface RoleConfig {
  roles: RolePermissions;
}
