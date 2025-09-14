import { Link, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/store/auth';
import { Button } from '@/components/ui/button';
import { 
  Home, 
  MessageSquare, 
  Users, 
  Calendar, 
  Activity,
  Settings,
  Plus
} from 'lucide-react';
import { cn } from '@/lib/utils';

export function Navigation() {
  const { user } = useAuthStore();
  const location = useLocation();

  if (!user) return null;

  const getNavItems = () => {
    const basePrefix = user.role === 'teacher' ? '/t' : user.role === 'parent' ? '/p' : '/a';
    
    const commonItems = [
      { label: 'Home', href: `${basePrefix}/home`, icon: Home },
      { label: 'Discussions', href: `/boards/school`, icon: MessageSquare },
    ];

    if (user.role === 'teacher') {
      return [
        ...commonItems,
        { label: 'Attendance', href: '/t/attendance', icon: Users },
        { label: 'Activities', href: '/t/activities', icon: Activity },
      ];
    }

    if (user.role === 'admin') {
      return [
        ...commonItems,
        { label: 'Manage', href: '/a/manage', icon: Settings },
      ];
    }

    return commonItems;
  };

  const navItems = getNavItems();

  return (
    <nav className="border-b bg-card">
      <div className="container mx-auto px-4">
        <div className="flex items-center space-x-1 overflow-x-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.href || 
              (item.href === '/boards/school' && location.pathname.startsWith('/boards'));
            
            return (
              <Button
                key={item.href}
                variant={isActive ? "default" : "ghost"}
                size="sm"
                asChild
                className={cn(
                  "flex items-center space-x-2 min-w-fit",
                  isActive && "bg-primary text-primary-foreground"
                )}
              >
                <Link to={item.href}>
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </Link>
              </Button>
            );
          })}
          
          {(user.role === 'teacher' || user.role === 'admin') && (
            <Button size="sm" variant="outline" asChild>
              <Link to={`/${user.role === 'teacher' ? 't' : 'a'}/boards/new`}>
                <Plus className="h-4 w-4 mr-1" />
                New Post
              </Link>
            </Button>
          )}
        </div>
      </div>
    </nav>
  );
}