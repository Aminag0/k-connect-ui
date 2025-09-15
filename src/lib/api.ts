import { config } from './config';
import { toast } from '@/hooks/use-toast';

class ApiClient {
  private baseURL: string;
  private isRefreshing = false;
  private refreshPromise: Promise<void> | null = null;

  constructor() {
    this.baseURL = config.apiUrl;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseURL}${endpoint}`;
    const token = localStorage.getItem('auth-token');
    
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    };
    
    if (token && !endpoint.includes('/auth/')) {
      headers.Authorization = `Bearer ${token}`;
    }
    
    const response = await fetch(url, {
      headers,
      ...options,
    });

    // Handle 401/403 with token refresh
    if ((response.status === 401 || response.status === 403) && token && !endpoint.includes('/auth/')) {
      try {
        await this.refreshToken();
        // Retry original request with new token
        const newToken = localStorage.getItem('auth-token');
        const retryHeaders: Record<string, string> = { ...headers };
        if (newToken) {
          retryHeaders.Authorization = `Bearer ${newToken}`;
        }
        
        const retryResponse = await fetch(url, {
          ...options,
          headers: retryHeaders,
        });
        
        if (!retryResponse.ok) {
          throw new Error('Retry failed');
        }
        
        return retryResponse.json();
      } catch (refreshError) {
        // Auto-logout on refresh failure
        this.logout();
        toast({
          title: "Session expired",
          description: "Please log in again",
          variant: "destructive",
        });
        throw new Error('Session expired');
      }
    }

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Request failed' }));
      throw new Error(error.error || `HTTP ${response.status}`);
    }

    return response.json();
  }

  private async refreshToken(): Promise<void> {
    if (this.isRefreshing) {
      return this.refreshPromise!;
    }
    
    this.isRefreshing = true;
    this.refreshPromise = this.performRefresh();
    
    try {
      await this.refreshPromise;
    } finally {
      this.isRefreshing = false;
      this.refreshPromise = null;
    }
  }

  private async performRefresh(): Promise<void> {
    const refreshToken = localStorage.getItem('refresh-token');
    if (!refreshToken) {
      throw new Error('No refresh token');
    }
    
    const response = await fetch(`${this.baseURL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    });
    
    if (!response.ok) {
      throw new Error('Refresh failed');
    }
    
    const { token } = await response.json();
    localStorage.setItem('auth-token', token);
  }

  private logout(): void {
    localStorage.removeItem('auth-token');
    localStorage.removeItem('refresh-token');
    window.location.href = '/login';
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