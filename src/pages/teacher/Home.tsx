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
  Calendar, 
  Activity,
  Plus,
  TrendingUp
} from 'lucide-react';
import { mockClass, mockPosts, mockAttendance, mockActivities } from '@/data/mockData';

const TeacherHome = () => {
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

  const classroom = mockClass;
  const recentPosts = mockPosts.slice(0, 3);
  const todayAttendance = mockAttendance.filter(a => a.date === new Date().toISOString().split('T')[0]);
  const recentActivities = mockActivities.slice(0, 2);

  const quickActions = [
    {
      title: 'Mark Attendance',
      description: 'Record student attendance for today',
      href: '/t/attendance',
      icon: Users,
      color: 'bg-primary',
    },
    {
      title: 'New Activity',
      description: 'Log a learning activity',
      href: '/t/activities/new',
      icon: Activity,
      color: 'bg-secondary',
    },
    {
      title: 'Create Announcement',
      description: 'Share important updates',
      href: '/t/boards/new',
      icon: MessageSquare,
      color: 'bg-accent',
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <Navigation />
      
      <main className="container mx-auto px-4 py-6 space-y-6">
        {/* Welcome Header */}
        <div className="bg-gradient-primary rounded-lg p-6 text-primary-foreground">
          <h1 className="text-2xl font-bold mb-2">Good morning, Teacher!</h1>
          <p className="opacity-90">Managing {classroom.name} • Ready to make today amazing?</p>
        </div>

        {/* Quick Actions */}
        <div className="grid gap-4 md:grid-cols-3">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <Card key={action.title} className="hover:shadow-medium transition-shadow">
                <CardContent className="p-6">
                  <Button asChild variant="ghost" className="w-full h-auto p-0 justify-start">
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
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Today's Overview */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <TrendingUp className="h-5 w-5" />
                <span>Today's Overview</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-4 bg-muted rounded-lg">
                  <div className="text-2xl font-bold text-primary">{todayAttendance.length}</div>
                  <div className="text-sm text-muted-foreground">Students Present</div>
                </div>
                <div className="text-center p-4 bg-muted rounded-lg">
                  <div className="text-2xl font-bold text-secondary">{recentActivities.length}</div>
                  <div className="text-sm text-muted-foreground">Activities Logged</div>
                </div>
              </div>
              
              <Button asChild className="w-full">
                <Link to="/t/attendance">
                  <Calendar className="h-4 w-4 mr-2" />
                  Manage Attendance
                </Link>
              </Button>
            </CardContent>
          </Card>

          {/* Recent Posts */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center space-x-2">
                <MessageSquare className="h-5 w-5" />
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
                      </div>
                      <div className="text-xs text-muted-foreground ml-2">
                        {new Date(post.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              
              <Button variant="outline" size="sm" className="w-full mt-4" asChild>
                <Link to="/t/boards/new">
                  <Plus className="h-4 w-4 mr-2" />
                  Create New Post
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Recent Activities */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center space-x-2">
              <Activity className="h-5 w-5" />
              <span>Recent Activities</span>
            </CardTitle>
            <Button variant="outline" size="sm" asChild>
              <Link to="/t/activities/new">
                <Plus className="h-4 w-4 mr-2" />
                Log Activity
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentActivities.map((activity) => (
                <div key={activity.id} className="border rounded-lg p-4">
                  <div className="flex items-start justify-between mb-2">
                    <h4 className="font-medium">{activity.title}</h4>
                    <span className="text-sm text-muted-foreground">
                      {new Date(activity.date).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {activity.description}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default TeacherHome;