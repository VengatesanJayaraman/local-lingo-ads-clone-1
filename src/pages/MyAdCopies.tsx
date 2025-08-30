import { AuthenticatedLayout } from "@/components/layouts/AuthenticatedLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FileText, Download, Copy, Search, Filter } from "lucide-react";

const MyAdCopies = () => {
  const adCopies = [
    {
      id: 1,
      title: "Diwali Sale Campaign",
      platforms: ["Facebook", "Instagram"],
      variants: 4,
      createdAt: "2024-01-15",
      tone: "Festive",
      city: "Mumbai"
    },
    {
      id: 2,
      title: "Restaurant Lunch Offer",
      platforms: ["Instagram", "WhatsApp"],
      variants: 3,
      createdAt: "2024-01-14",
      tone: "Polite",
      city: "Delhi"
    },
    {
      id: 3,
      title: "Fitness Center Promotion",
      platforms: ["Google Ads", "Facebook"],
      variants: 5,
      createdAt: "2024-01-12",
      tone: "Motivational",
      city: "Bangalore"
    },
  ];

  return (
    <AuthenticatedLayout>
      <div className="container mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">My Ad Copies</h1>
          <p className="text-muted-foreground">Manage and export your generated ad copies</p>
        </div>

        {/* Filters */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                <Input placeholder="Search ad copies..." className="pl-10" />
              </div>
              <Select>
                <SelectTrigger className="w-full md:w-48">
                  <SelectValue placeholder="Filter by platform" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Platforms</SelectItem>
                  <SelectItem value="facebook">Facebook</SelectItem>
                  <SelectItem value="instagram">Instagram</SelectItem>
                  <SelectItem value="google-ads">Google Ads</SelectItem>
                  <SelectItem value="whatsapp">WhatsApp</SelectItem>
                </SelectContent>
              </Select>
              <Select>
                <SelectTrigger className="w-full md:w-48">
                  <SelectValue placeholder="Filter by date" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Time</SelectItem>
                  <SelectItem value="today">Today</SelectItem>
                  <SelectItem value="week">This Week</SelectItem>
                  <SelectItem value="month">This Month</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline">
                <Filter className="w-4 h-4 mr-2" />
                Apply
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Export Options */}
        <div className="flex justify-between items-center mb-6">
          <p className="text-muted-foreground">
            Showing {adCopies.length} ad copies
          </p>
          <div className="flex gap-2">
            <Button variant="outline" size="sm">
              <Download className="w-4 h-4 mr-2" />
              Export CSV
            </Button>
            <Button variant="outline" size="sm">
              <Download className="w-4 h-4 mr-2" />
              Export PDF
            </Button>
          </div>
        </div>

        {/* Ad Copies List */}
        <div className="space-y-4">
          {adCopies.map((copy) => (
            <Card key={copy.id}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <FileText className="w-5 h-5 text-primary" />
                      <h3 className="font-semibold text-lg">{copy.title}</h3>
                    </div>
                    
                    <div className="flex flex-wrap gap-2 mb-4">
                      {copy.platforms.map((platform) => (
                        <Badge key={platform} variant="secondary">
                          {platform}
                        </Badge>
                      ))}
                      <Badge variant="outline">{copy.variants} variants</Badge>
                      <Badge variant="outline">{copy.tone}</Badge>
                      <Badge variant="outline">{copy.city}</Badge>
                    </div>
                    
                    <p className="text-sm text-muted-foreground">
                      Created on {new Date(copy.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm">
                      <Copy className="w-4 h-4 mr-2" />
                      Copy
                    </Button>
                    <Button size="sm">View Details</Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Empty State */}
        {adCopies.length === 0 && (
          <Card>
            <CardContent className="p-12 text-center">
              <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No ad copies yet</h3>
              <p className="text-muted-foreground mb-6">
                Start creating ad copies to see them here
              </p>
              <Button>Create Your First Ad Copy</Button>
            </CardContent>
          </Card>
        )}
      </div>
    </AuthenticatedLayout>
  );
};

export default MyAdCopies;