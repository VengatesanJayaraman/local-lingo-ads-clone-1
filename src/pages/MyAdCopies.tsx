import { AuthenticatedLayout } from "@/components/layouts/AuthenticatedLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FileText, Download, Copy, Search, Filter } from "lucide-react";
import { useAdCopies } from "@/hooks/useAdCopies";
import { useNavigate } from "react-router-dom";
import { useState } from "react";

const MyAdCopies = () => {
  const navigate = useNavigate();
  const { adCopies, loading, error } = useAdCopies();
  const [searchTerm, setSearchTerm] = useState("");
  const [platformFilter, setPlatformFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("all");

  const filteredAdCopies = adCopies.filter((copy) => {
    const matchesSearch = copy.business_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (copy.service && copy.service.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesPlatform = platformFilter === "all" || copy.platform.toLowerCase() === platformFilter;
    
    let matchesDate = true;
    if (dateFilter !== "all") {
      const copyDate = new Date(copy.created_at);
      const now = new Date();
      
      switch (dateFilter) {
        case "today":
          matchesDate = copyDate.toDateString() === now.toDateString();
          break;
        case "week":
          const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          matchesDate = copyDate >= weekAgo;
          break;
        case "month":
          const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
          matchesDate = copyDate >= monthAgo;
          break;
      }
    }
    
    return matchesSearch && matchesPlatform && matchesDate;
  });

  const handleCopyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      // Add toast notification here if needed
    } catch (error) {
      console.error('Failed to copy to clipboard:', error);
    }
  };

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
                <Input 
                  placeholder="Search ad copies..." 
                  className="pl-10"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <Select value={platformFilter} onValueChange={setPlatformFilter}>
                <SelectTrigger className="w-full md:w-48">
                  <SelectValue placeholder="Filter by platform" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Platforms</SelectItem>
                  <SelectItem value="facebook">Facebook</SelectItem>
                  <SelectItem value="instagram">Instagram</SelectItem>
                  <SelectItem value="google ads">Google Ads</SelectItem>
                  <SelectItem value="whatsapp">WhatsApp</SelectItem>
                </SelectContent>
              </Select>
              <Select value={dateFilter} onValueChange={setDateFilter}>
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
            Showing {filteredAdCopies.length} of {adCopies.length} ad copies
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
          {loading ? (
            <div className="text-center py-8 text-muted-foreground">Loading your ad copies...</div>
          ) : error ? (
            <div className="text-center py-8 text-destructive">Error: {error}</div>
          ) : filteredAdCopies.length > 0 ? (
            filteredAdCopies.map((copy) => (
              <Card key={copy.id}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <FileText className="w-5 h-5 text-primary" />
                        <h3 className="font-semibold text-lg">{copy.business_name} - {copy.service || copy.business_type}</h3>
                      </div>
                      
                      <div className="flex flex-wrap gap-2 mb-4">
                        <Badge variant="secondary">{copy.platform}</Badge>
                        <Badge variant="outline">{copy.tone}</Badge>
                        <Badge variant="outline">{copy.target_audience}</Badge>
                        {copy.special_offers && (
                          <Badge variant="outline">Special Offer</Badge>
                        )}
                      </div>
                      
                      <p className="text-sm text-muted-foreground mb-2">
                        Created on {new Date(copy.created_at).toLocaleDateString()}
                      </p>
                      
                      <div className="text-sm text-muted-foreground bg-muted p-3 rounded-md">
                        {(() => {
                          try {
                            const parsed = JSON.parse(copy.generated_copy);
                            if (parsed.headline) {
                              return `${parsed.headline} - ${parsed.primary_text.substring(0, 100)}...`;
                            }
                            return copy.generated_copy.substring(0, 150) + "...";
                          } catch {
                            return copy.generated_copy.substring(0, 150) + "...";
                          }
                        })()}
                      </div>
                    </div>
                    
                    <div className="flex gap-2">
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleCopyToClipboard(copy.generated_copy)}
                      >
                        <Copy className="w-4 h-4 mr-2" />
                        Copy
                      </Button>
                      <Button 
                        size="sm"
                        onClick={() => navigate(`/ad-preview/${copy.id}`)}
                      >
                        View Details
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              No ad copies found matching your filters.
            </div>
          )}
        </div>

        {/* Empty State */}
        {!loading && !error && adCopies.length === 0 && (
          <Card>
            <CardContent className="p-12 text-center">
              <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No ad copies yet</h3>
              <p className="text-muted-foreground mb-6">
                Start creating ad copies to see them here
              </p>
              <Button onClick={() => navigate('/generate')}>
                Create Your First Ad Copy
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </AuthenticatedLayout>
  );
};

export default MyAdCopies;