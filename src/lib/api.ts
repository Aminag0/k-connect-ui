import { config } from './config';

class ApiClient {
  private baseURL: string;

  constructor() {
    this.baseURL = config.apiUrl;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseURL}${endpoint}`;
    
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Request failed' }));
      throw new Error(error.error || `HTTP ${response.status}`);
    }

    return response.json();
  }

  // Auth
  async login(email: string, password: string) {
    return this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  // Boards
  async getBoards(params: {
    level?: string;
    type?: string;
    q?: string;
    page?: number;
  } = {}) {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) {
        searchParams.append(key, value.toString());
      }
    });

    const query = searchParams.toString();
    return this.request(`/boards${query ? `?${query}` : ''}`);
  }

  async getThread(id: string) {
    return this.request(`/threads/${id}`);
  }

  async createThread(formData: FormData) {
    return fetch(`${this.baseURL}/threads`, {
      method: 'POST',
      body: formData,
    }).then(async (response) => {
      if (!response.ok) {
        const error = await response.json().catch(() => ({ error: 'Request failed' }));
        throw new Error(error.error || `HTTP ${response.status}`);
      }
      return response.json();
    });
  }

  // Attendance
  async getAttendance(params: {
    classId?: string;
    date?: string;
  } = {}) {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) {
        searchParams.append(key, value);
      }
    });

    const query = searchParams.toString();
    return this.request(`/attendance${query ? `?${query}` : ''}`);
  }

  async markAttendance(data: {
    childId: string;
    classId: string;
    date: string;
    status: string;
    notes?: string;
    markedBy: string;
  }) {
    return this.request('/attendance', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // Activities
  async getActivities(params: {
    classId?: string;
  } = {}) {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) {
        searchParams.append(key, value);
      }
    });

    const query = searchParams.toString();
    return this.request(`/activities${query ? `?${query}` : ''}`);
  }

  async createActivity(data: {
    title: string;
    description: string;
    date: string;
    domains: string[];
    classId: string;
    teacherId: string;
  }) {
    return this.request('/activities', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // Timeline
  async getTimeline(childId: string) {
    return this.request(`/timeline?childId=${childId}`);
  }

  // Replies
  async createReply(threadId: string, content: string) {
    return this.request(`/threads/${threadId}/replies`, {
      method: 'POST',
      body: JSON.stringify({ content }),
    });
  }

  // Moderation
  async updateThread(threadId: string, updates: {
    pinned?: boolean;
    locked?: boolean;
    hidden?: boolean;
  }) {
    return this.request(`/threads/${threadId}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
  }
}

export const api = new ApiClient();