import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Header } from '@/components/layout/Header';
import { Navigation } from '@/components/layout/Navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { 
  Users, 
  MessageSquare, 
  School,
  TrendingUp,
  Calendar,
  FileText,
  Plus
} from 'lucide-react';
import { mockSchool, mockPosts, mockUsers } from '@/data/mockData';

const AdminHome = () => {
  const [isLoading] = useState(false);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <Navigation />
        <div className="flex items-center justify-center py-20">
          <LoadingSpinner size="lg" />
        </div>
      </div>
    );
  }

  const school = mockSchool;
  const recentPosts = mockPosts.slice(0, 3);
  const totalUsers = mockUsers.length;
  const announcements = mockPosts.filter(p => p.type === 'announcement').length;

  const quickActions = [
    {
      title: 'School Announcement',
      description: 'Create school-wide announcement',
      href: '/a/boards/new',
      icon: MessageSquare,
      color: 'bg-primary',
    },
    {
      title: 'Manage Users',
      description: 'Add or modify user accounts',
      href: '/a/users',
      icon: Users,
      color: 'bg-secondary',
    },
    {
      title: 'School Settings',
      description: 'Configure school preferences',
      href: '/a/settings',
      icon: School,
      color: 'bg-accent',
    },
  ];

  const stats = [
    {
      title: 'Total Users',
      value: totalUsers,
      icon: Users,
      color: 'text-primary',
    },
    {
      title: 'Active Posts',
      value: mockPosts.length,
      icon: FileText,
      color: 'text-secondary',
    },
    {
      title: 'Announcements',
      value: announcements,
      icon: MessageSquare,
      color: 'text-accent',
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <Navigation />
      
      <main className="container mx-auto px-4 py-6 space-y-6">
        {/* Welcome Header */}
        <div className="bg-gradient-primary rounded-lg p-6 text-primary-foreground">
          <h1 className="text-2xl font-bold mb-2">School Administration</h1>
          <p className="opacity-90">Managing {school.name} • Overseeing the learning community</p>
        </div>

        {/* Stats Overview */}
        <div className="grid gap-4 md:grid-cols-3">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <Card key={stat.title}>
                <CardContent className="p-6">
                  <div className="flex items-center space-x-4">
                    <div className="p-3 bg-muted rounded-lg">
                      <Icon className={`h-6 w-6 ${stat.color}`} />
                    </div>
                    <div>
                      <div className="text-2xl font-bold">{stat.value}</div>
                      <div className="text-sm text-muted-foreground">{stat.title}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-3">
              {quickActions.map((action) => {
                const Icon = action.icon;
                return (
                  <Button 
                    key={action.title}
                    asChild 
                    variant="outline" 
                    className="h-auto p-6 justify-start"
                  >
                    <Link to={action.href} className="flex items-start space-x-4">
                      <div className={`p-3 rounded-lg ${action.color}`}>
                        <Icon className="h-6 w-6 text-white" />
                      </div>
                      <div className="text-left">
                        <h3 className="font-medium">{action.title}</h3>
                        <p className="text-sm text-muted-foreground mt-1">
                          {action.description}
                        </p>
                      </div>
                    </Link>
                  </Button>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <TrendingUp className="h-5 w-5" />
                <span>Platform Activity</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-4 bg-muted rounded-lg">
                  <div className="text-2xl font-bold text-primary">{mockPosts.length}</div>
                  <div className="text-sm text-muted-foreground">Total Posts</div>
                </div>
                <div className="text-center p-4 bg-muted rounded-lg">
                  <div className="text-2xl font-bold text-secondary">{totalUsers}</div>
                  <div className="text-sm text-muted-foreground">Active Users</div>
                </div>
              </div>
              
              <Button asChild className="w-full">
                <Link to="/boards/school">
                  <MessageSquare className="h-4 w-4 mr-2" />
                  View All Discussions
                </Link>
              </Button>
            </CardContent>
          </Card>

          {/* Recent Posts */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center space-x-2">
                <FileText className="h-5 w-5" />
                <span>Recent Posts</span>
              </CardTitle>
              <Button variant="outline" size="sm" asChild>
                <Link to="/boards/school">View All</Link>
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {recentPosts.map((post) => (
                  <div key={post.id} className="border rounded-lg p-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h4 className="font-medium text-sm">{post.title}</h4>
                        <p className="text-xs text-muted-foreground mt-1">
                          {post.content.substring(0, 80)}...
                        </p>
                        <div className="flex items-center space-x-2 mt-2">
                          <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded">
                            {post.type}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {post.level}
                          </span>
                        </div>
                      </div>
                      <div className="text-xs text-muted-foreground ml-2">
                        {new Date(post.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              
              <Button variant="outline" size="sm" className="w-full mt-4" asChild>
                <Link to="/a/boards/new">
                  <Plus className="h-4 w-4 mr-2" />
                  Create Announcement
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default AdminHome;