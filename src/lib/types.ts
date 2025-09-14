export type UserRole = 'teacher' | 'parent' | 'admin';

export type PostType = 'announcement' | 'discussion' | 'question';

export type AttendanceStatus = 'present' | 'absent' | 'late';

export type ActivityDomain = 'social' | 'cognitive' | 'motor' | 'creativity' | 'learning';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  classIds?: string[]; // For teachers and students
  childrenIds?: string[]; // For parents
}

export interface School {
  id: string;
  name: string;
  address: string;
}

export interface Grade {
  id: string;
  name: string;
  schoolId: string;
}

export interface Class {
  id: string;
  name: string;
  gradeId: string;
  teacherId: string;
}

export interface Child {
  id: string;
  name: string;
  classId: string;
  parentIds: string[];
  avatar?: string;
}

export interface Attachment {
  id: string;
  name: string;
  url: string;
  type: 'pdf' | 'jpg' | 'png' | 'webp';
  size: number;
}

export interface Post {
  id: string;
  title: string;
  content: string;
  type: PostType;
  authorId: string;
  level: 'school' | 'grade' | 'class';
  levelId: string;
  attachments?: Attachment[];
  createdAt: string;
  updatedAt: string;
  isPinned?: boolean;
  locked?: boolean;
  hidden?: boolean;
}

export interface Reply {
  id: string;
  content: string;
  authorId: string;
  postId: string;
  createdAt: string;
  updatedAt: string;
}

export interface Attendance {
  id: string;
  childId: string;
  classId: string;
  date: string;
  status: AttendanceStatus;
  notes?: string;
  markedBy: string;
  markedAt: string;
}

export interface Activity {
  id: string;
  title: string;
  description: string;
  date: string;
  domains: ActivityDomain[];
  classId: string;
  teacherId: string;
  createdAt: string;
}

export interface WeeklySummary {
  id: string;
  childId: string;
  weekStart: string;
  weekEnd: string;
  attendanceRate: number;
  activitiesCount: number;
  highlights: string[];
}