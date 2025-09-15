import { http, HttpResponse, delay } from 'msw';
import { config } from '@/lib/config';
import type { 
  User, 
  Post, 
  Reply, 
  Attendance, 
  Activity, 
  WeeklySummary,
  Child 
} from '@/lib/types';

// In-memory stores
let users: User[] = [
  {
    id: '1',
    name: 'Ayesha Khan',
    email: 'ayesha.khan@iqbal.edu.pk',
    role: 'teacher',
    classIds: ['class-1'],
  },
  {
    id: '2',
    name: 'Ali Haider',
    email: 'ali.haider@example.pk',
    role: 'parent',
    childrenIds: ['child-1'],
  },
  {
    id: '3',
    name: 'Usman Raza',
    email: 'usman.raza@iqbal.edu.pk',
    role: 'admin',
  },
];

let posts: Post[] = [
  {
    id: 'post-1',
    title: 'Welcome Back to School!',
    content: 'Dear parents and students, welcome back to another exciting year at Iqbal Public School, Islamabad! We have lots of fun activities planned.',
    type: 'announcement',
    authorId: '1',
    level: 'school',
    levelId: 'school-1',
    attachments: [
      {
        id: 'att-1',
        name: 'Circular-Parents-Meeting-Sep-2025.pdf',
        url: '/files/Circular-Parents-Meeting-Sep-2025.pdf',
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

let replies: Reply[] = [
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

let attendance: Attendance[] = [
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

let activities: Activity[] = [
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

const children: Child[] = [
  {
    id: 'child-1',
    name: 'Sara Ali',
    classId: 'class-1',
    parentIds: ['2'],
  },
];

const weeklySummary: WeeklySummary = {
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

// Utility to simulate delays and errors
const SIMULATE_DELAYS = true;
const SIMULATE_ERRORS = false;

async function simulateLatency() {
  if (SIMULATE_DELAYS) {
    await delay(Math.random() * 1000 + 500); // 500-1500ms delay
  }
}

function simulateError() {
  if (SIMULATE_ERRORS && Math.random() < 0.1) {
    return HttpResponse.json({ error: 'Server Error' }, { status: 500 });
  }
  return null;
}

const PAGE_SIZE = 10;

export const handlers = [
  // Auth
  http.post(`${config.apiUrl}/auth/refresh`, async ({ request }) => {
    const { refreshToken } = await request.json() as { refreshToken: string };
    
    if (SIMULATE_ERRORS) {
      return HttpResponse.json({ error: 'Refresh failed' }, { status: 401 });
    }
    
    return HttpResponse.json({
      token: 'new-jwt-token',
    });
  }),

  http.post(`${config.apiUrl}/auth/login`, async ({ request }) => {
    await simulateLatency();
    const errorResponse = simulateError();
    if (errorResponse) return errorResponse;

    const { email, password } = await request.json() as { email: string; password: string };
    
    if (password !== 'password') {
      return HttpResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    const user = users.find(u => u.email === email);
    if (!user) {
      return HttpResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    return HttpResponse.json({
      token: 'demo-token',
      user,
    });
  }),

  // Boards/Posts
  http.get(`${config.apiUrl}/boards`, async ({ request }) => {
    await simulateLatency();
    const errorResponse = simulateError();
    if (errorResponse) return errorResponse;

    const url = new URL(request.url);
    const level = url.searchParams.get('level');
    const type = url.searchParams.get('type');
    const q = url.searchParams.get('q');
    const page = parseInt(url.searchParams.get('page') || '1');

    let filteredPosts = posts;

    if (level) {
      filteredPosts = filteredPosts.filter(p => p.level === level);
    }

    if (type) {
      filteredPosts = filteredPosts.filter(p => p.type === type);
    }

    if (q) {
      filteredPosts = filteredPosts.filter(p => 
        p.title.toLowerCase().includes(q.toLowerCase()) ||
        p.content.toLowerCase().includes(q.toLowerCase())
      );
    }

    // Sort by pinned first, then by date
    filteredPosts.sort((a, b) => {
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    const totalItems = filteredPosts.length;
    const totalPages = Math.ceil(totalItems / PAGE_SIZE);
    const startIndex = (page - 1) * PAGE_SIZE;
    const endIndex = startIndex + PAGE_SIZE;
    const paginatedPosts = filteredPosts.slice(startIndex, endIndex);

    // Add author information
    const postsWithAuthors = paginatedPosts.map(post => ({
      ...post,
      author: users.find(u => u.id === post.authorId),
    }));

    return HttpResponse.json({
      posts: postsWithAuthors,
      pagination: {
        page,
        pageSize: PAGE_SIZE,
        totalItems,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      },
    });
  }),

  // Thread detail
  http.get(`${config.apiUrl}/threads/:id`, async ({ params }) => {
    await simulateLatency();
    const errorResponse = simulateError();
    if (errorResponse) return errorResponse;

    const { id } = params;
    const post = posts.find(p => p.id === id);
    
    if (!post) {
      return HttpResponse.json({ error: 'Thread not found' }, { status: 404 });
    }

    const postReplies = replies.filter(r => r.postId === id);
    const repliesWithAuthors = postReplies.map(reply => ({
      ...reply,
      author: users.find(u => u.id === reply.authorId),
    }));

    return HttpResponse.json({
      post: {
        ...post,
        author: users.find(u => u.id === post.authorId),
      },
      replies: repliesWithAuthors,
    });
  }),

  // Create thread
  http.post(`${config.apiUrl}/threads`, async ({ request }) => {
    await simulateLatency();
    const errorResponse = simulateError();
    if (errorResponse) return errorResponse;

    const formData = await request.formData();
    const title = formData.get('title') as string;
    const content = formData.get('content') as string;
    const type = formData.get('type') as string;
    const level = formData.get('level') as string;
    const levelId = formData.get('levelId') as string;
    const authorId = formData.get('authorId') as string;

    // Handle attachments for announcements
    const attachments: any[] = [];
    if (type === 'announcement') {
      const files = formData.getAll('attachments') as File[];
      files.forEach((file, index) => {
        if (file.size > 0) {
          attachments.push({
            id: `att-${Date.now()}-${index}`,
            name: file.name,
            url: `/files/Homework-Week-3.png`,
            type: file.type.split('/')[1],
            size: file.size,
          });
        }
      });
    }

    const newPost: Post = {
      id: `post-${Date.now()}`,
      title,
      content,
      type: type as 'announcement' | 'discussion' | 'question',
      authorId,
      level: level as 'school' | 'grade' | 'class',
      levelId,
      attachments: attachments.length > 0 ? attachments : undefined,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    posts.unshift(newPost);

    return HttpResponse.json({
      post: {
        ...newPost,
        author: users.find(u => u.id === authorId),
      },
    });
  }),

  // Attendance
  http.get(`${config.apiUrl}/attendance`, async ({ request }) => {
    await simulateLatency();
    const errorResponse = simulateError();
    if (errorResponse) return errorResponse;

    const url = new URL(request.url);
    const classId = url.searchParams.get('classId');
    const date = url.searchParams.get('date');

    let filteredAttendance = attendance;

    if (classId) {
      filteredAttendance = filteredAttendance.filter(a => a.classId === classId);
    }

    if (date) {
      filteredAttendance = filteredAttendance.filter(a => a.date === date);
    }

    // Add child information
    const attendanceWithChildren = filteredAttendance.map(att => ({
      ...att,
      child: children.find(c => c.id === att.childId),
    }));

    return HttpResponse.json({
      attendance: attendanceWithChildren,
      children: children.filter(c => c.classId === classId),
    });
  }),

  http.post(`${config.apiUrl}/attendance`, async ({ request }) => {
    await simulateLatency();
    const errorResponse = simulateError();
    if (errorResponse) return errorResponse;

    const { childId, classId, date, status, notes, markedBy } = await request.json() as {
      childId: string;
      classId: string;
      date: string;
      status: string;
      notes?: string;
      markedBy: string;
    };

    // Find existing attendance record
    const existingIndex = attendance.findIndex(
      a => a.childId === childId && a.classId === classId && a.date === date
    );

    if (existingIndex >= 0) {
      // Update existing record
      attendance[existingIndex] = {
        ...attendance[existingIndex],
        status: status as 'present' | 'absent' | 'late',
        notes,
        markedAt: new Date().toISOString(),
      };
    } else {
      // Create new record
      attendance.push({
        id: `att-${Date.now()}`,
        childId,
        classId,
        date,
        status: status as 'present' | 'absent' | 'late',
        notes,
        markedBy,
        markedAt: new Date().toISOString(),
      });
    }

    return HttpResponse.json({ success: true });
  }),

  // Activities
  http.get(`${config.apiUrl}/activities`, async ({ request }) => {
    await simulateLatency();
    const errorResponse = simulateError();
    if (errorResponse) return errorResponse;

    const url = new URL(request.url);
    const classId = url.searchParams.get('classId');

    let filteredActivities = activities;

    if (classId) {
      filteredActivities = filteredActivities.filter(a => a.classId === classId);
    }

    // Sort by date descending
    filteredActivities.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    return HttpResponse.json({
      activities: filteredActivities,
    });
  }),

  http.post(`${config.apiUrl}/activities`, async ({ request }) => {
    await simulateLatency();
    const errorResponse = simulateError();
    if (errorResponse) return errorResponse;

    const { title, description, date, domains, classId, teacherId } = await request.json() as {
      title: string;
      description: string;
      date: string;
      domains: string[];
      classId: string;
      teacherId: string;
    };

    const newActivity: Activity = {
      id: `activity-${Date.now()}`,
      title,
      description,
      date,
      domains: domains as ('social' | 'cognitive' | 'motor' | 'creativity' | 'learning')[],
      classId,
      teacherId,
      createdAt: new Date().toISOString(),
    };

    activities.unshift(newActivity);

    return HttpResponse.json({
      activity: newActivity,
    });
  }),

  // Timeline
  http.get(`${config.apiUrl}/timeline`, async ({ request }) => {
    await simulateLatency();
    const errorResponse = simulateError();
    if (errorResponse) return errorResponse;

    const url = new URL(request.url);
    const childId = url.searchParams.get('childId');

    if (!childId) {
      return HttpResponse.json({ error: 'childId is required' }, { status: 400 });
    }

    const child = children.find(c => c.id === childId);
    if (!child) {
      return HttpResponse.json({ error: 'Child not found' }, { status: 404 });
    }

    // Get attendance for the child
    const childAttendance = attendance
      .filter(a => a.childId === childId)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 10);

    // Get activities for the child's class
    const classActivities = activities
      .filter(a => a.classId === child.classId)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 10);

    return HttpResponse.json({
      attendance: childAttendance,
      activities: classActivities,
      weeklySummary,
      child,
    });
  }),

  // Create reply
  http.post(`${config.apiUrl}/threads/:id/replies`, async ({ params, request }) => {
    await simulateLatency();
    const errorResponse = simulateError();
    if (errorResponse) return errorResponse;

    const { id } = params;
    const { content } = await request.json() as { content: string };

    const newReply = {
      id: `reply-${Date.now()}`,
      content,
      authorId: '1', // Mock current user
      postId: id as string,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    replies.push(newReply);

    return HttpResponse.json({
      reply: {
        ...newReply,
        author: users.find(u => u.id === newReply.authorId),
      },
    });
  }),

  // Update thread (moderation)
  http.patch(`${config.apiUrl}/threads/:id`, async ({ params, request }) => {
    await simulateLatency();
    const errorResponse = simulateError();
    if (errorResponse) return errorResponse;

    const { id } = params;
    const updates = await request.json() as {
      pinned?: boolean;
      locked?: boolean;
      hidden?: boolean;
    };

    const postIndex = posts.findIndex(p => p.id === id);
    if (postIndex === -1) {
      return HttpResponse.json({ error: 'Thread not found' }, { status: 404 });
    }

    posts[postIndex] = {
      ...posts[postIndex],
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    return HttpResponse.json({
      post: {
        ...posts[postIndex],
        author: users.find(u => u.id === posts[postIndex].authorId),
      },
    });
  }),
];