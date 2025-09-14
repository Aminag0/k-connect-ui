import { useState } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { Header } from '@/components/layout/Header';
import { Navigation } from '@/components/layout/Navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { EmptyState } from '@/components/ui/empty-state';
import { Search, MessageSquare, Pin, Paperclip } from 'lucide-react';
import { mockPosts } from '@/data/mockData';
import { useAuthStore } from '@/store/auth';
import type { PostType } from '@/lib/types';

const Boards = () => {
  const { level } = useParams<{ level: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const [isLoading] = useState(false);
  const { user } = useAuthStore();

  const typeFilter = searchParams.get('type') as PostType | null;
  const searchQuery = searchParams.get('q') || '';

  // Filter posts based on level and filters
  const filteredPosts = mockPosts.filter(post => {
    const matchesLevel = post.level === level;
    const matchesType = !typeFilter || post.type === typeFilter;
    const matchesSearch = !searchQuery || 
      post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.content.toLowerCase().includes(searchQuery.toLowerCase());
    
    return matchesLevel && matchesType && matchesSearch;
  });

  const handleSearch = (value: string) => {
    const params = new URLSearchParams(searchParams);
    if (value) {
      params.set('q', value);
    } else {
      params.delete('q');
    }
    setSearchParams(params);
  };

  const handleTypeFilter = (value: string) => {
    const params = new URLSearchParams(searchParams);
    if (value && value !== 'all') {
      params.set('type', value);
    } else {
      params.delete('type');
    }
    setSearchParams(params);
  };

  const getPostTypeColor = (type: PostType) => {
    switch (type) {
      case 'announcement':
        return 'bg-primary text-primary-foreground';
      case 'discussion':
        return 'bg-secondary text-secondary-foreground';
      case 'question':
        return 'bg-accent text-accent-foreground';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  const canCreatePost = user?.role === 'teacher' || user?.role === 'admin';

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
            <h1 className="text-2xl font-bold capitalize">{level} Discussions</h1>
            <p className="text-muted-foreground">
              Community discussions for the {level} level
            </p>
          </div>
          
          {canCreatePost && (
            <Button asChild>
              <Link to={`/${user?.role === 'teacher' ? 't' : 'a'}/boards/new`}>
                <MessageSquare className="h-4 w-4 mr-2" />
                New Post
              </Link>
            </Button>
          )}
        </div>

        {/* Filters */}
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search discussions..."
                  value={searchQuery}
                  onChange={(e) => handleSearch(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={typeFilter || 'all'} onValueChange={handleTypeFilter}>
                <SelectTrigger className="w-full md:w-48">
                  <SelectValue placeholder="Filter by type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="announcement">Announcements</SelectItem>
                  <SelectItem value="discussion">Discussions</SelectItem>
                  <SelectItem value="question">Questions</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Posts List */}
        {filteredPosts.length === 0 ? (
          <EmptyState
            icon={<MessageSquare className="h-12 w-12" />}
            title="No discussions found"
            description="Be the first to start a conversation in this community."
            action={canCreatePost ? {
              label: "Create Post",
              onClick: () => window.location.href = `/${user?.role === 'teacher' ? 't' : 'a'}/boards/new`
            } : undefined}
          />
        ) : (
          <div className="space-y-4">
            {filteredPosts.map((post) => (
              <Card key={post.id} className="hover:shadow-soft transition-shadow">
                <CardContent className="p-6">
                  <Link to={`/boards/${level}/${post.id}`} className="block">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center space-x-3">
                        {post.isPinned && (
                          <Pin className="h-4 w-4 text-primary" />
                        )}
                        <Badge className={getPostTypeColor(post.type)}>
                          {post.type}
                        </Badge>
                        {post.attachments && post.attachments.length > 0 && (
                          <div className="flex items-center space-x-1 text-muted-foreground">
                            <Paperclip className="h-4 w-4" />
                            <span className="text-sm">{post.attachments.length}</span>
                          </div>
                        )}
                      </div>
                      <span className="text-sm text-muted-foreground">
                        {new Date(post.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    
                    <h3 className="text-lg font-semibold mb-2 group-hover:text-primary">
                      {post.title}
                    </h3>
                    
                    <p className="text-muted-foreground line-clamp-2 mb-3">
                      {post.content}
                    </p>
                    
                    <div className="flex items-center justify-between text-sm text-muted-foreground">
                      <span>By Teacher</span>
                      <span>Click to view details</span>
                    </div>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default Boards;