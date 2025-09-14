import { useNavigate } from "react-router-dom";
import { useAuthStore } from "@/store/auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield } from "lucide-react";

const Unauthorized = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();

  const handleGoHome = () => {
    if (!user) {
      navigate("/login");
      return;
    }

    switch (user.role) {
      case 'teacher':
        navigate('/t/home');
        break;
      case 'parent':
        navigate('/p/home');
        break;
      case 'admin':
        navigate('/a/home');
        break;
      default:
        navigate('/login');
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-md text-center">
        <CardHeader className="space-y-4">
          <div className="mx-auto w-16 h-16 bg-destructive/10 rounded-full flex items-center justify-center">
            <Shield className="h-8 w-8 text-destructive" />
          </div>
          <div>
            <CardTitle className="text-3xl font-bold text-destructive">403</CardTitle>
            <CardDescription className="text-lg mt-2">
              Unauthorized Access
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-muted-foreground">
            You don't have permission to access this page.
          </p>
          <Button onClick={handleGoHome} className="w-full">
            Go Home
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default Unauthorized;