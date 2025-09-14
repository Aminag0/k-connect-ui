import type { 
  School, 
  Grade, 
  Class, 
  User, 
  Child, 
  Post, 
  Reply, 
  Attendance, 
  Activity,
  WeeklySummary 
} from '@/lib/types';

export const mockSchool: School = {
  id: 'school-1',
  name: 'Sunrise Elementary School',
  address: '123 Education Lane, Learning City, LC 12345',
};

export const mockGrade: Grade = {
  id: 'grade-1',
  name: 'Grade 2',
  schoolId: 'school-1',
};

export const mockClass: Class = {
  id: 'class-1',
  name: 'Grade 2A',
  gradeId: 'grade-1',
  teacherId: '1',
};

export const mockUsers: User[] = [
  {
    id: '1',
    name: 'Sarah Johnson',
    email: 'teacher@school.com',
    role: 'teacher',
    classIds: ['class-1'],
  },
  {
    id: '2',
    name: 'Michael Brown',
    email: 'parent@school.com',
    role: 'parent',
    childrenIds: ['child-1'],
  },
  {
    id: '3',
    name: 'Dr. Emily Davis',
    email: 'admin@school.com',
    role: 'admin',
  },
];

export const mockChild: Child = {
  id: 'child-1',
  name: 'Emma Brown',
  classId: 'class-1',
  parentIds: ['2'],
};

export const mockPosts: Post[] = [
  {
    id: 'post-1',
    title: 'Welcome Back to School!',
    content: 'Dear parents and students, welcome back to another exciting year at Sunrise Elementary! We have lots of fun activities planned.',
    type: 'announcement',
    authorId: '1',
    level: 'school',
    levelId: 'school-1',
    attachments: [
      {
        id: 'att-1',
        name: 'school-calendar.pdf',
        url: '/files/school-calendar.pdf',
        type: 'pdf',
        size: 245760,
      }
    ],
    createdAt: '2024-01-15T09:00:00Z',
    updatedAt: '2024-01-15T09:00:00Z',
    isPinned: true,
  },
  {
    id: 'post-2',
    title: 'Math Homework Help',
    content: 'Can anyone help explain the new multiplication method? My child is struggling with it.',
    type: 'question',
    authorId: '2',
    level: 'class',
    levelId: 'class-1',
    createdAt: '2024-01-14T15:30:00Z',
    updatedAt: '2024-01-14T15:30:00Z',
  },
  {
    id: 'post-3',
    title: 'Field Trip Permission Slips',
    content: 'Please remember to return the signed permission slips for our upcoming museum visit by Friday.',
    type: 'announcement',
    authorId: '1',
    level: 'class',
    levelId: 'class-1',
    createdAt: '2024-01-13T11:00:00Z',
    updatedAt: '2024-01-13T11:00:00Z',
  },
  {
    id: 'post-4',
    title: 'Parent-Teacher Conference Scheduling',
    content: 'When will the spring parent-teacher conferences be scheduled? I\'d like to plan ahead.',
    type: 'discussion',
    authorId: '2',
    level: 'grade',
    levelId: 'grade-1',
    createdAt: '2024-01-12T14:20:00Z',
    updatedAt: '2024-01-12T14:20:00Z',
  },
];

export const mockReplies: Reply[] = [
  {
    id: 'reply-1',
    content: 'I can help with that! The new method focuses on breaking down numbers into friendly parts. Would you like me to send some practice sheets?',
    authorId: '1',
    postId: 'post-2',
    createdAt: '2024-01-14T16:00:00Z',
    updatedAt: '2024-01-14T16:00:00Z',
  },
  {
    id: 'reply-2',
    content: 'That would be wonderful, thank you so much!',
    authorId: '2',
    postId: 'post-2',
    createdAt: '2024-01-14T16:15:00Z',
    updatedAt: '2024-01-14T16:15:00Z',
  },
];

export const mockAttendance: Attendance[] = [
  {
    id: 'att-1',
    childId: 'child-1',
    classId: 'class-1',
    date: '2024-01-15',
    status: 'present',
    markedBy: '1',
    markedAt: '2024-01-15T08:30:00Z',
  },
  {
    id: 'att-2',
    childId: 'child-1',
    classId: 'class-1',
    date: '2024-01-14',
    status: 'present',
    markedBy: '1',
    markedAt: '2024-01-14T08:30:00Z',
  },
  {
    id: 'att-3',
    childId: 'child-1',
    classId: 'class-1',
    date: '2024-01-13',
    status: 'late',
    notes: 'Arrived 10 minutes late due to traffic',
    markedBy: '1',
    markedAt: '2024-01-13T08:40:00Z',
  },
];

export const mockActivities: Activity[] = [
  {
    id: 'activity-1',
    title: 'Nature Scavenger Hunt',
    description: 'Students explored the school garden and collected different types of leaves, discussing their shapes and colors.',
    date: '2024-01-15',
    domains: ['cognitive', 'learning'],
    classId: 'class-1',
    teacherId: '1',
    createdAt: '2024-01-15T16:00:00Z',
  },
  {
    id: 'activity-2',
    title: 'Art: Painting with Primary Colors',
    description: 'Creative session where children mixed primary colors to create secondary colors while painting landscapes.',
    date: '2024-01-14',
    domains: ['creativity', 'motor'],
    classId: 'class-1',
    teacherId: '1',
    createdAt: '2024-01-14T16:00:00Z',
  },
  {
    id: 'activity-3',
    title: 'Group Reading Circle',
    description: 'Students took turns reading aloud and discussing the story characters and plot.',
    date: '2024-01-13',
    domains: ['social', 'learning'],
    classId: 'class-1',
    teacherId: '1',
    createdAt: '2024-01-13T16:00:00Z',
  },
];

export const mockWeeklySummary: WeeklySummary = {
  id: 'summary-1',
  childId: 'child-1',
  weekStart: '2024-01-08',
  weekEnd: '2024-01-12',
  attendanceRate: 100,
  activitiesCount: 8,
  highlights: [
    'Excellent participation in math activities',
    'Showed great creativity in art projects',
    'Helped classmates during reading time',
  ],
};