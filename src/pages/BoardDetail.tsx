import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Header } from '@/components/layout/Header';
import { Navigation } from '@/components/layout/Navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { 
  ArrowLeft, 
  Paperclip, 
  Download,
  Pin,
  MessageSquare,
  Send,
  Lock,
  Eye,
  EyeOff
} from 'lucide-react';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/auth';
import { useToast } from '@/hooks/use-toast';
import type { PostType, Post, Reply, User } from '@/lib/types';

const BoardDetail = () => {
  const { level, threadId } = useParams<{ level: string; threadId: string }>();
  const [replyContent, setReplyContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [post, setPost] = useState<(Post & { author: User }) | null>(null);
  const [replies, setReplies] = useState<(Reply & { author: User })[]>([]);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuthStore();
  const { toast } = useToast();

  const isStaff = user?.role === 'teacher' || user?.role === 'admin';

  useEffect(() => {
    if (!threadId) return;
    
    const fetchThread = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const data = await api.getThread(threadId) as any;
        setPost(data.post);
        setReplies(data.replies);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load thread');
      } finally {
        setIsLoading(false);
      }
    };

    fetchThread();
  }, [threadId]);

  const handleSubmitReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyContent.trim() || !threadId || post?.locked) return;

    setIsSubmitting(true);
    
    try {
      const data = await api.createReply(threadId, replyContent.trim()) as any;
      setReplies(prev => [...prev, data.reply]);
      
      toast({
        title: "Reply posted",
        description: "Your reply has been added to the discussion.",
      });
      
      setReplyContent('');
    } catch (err) {
      toast({
        title: "Failed to post reply",
        description: err instanceof Error ? err.message : "Please try again later.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleModerationAction = async (action: 'pin' | 'lock' | 'hide') => {
    if (!threadId || !post) return;

    const updates = {
      pinned: action === 'pin' ? !post.isPinned : post.isPinned,
      locked: action === 'lock' ? !post.locked : post.locked,
      hidden: action === 'hide' ? !post.hidden : post.hidden,
    };

    try {
      const data = await api.updateThread(threadId, updates) as any;
      setPost(data.post);
      
      const actionText = action === 'pin' ? (updates.pinned ? 'pinned' : 'unpinned') 
                      : action === 'lock' ? (updates.locked ? 'locked' : 'unlocked')
                      : (updates.hidden ? 'hidden' : 'unhidden');
      
      toast({
        title: `Thread ${actionText}`,
        description: `This discussion has been ${actionText}.`,
      });
    } catch (err) {
      toast({
        title: "Action failed",
        description: err instanceof Error ? err.message : "Please try again later.",
        variant: "destructive",
      });
    }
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

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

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

  if (error || !post) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <Navigation />
        <div className="container mx-auto px-4 py-6">
          <ErrorState
            title="Post not found"
            message={error || "The discussion you're looking for doesn't exist or has been removed."}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <Navigation />
      
      <main className="container mx-auto px-4 py-6 max-w-4xl">
        {/* Back button */}
        <Button variant="ghost" asChild className="mb-6">
          <Link to={`/boards/${level}`}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to {level} discussions
          </Link>
        </Button>

        {/* Main Post */}
        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="flex items-center space-x-3 mb-4">
                {post.isPinned && (
                  <Pin className="h-4 w-4 text-primary" />
                )}
                {post.locked && (
                  <Lock className="h-4 w-4 text-muted-foreground" />
                )}
                {post.hidden && (
                  <Badge variant="secondary">Hidden</Badge>
                )}
                <Badge className={getPostTypeColor(post.type)}>
                  {post.type}
                </Badge>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-sm text-muted-foreground">
                  {new Date(post.createdAt).toLocaleDateString()}
                </span>
                {isStaff && (
                  <div className="flex items-center space-x-1">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleModerationAction('pin')}
                      title={post.isPinned ? 'Unpin' : 'Pin'}
                    >
                      <Pin className={`h-4 w-4 ${post.isPinned ? 'text-primary' : 'text-muted-foreground'}`} />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleModerationAction('lock')}
                      title={post.locked ? 'Unlock' : 'Lock'}
                    >
                      <Lock className={`h-4 w-4 ${post.locked ? 'text-destructive' : 'text-muted-foreground'}`} />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleModerationAction('hide')}
                      title={post.hidden ? 'Unhide' : 'Hide'}
                    >
                      {post.hidden ? 
                        <Eye className="h-4 w-4 text-muted-foreground" /> : 
                        <EyeOff className="h-4 w-4 text-muted-foreground" />
                      }
                    </Button>
                  </div>
                )}
              </div>
            </div>
            <CardTitle className="text-2xl">{post.title}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center space-x-3">
              <Avatar>
                <AvatarFallback>
                  {post.author?.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="font-medium">{post.author?.name}</p>
                <p className="text-sm text-muted-foreground capitalize">{post.author?.role}</p>
              </div>
            </div>
            
            <div className="prose prose-sm max-w-none">
              <p className="whitespace-pre-wrap">{post.content}</p>
            </div>

            {/* Attachments - only show for announcements */}
            {post.type === 'announcement' && post.attachments && post.attachments.length > 0 && (
              <div className="border-t pt-4">
                <h4 className="font-medium mb-3 flex items-center">
                  <Paperclip className="h-4 w-4 mr-2" />
                  Attachments ({post.attachments.length})
                </h4>
                <div className="grid gap-2">
                  {post.attachments.map((attachment) => (
                    <div key={attachment.id} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-primary/10 rounded flex items-center justify-center">
                          <Paperclip className="h-4 w-4 text-primary" />
                        </div>
                        <div>
                          <p className="font-medium text-sm">{attachment.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {attachment.type.toUpperCase()} • {formatFileSize(attachment.size)}
                          </p>
                        </div>
                      </div>
                      <Button size="sm" variant="outline">
                        <Download className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Replies */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <MessageSquare className="h-5 w-5" />
              <span>Replies ({replies.length})</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {replies.length === 0 ? (
              <EmptyState
                title="No replies yet"
                description="Be the first to contribute to this discussion."
              />
            ) : (
              <div className="space-y-4">
                {replies.map((reply) => (
                  <div key={reply.id} className="border-l-2 border-muted pl-4">
                    <div className="flex items-center space-x-3 mb-2">
                      <Avatar className="h-8 w-8">
                        <AvatarFallback className="text-xs">
                          {reply.author?.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <div className="flex items-center space-x-2">
                          <p className="font-medium text-sm">{reply.author?.name}</p>
                          <Badge variant="outline" className="text-xs capitalize">
                            {reply.author?.role}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {new Date(reply.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <p className="text-sm whitespace-pre-wrap ml-11">
                      {reply.content}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Reply Form */}
        {post.locked ? (
          <Card>
            <CardContent className="py-6">
              <div className="flex items-center justify-center space-x-2 text-muted-foreground">
                <Lock className="h-4 w-4" />
                <p>This thread is locked by staff. No new replies can be added.</p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>Add a Reply</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmitReply} className="space-y-4">
                <Textarea
                  placeholder="Share your thoughts..."
                  value={replyContent}
                  onChange={(e) => setReplyContent(e.target.value)}
                  rows={4}
                  required
                />
                <div className="flex justify-end">
                  <Button type="submit" disabled={isSubmitting || !replyContent.trim()}>
                    {isSubmitting ? (
                      <>
                        <LoadingSpinner size="sm" className="mr-2" />
                        Posting...
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4 mr-2" />
                        Post Reply
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
};

export default BoardDetail;