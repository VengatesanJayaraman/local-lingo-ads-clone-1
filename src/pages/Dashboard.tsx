import { AuthenticatedLayout } from "@/components/layouts/AuthenticatedLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Plus, FileText, CreditCard, TrendingUp } from "lucide-react";

const Dashboard = () => {
  const recentAdCopies = [
    { id: 1, title: "Diwali Sale Campaign", platform: "Facebook", date: "2 hours ago" },
    { id: 2, title: "Restaurant Lunch Offer", platform: "Instagram", date: "1 day ago" },
    { id: 3, title: "Fitness Center Promotion", platform: "Google Ads", date: "3 days ago" },
  ];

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
                  <p className="text-2xl font-bold text-primary">20</p>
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
                  <p className="text-2xl font-bold">15</p>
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
                  <p className="text-2xl font-bold text-green-600">92%</p>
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
              <Button size="lg" className="bg-gradient-primary shadow-accent">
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
              {recentAdCopies.map((copy) => (
                <div key={copy.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <h4 className="font-medium">{copy.title}</h4>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="secondary" className="text-xs">{copy.platform}</Badge>
                      <span className="text-sm text-muted-foreground">{copy.date}</span>
                    </div>
                  </div>
                  <Button variant="outline" size="sm">View</Button>
                </div>
              ))}
            </div>
            
            <div className="text-center mt-6">
              <Button variant="outline">View All Ad Copies</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </AuthenticatedLayout>
  );
};

export default Dashboard;