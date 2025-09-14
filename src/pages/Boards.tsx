import { useState, useEffect } from 'react';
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
import { ErrorState } from '@/components/ui/error-state';
import { Search, MessageSquare, Pin, Paperclip, ChevronLeft, ChevronRight } from 'lucide-react';
import { useAuthStore } from '@/store/auth';
import { api } from '@/lib/api';
import type { PostType, Post } from '@/lib/types';

const Boards = () => {
  const { level } = useParams<{ level: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [postsData, setPostsData] = useState<{
    posts: (Post & { author?: any })[];
    pagination: any;
  } | null>(null);
  const { user } = useAuthStore();

  const type = searchParams.get('type') || '';
  const q = searchParams.get('q') || '';
  const page = parseInt(searchParams.get('page') || '1');

  useEffect(() => {
    const fetchBoards = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const data = await api.getBoards({
          level,
          type: type || undefined,
          q: q || undefined,
          page,
        });
        setPostsData(data as any);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load posts');
      } finally {
        setIsLoading(false);
      }
    };

    fetchBoards();
  }, [level, type, q, page]);

  const handleSearch = (newQ: string) => {
    const newParams = new URLSearchParams(searchParams);
    if (newQ) {
      newParams.set('q', newQ);
    } else {
      newParams.delete('q');
    }
    newParams.delete('page'); // Reset to first page
    setSearchParams(newParams);
  };

  const handleTypeFilter = (newType: string) => {
    const newParams = new URLSearchParams(searchParams);
    if (newType && newType !== 'all') {
      newParams.set('type', newType);
    } else {
      newParams.delete('type');
    }
    newParams.delete('page'); // Reset to first page
    setSearchParams(newParams);
  };

  const handlePageChange = (newPage: number) => {
    const newParams = new URLSearchParams(searchParams);
    newParams.set('page', newPage.toString());
    setSearchParams(newParams);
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
        <main className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center min-h-[400px]">
            <LoadingSpinner size="lg" />
          </div>
        </main>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <Navigation />
        <main className="container mx-auto px-4 py-8">
          <div className="text-center py-8">
            <h3 className="text-lg font-semibold text-destructive mb-2">Failed to Load Posts</h3>
            <p className="text-muted-foreground mb-4">{error}</p>
            <Button onClick={() => window.location.reload()}>
              Try Again
            </Button>
          </div>
        </main>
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
                  value={q}
                  onChange={(e) => handleSearch(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={type || 'all'} onValueChange={handleTypeFilter}>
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
        {!postsData?.posts?.length ? (
          <EmptyState 
            title="No posts found"
            description={q ? 
              `No posts match your search for "${q}". Try adjusting your search terms.` :
              level === 'school' ? 
                "No school-wide announcements yet. Check back later for updates." :
                level === 'grade' ? 
                  "No grade-level discussions yet. Start a conversation!" :
                  "No class posts yet. Be the first to post!"
            }
          />
        ) : (
          <div className="space-y-4">
            {postsData.posts.map((post) => (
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
                      <span>by {post.author?.name || 'Unknown'} • {new Date(post.createdAt).toLocaleDateString()}</span>
                      <span>Click to view details</span>
                    </div>
                  </Link>
                </CardContent>
              </Card>
            ))}

            {/* Pagination */}
            {postsData?.pagination && postsData.pagination.totalPages > 1 && (
              <Card>
                <CardContent className="flex items-center justify-between p-4">
                  <div className="text-sm text-muted-foreground">
                    Page {postsData.pagination.page} of {postsData.pagination.totalPages} 
                    ({postsData.pagination.totalItems} total posts)
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handlePageChange(page - 1)}
                      disabled={!postsData.pagination.hasPrev}
                    >
                      <ChevronLeft className="h-4 w-4" />
                      Previous
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handlePageChange(page + 1)}
                      disabled={!postsData.pagination.hasNext}
                    >
                      Next
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default Boards;