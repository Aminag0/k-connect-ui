import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useAuthStore } from "@/store/auth";
import Login from "./pages/Login";
import ParentHome from "./pages/parent/Home";
import TeacherHome from "./pages/teacher/Home";
import AdminHome from "./pages/admin/Home";
import Boards from "./pages/Boards";
import BoardDetail from "./pages/BoardDetail";
import CreatePost from "./pages/CreatePost";
import TeacherAttendance from "./pages/teacher/Attendance";
import CreateActivity from "./pages/teacher/CreateActivity";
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
      <BrowserRouter>
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<Login />} />
          
          {/* Protected routes */}
          <Route path="/p/home" element={
            <ProtectedRoute>
              <ParentHome />
            </ProtectedRoute>
          } />
          <Route path="/t/home" element={
            <ProtectedRoute>
              <TeacherHome />
            </ProtectedRoute>
          } />
          <Route path="/a/home" element={
            <ProtectedRoute>
              <AdminHome />
            </ProtectedRoute>
          } />
          <Route path="/boards/:level" element={
            <ProtectedRoute>
              <Boards />
            </ProtectedRoute>
          } />
          <Route path="/boards/:level/:threadId" element={
            <ProtectedRoute>
              <BoardDetail />
            </ProtectedRoute>
          } />
          <Route path="/t/boards/new" element={
            <ProtectedRoute>
              <CreatePost />
            </ProtectedRoute>
          } />
          <Route path="/a/boards/new" element={
            <ProtectedRoute>
              <CreatePost />
            </ProtectedRoute>
          } />
          <Route path="/t/attendance" element={
            <ProtectedRoute>
              <TeacherAttendance />
            </ProtectedRoute>
          } />
          <Route path="/t/activities/new" element={
            <ProtectedRoute>
              <CreateActivity />
            </ProtectedRoute>
          } />
          
          {/* Redirect root based on auth status */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          
          {/* Catch all */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
