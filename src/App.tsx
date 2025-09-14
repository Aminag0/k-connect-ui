import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useAuthStore } from "@/store/auth";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { RoleRedirect } from "@/components/auth/RoleRedirect";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import Login from "./pages/Login";
import ParentHome from "./pages/parent/Home";
import TeacherHome from "./pages/teacher/Home";
import AdminHome from "./pages/admin/Home";
import Boards from "./pages/Boards";
import BoardDetail from "./pages/BoardDetail";
import CreatePost from "./pages/CreatePost";
import TeacherAttendance from "./pages/teacher/Attendance";
import CreateActivity from "./pages/teacher/CreateActivity";
import Unauthorized from "./pages/Unauthorized";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuthStore();
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  return <>{children}</>;
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <ErrorBoundary>
        <BrowserRouter>
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/unauthorized" element={<Unauthorized />} />
          
          {/* Role-based redirect */}
          <Route path="/" element={<RoleRedirect />} />
          
          {/* Parent routes */}
          <Route path="/p/home" element={
            <RoleGuard allowedRoles={['parent']}>
              <ParentHome />
            </RoleGuard>
          } />
          
          {/* Teacher routes */}
          <Route path="/t/home" element={
            <RoleGuard allowedRoles={['teacher']}>
              <TeacherHome />
            </RoleGuard>
          } />
          <Route path="/t/boards/new" element={
            <RoleGuard allowedRoles={['teacher']}>
              <CreatePost />
            </RoleGuard>
          } />
          <Route path="/t/attendance" element={
            <RoleGuard allowedRoles={['teacher']}>
              <TeacherAttendance />
            </RoleGuard>
          } />
          <Route path="/t/activities/new" element={
            <RoleGuard allowedRoles={['teacher']}>
              <CreateActivity />
            </RoleGuard>
          } />
          
          {/* Admin routes */}
          <Route path="/a/home" element={
            <RoleGuard allowedRoles={['admin']}>
              <AdminHome />
            </RoleGuard>
          } />
          <Route path="/a/boards/new" element={
            <RoleGuard allowedRoles={['admin']}>
              <CreatePost />
            </RoleGuard>
          } />
          
          {/* Shared routes (all authenticated users) */}
          <Route path="/boards/:level" element={
            <RoleGuard allowedRoles={['teacher', 'parent', 'admin']}>
              <Boards />
            </RoleGuard>
          } />
          <Route path="/boards/:level/:threadId" element={
            <RoleGuard allowedRoles={['teacher', 'parent', 'admin']}>
              <BoardDetail />
            </RoleGuard>
          } />
          
          {/* Catch all */}
          <Route path="*" element={<NotFound />} />
        </Routes>
        </BrowserRouter>
      </ErrorBoundary>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
