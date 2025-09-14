import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Header } from '@/components/layout/Header';
import { Navigation } from '@/components/layout/Navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { ArrowLeft, Save, Activity } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/auth';
import { useToast } from '@/hooks/use-toast';
import type { ActivityDomain } from '@/lib/types';

const CreateActivity = () => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedDomains, setSelectedDomains] = useState<ActivityDomain[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuthStore();
  const { toast } = useToast();
  const navigate = useNavigate();

  const domains: { value: ActivityDomain; label: string; description: string }[] = [
    {
      value: 'social',
      label: 'Social Development',
      description: 'Interaction with peers, cooperation, sharing'
    },
    {
      value: 'cognitive',
      label: 'Cognitive Development',
      description: 'Problem-solving, critical thinking, memory'
    },
    {
      value: 'motor',
      label: 'Motor Skills',
      description: 'Fine and gross motor development, coordination'
    },
    {
      value: 'creativity',
      label: 'Creativity & Arts',
      description: 'Artistic expression, imagination, innovation'
    },
    {
      value: 'learning',
      label: 'Academic Learning',
      description: 'Curriculum-based learning, knowledge acquisition'
    }
  ];

  const handleDomainChange = (domain: ActivityDomain, checked: boolean) => {
    if (checked) {
      setSelectedDomains([...selectedDomains, domain]);
    } else {
      setSelectedDomains(selectedDomains.filter(d => d !== domain));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (selectedDomains.length === 0) {
      toast({
        title: "Please select at least one domain",
        description: "Choose which developmental areas this activity addresses.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      await api.createActivity({
        title,
        description,
        date,
        domains: selectedDomains,
        classId: 'class-1', // Mock class ID
        teacherId: user?.id || '1',
      });
      
      toast({
        title: "Activity logged successfully",
        description: `"${title}" has been added to the activity log.`,
      });
      
      navigate('/t/home');
    } catch (error) {
      toast({
        title: "Failed to log activity",
        description: "Please try again later.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const getDomainColor = (domain: ActivityDomain) => {
    const colors = {
      social: 'border-blue-200 bg-blue-50 text-blue-800',
      cognitive: 'border-purple-200 bg-purple-50 text-purple-800',
      motor: 'border-green-200 bg-green-50 text-green-800',
      creativity: 'border-pink-200 bg-pink-50 text-pink-800',
      learning: 'border-amber-200 bg-amber-50 text-amber-800',
    };
    return colors[domain];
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

  if (error) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <Navigation />
        <div className="container mx-auto px-4 py-6">
          <div className="text-center">
            <p className="text-destructive">{error}</p>
            <Button onClick={() => setError(null)} className="mt-4">
              Try Again
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <Navigation />
      
      <main className="container mx-auto px-4 py-6 max-w-2xl">
        <Button variant="ghost" onClick={() => navigate(-1)} className="mb-6">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Activity className="h-5 w-5" />
              <span>Log New Activity</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="title">Activity Title</Label>
                <Input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Enter a descriptive title for the activity"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe what the children did, how they engaged, and any notable observations..."
                  rows={5}
                  required
                />
                <p className="text-sm text-muted-foreground">
                  Include details about participation, learning outcomes, and student engagement.
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="date">Activity Date</Label>
                <Input
                  id="date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  max={new Date().toISOString().split('T')[0]}
                  required
                />
              </div>

              <div className="space-y-4">
                <div>
                  <Label>Developmental Domains</Label>
                  <p className="text-sm text-muted-foreground mb-4">
                    Select all developmental areas that this activity addresses.
                  </p>
                </div>
                
                <div className="grid gap-4">
                  {domains.map((domain) => (
                    <div key={domain.value} className="flex items-start space-x-3">
                      <Checkbox
                        id={domain.value}
                        checked={selectedDomains.includes(domain.value)}
                        onCheckedChange={(checked) => 
                          handleDomainChange(domain.value, checked as boolean)
                        }
                        className="mt-1"
                      />
                      <div className="flex-1">
                        <Label
                          htmlFor={domain.value}
                          className={`block p-3 rounded-lg border cursor-pointer transition-colors ${
                            selectedDomains.includes(domain.value)
                              ? getDomainColor(domain.value)
                              : 'border-border bg-background hover:bg-muted'
                          }`}
                        >
                          <div className="font-medium mb-1">{domain.label}</div>
                          <div className="text-sm text-muted-foreground">
                            {domain.description}
                          </div>
                        </Label>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate(-1)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <>
                      <LoadingSpinner size="sm" className="mr-2" />
                      Logging Activity...
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4 mr-2" />
                      Log Activity
                    </>
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default CreateActivity;