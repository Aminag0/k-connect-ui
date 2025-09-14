import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Header } from '@/components/layout/Header';
import { Navigation } from '@/components/layout/Navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { EmptyState } from '@/components/ui/empty-state';
import { 
  Calendar,
  Users,
  CheckCircle,
  XCircle,
  Clock,
  Save
} from 'lucide-react';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/auth';
import { useToast } from '@/hooks/use-toast';
import type { AttendanceStatus, Child } from '@/lib/types';

const TeacherAttendance = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedDate, setSelectedDate] = useState(
    searchParams.get('date') || new Date().toISOString().split('T')[0]
  );
  const [selectedClass, setSelectedClass] = useState(
    searchParams.get('classId') || 'class-1'
  );
  const [attendanceData, setAttendanceData] = useState<Record<string, AttendanceStatus>>({});
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [students, setStudents] = useState<Child[]>([]);
  const { user } = useAuthStore();
  const { toast } = useToast();

  // Load attendance data
  useEffect(() => {
    const loadAttendance = async () => {
      try {
        setIsLoading(true);
        const data = await api.getAttendance({ 
          classId: selectedClass, 
          date: selectedDate 
        }) as any;
        
        setStudents(data.children || []);
        
        const initialData: Record<string, AttendanceStatus> = {};
        const initialNotes: Record<string, string> = {};
        
        data.attendance?.forEach((record: any) => {
          initialData[record.childId] = record.status;
          if (record.notes) {
            initialNotes[record.childId] = record.notes;
          }
        });
        
        setAttendanceData(initialData);
        setNotes(initialNotes);
      } catch (err) {
        toast({
          title: "Failed to load attendance",
          description: "Please try again later.",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    };

    loadAttendance();
  }, [selectedDate, selectedClass]);

  const handleDateChange = (date: string) => {
    setSelectedDate(date);
    const params = new URLSearchParams(searchParams);
    params.set('date', date);
    setSearchParams(params);
  };

  const handleClassChange = (classId: string) => {
    setSelectedClass(classId);
    const params = new URLSearchParams(searchParams);
    params.set('classId', classId);
    setSearchParams(params);
  };

  const handleAttendanceChange = (studentId: string, status: AttendanceStatus) => {
    setAttendanceData(prev => ({ ...prev, [studentId]: status }));
  };

  const handleNotesChange = (studentId: string, note: string) => {
    setNotes(prev => ({ ...prev, [studentId]: note }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    
    try {
      const promises = Object.entries(attendanceData).map(([childId, status]) => 
        api.markAttendance({
          childId,
          classId: selectedClass,
          date: selectedDate,
          status,
          notes: notes[childId] || '',
          markedBy: user?.id || '1',
        })
      );

      await Promise.all(promises);
      
      toast({
        title: "Attendance saved",
        description: `Attendance for ${new Date(selectedDate).toLocaleDateString()} has been recorded.`,
      });
    } catch (error) {
      toast({
        title: "Failed to save attendance",
        description: "Please try again later.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const getAttendanceIcon = (status: AttendanceStatus) => {
    switch (status) {
      case 'present':
        return <CheckCircle className="h-5 w-5 text-accent" />;
      case 'absent':
        return <XCircle className="h-5 w-5 text-destructive" />;
      case 'late':
        return <Clock className="h-5 w-5 text-secondary" />;
    }
  };

  const getAttendanceColor = (status: AttendanceStatus) => {
    switch (status) {
      case 'present':
        return 'bg-accent text-accent-foreground';
      case 'absent':
        return 'bg-destructive text-destructive-foreground';
      case 'late':
        return 'bg-secondary text-secondary-foreground';
    }
  };

  const getAttendanceSummary = () => {
    const statusCounts = { present: 0, absent: 0, late: 0 };
    Object.values(attendanceData).forEach(status => {
      if (status) statusCounts[status]++;
    });
    return statusCounts;
  };

  const summary = getAttendanceSummary();
  const totalMarked = Object.keys(attendanceData).length;
  const hasChanges = totalMarked > 0;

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

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <Navigation />
      
      <main className="container mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold">Attendance Management</h1>
            <p className="text-muted-foreground">
              Mark student attendance for your class
            </p>
          </div>
          
          <Button onClick={handleSave} disabled={!hasChanges || isSaving}>
            {isSaving ? (
              <>
                <LoadingSpinner size="sm" className="mr-2" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                Save Attendance
              </>
            )}
          </Button>
        </div>

        {/* Date and Class Selection */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Calendar className="h-5 w-5" />
              <span>Attendance Settings</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="date">Date</Label>
                <Input
                  id="date"
                  type="date"
                  value={selectedDate}
                  onChange={(e) => handleDateChange(e.target.value)}
                  max={new Date().toISOString().split('T')[0]}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="class">Class</Label>
                <Select value={selectedClass} onValueChange={handleClassChange}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="class-1">Class 1</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Attendance Summary */}
        {totalMarked > 0 && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Users className="h-5 w-5" />
                <span>Today's Summary</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center p-4 bg-accent/10 rounded-lg">
                  <div className="text-2xl font-bold text-accent">{summary.present}</div>
                  <div className="text-sm text-muted-foreground">Present</div>
                </div>
                <div className="text-center p-4 bg-destructive/10 rounded-lg">
                  <div className="text-2xl font-bold text-destructive">{summary.absent}</div>
                  <div className="text-sm text-muted-foreground">Absent</div>
                </div>
                <div className="text-center p-4 bg-secondary/10 rounded-lg">
                  <div className="text-2xl font-bold text-secondary">{summary.late}</div>
                  <div className="text-sm text-muted-foreground">Late</div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Student List */}
        <Card>
          <CardHeader>
            <CardTitle>Student Attendance</CardTitle>
          </CardHeader>
          <CardContent>
            {students.length === 0 ? (
              <EmptyState
                title="No students found"
                description="No students are enrolled in the selected class."
              />
            ) : (
              <div className="space-y-4">
                {students.map((student) => {
                  const currentStatus = attendanceData[student.id];
                  return (
                    <div key={student.id} className="border rounded-lg p-4">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                            <span className="font-medium text-primary">
                              {student.name.split(' ').map(n => n[0]).join('')}
                            </span>
                          </div>
                          <div>
                            <h4 className="font-medium">{student.name}</h4>
                            <p className="text-sm text-muted-foreground">Student ID: {student.id}</p>
                          </div>
                        </div>
                        
                        {currentStatus && (
                          <Badge className={getAttendanceColor(currentStatus)}>
                            <div className="flex items-center space-x-1">
                              {getAttendanceIcon(currentStatus)}
                              <span className="capitalize">{currentStatus}</span>
                            </div>
                          </Badge>
                        )}
                      </div>

                      <div className="grid grid-cols-3 gap-2 mb-4">
                        {(['present', 'absent', 'late'] as AttendanceStatus[]).map((status) => (
                          <Button
                            key={status}
                            variant={currentStatus === status ? "default" : "outline"}
                            size="sm"
                            onClick={() => handleAttendanceChange(student.id, status)}
                            className="capitalize"
                          >
                            {getAttendanceIcon(status)}
                            <span className="ml-2">{status}</span>
                          </Button>
                        ))}
                      </div>

                      {(currentStatus === 'absent' || currentStatus === 'late') && (
                        <div className="space-y-2">
                          <Label htmlFor={`notes-${student.id}`}>Notes (Optional)</Label>
                          <Input
                            id={`notes-${student.id}`}
                            placeholder="Add a note about this attendance record..."
                            value={notes[student.id] || ''}
                            onChange={(e) => handleNotesChange(student.id, e.target.value)}
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default TeacherAttendance;