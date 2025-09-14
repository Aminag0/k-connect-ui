import { useState } from 'react';
import { Header } from '@/components/layout/Header';
import { Navigation } from '@/components/layout/Navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { EmptyState } from '@/components/ui/empty-state';
import { Calendar, Activity, TrendingUp, CheckCircle, XCircle, Clock } from 'lucide-react';
import { mockChild, mockAttendance, mockActivities, mockWeeklySummary } from '@/data/mockData';

const ParentHome = () => {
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

  const child = mockChild;
  const recentAttendance = mockAttendance.slice(0, 5);
  const recentActivities = mockActivities.slice(0, 3);
  const weeklySummary = mockWeeklySummary;

  const getAttendanceIcon = (status: string) => {
    switch (status) {
      case 'present':
        return <CheckCircle className="h-4 w-4 text-accent" />;
      case 'absent':
        return <XCircle className="h-4 w-4 text-destructive" />;
      case 'late':
        return <Clock className="h-4 w-4 text-secondary" />;
      default:
        return null;
    }
  };

  const getDomainColor = (domain: string) => {
    const colors = {
      social: 'bg-blue-100 text-blue-800',
      cognitive: 'bg-purple-100 text-purple-800',
      motor: 'bg-green-100 text-green-800',
      creativity: 'bg-pink-100 text-pink-800',
      learning: 'bg-amber-100 text-amber-800',
    };
    return colors[domain as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <Navigation />
      
      <main className="container mx-auto px-4 py-6 space-y-6">
        {/* Welcome Header */}
        <div className="bg-gradient-primary rounded-lg p-6 text-primary-foreground">
          <h1 className="text-2xl font-bold mb-2">Welcome back!</h1>
          <p className="opacity-90">Here's what's happening with {child.name}</p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {/* Weekly Summary */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <TrendingUp className="h-5 w-5" />
                <span>This Week's Summary</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-4 bg-muted rounded-lg">
                  <div className="text-2xl font-bold text-accent">{weeklySummary.attendanceRate}%</div>
                  <div className="text-sm text-muted-foreground">Attendance Rate</div>
                </div>
                <div className="text-center p-4 bg-muted rounded-lg">
                  <div className="text-2xl font-bold text-secondary">{weeklySummary.activitiesCount}</div>
                  <div className="text-sm text-muted-foreground">Activities</div>
                </div>
              </div>
              
              <div>
                <h4 className="font-medium mb-2">Highlights</h4>
                <ul className="space-y-1">
                  {weeklySummary.highlights.map((highlight, index) => (
                    <li key={index} className="text-sm text-muted-foreground flex items-start space-x-2">
                      <CheckCircle className="h-4 w-4 text-accent mt-0.5 flex-shrink-0" />
                      <span>{highlight}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* Recent Attendance */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Calendar className="h-5 w-5" />
                <span>Recent Attendance</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {recentAttendance.length === 0 ? (
                <EmptyState
                  title="No attendance data"
                  description="Attendance records will appear here"
                />
              ) : (
                <div className="space-y-3">
                  {recentAttendance.map((attendance) => (
                    <div key={attendance.id} className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        {getAttendanceIcon(attendance.status)}
                        <span className="text-sm font-medium">
                          {new Date(attendance.date).toLocaleDateString()}
                        </span>
                      </div>
                      <Badge 
                        variant={attendance.status === 'present' ? 'default' : 'secondary'}
                        className="capitalize"
                      >
                        {attendance.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Recent Activities */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Activity className="h-5 w-5" />
              <span>Recent Activities</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {recentActivities.length === 0 ? (
              <EmptyState
                title="No activities yet"
                description="Your child's activities will appear here"
              />
            ) : (
              <div className="space-y-4">
                {recentActivities.map((activity) => (
                  <div key={activity.id} className="border rounded-lg p-4">
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-medium">{activity.title}</h4>
                      <span className="text-sm text-muted-foreground">
                        {new Date(activity.date).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground mb-3">
                      {activity.description}
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {activity.domains.map((domain) => (
                        <Badge 
                          key={domain} 
                          variant="secondary"
                          className={getDomainColor(domain)}
                        >
                          {domain}
                        </Badge>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default ParentHome;