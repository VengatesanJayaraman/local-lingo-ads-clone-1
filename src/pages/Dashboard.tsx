import { AuthenticatedLayout } from "@/components/layouts/AuthenticatedLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Plus, FileText, CreditCard, TrendingUp } from "lucide-react";
import { useUserProfile } from "@/hooks/useUserProfile";
import { useAdCopies } from "@/hooks/useAdCopies";
import { useNavigate } from "react-router-dom";

const Dashboard = () => {
  const navigate = useNavigate();
  const { profile, loading: profileLoading } = useUserProfile();
  const { getRecentAdCopies, getAdCopiesCount, loading: adCopiesLoading } = useAdCopies();
  
  const recentAdCopies = getRecentAdCopies(3);
  const totalAdCopies = getAdCopiesCount();
  const successRate = totalAdCopies > 0 ? Math.round((totalAdCopies / (totalAdCopies + 2)) * 100) : 0;

  return (
    <AuthenticatedLayout>
      <div className="container mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Welcome back!</h1>
          <p className="text-muted-foreground">Ready to create some amazing ad copy?</p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Available Credits</p>
                  <p className="text-2xl font-bold text-primary">
                    {profileLoading ? "..." : profile?.credits || 0}
                  </p>
                </div>
                <CreditCard className="w-8 h-8 text-primary" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Ad Copies Created</p>
                  <p className="text-2xl font-bold">
                    {adCopiesLoading ? "..." : totalAdCopies}
                  </p>
                </div>
                <FileText className="w-8 h-8 text-primary" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Success Rate</p>
                  <p className="text-2xl font-bold text-green-600">
                    {adCopiesLoading ? "..." : `${successRate}%`}
                  </p>
                </div>
                <TrendingUp className="w-8 h-8 text-green-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Action */}
        <Card className="mb-8 bg-gradient-subtle border-primary/20">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-semibold mb-2">Generate New Ad Copy</h3>
                <p className="text-muted-foreground">Create engaging local ad copy in minutes</p>
              </div>
              <Button 
                size="lg" 
                className="bg-gradient-primary shadow-accent"
                onClick={() => navigate('/generate')}
              >
                <Plus className="w-5 h-5 mr-2" />
                Start Creating
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Recent Ad Copies */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary" />
              Recent Ad Copies
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {adCopiesLoading ? (
                <div className="text-center py-8 text-muted-foreground">Loading...</div>
              ) : recentAdCopies.length > 0 ? (
                recentAdCopies.map((copy) => (
                  <div key={copy.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <h4 className="font-medium">{copy.business_name} - {copy.business_type}</h4>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant="secondary" className="text-xs">{copy.platform}</Badge>
                        <span className="text-sm text-muted-foreground">
                          {new Date(copy.created_at).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    <Button variant="outline" size="sm">View</Button>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  No ad copies yet. Create your first one!
                </div>
              )}
            </div>
            
            <div className="text-center mt-6">
              <Button variant="outline" onClick={() => navigate('/my-copies')}>
                View All Ad Copies
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </AuthenticatedLayout>
  );
};

export default Dashboard;