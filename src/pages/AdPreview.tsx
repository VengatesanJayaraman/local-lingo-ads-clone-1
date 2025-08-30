import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { ArrowLeft, Download, Edit, Share2 } from "lucide-react";
import { AuthenticatedLayout } from "@/components/layouts/AuthenticatedLayout";
import { FacebookAdPreview } from "@/components/facebook-ad-preview";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface AdCopy {
  id: string;
  user_id: string;
  business_name: string;
  business_type: string;
  service: string;
  location?: string;
  city?: string;
  locality?: string;
  language?: string;
  framework?: string;
  target_audience: string;
  platform: string;
  platforms?: string[];
  tone: string;
  special_offers: string | null;
  generated_copy: string;
  created_at: string;
  painpoint?: string;
  gender?: string;
  age?: string;
  festival_mode?: string;
  num_variants?: number;
}

interface FacebookAd {
  headline: string;
  primary_text: string;
  cta: string;
}

const AdPreview = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const [adCopy, setAdCopy] = useState<AdCopy | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (id && user) {
      fetchAdCopy();
    }
  }, [id, user]);

  const fetchAdCopy = async () => {
    if (!id || !user) return;

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('ad_copies')
        .select('*')
        .eq('id', id)
        .eq('user_id', user.id)
        .single();

      if (error) {
        console.error('Error fetching ad copy:', error);
        setError('Failed to fetch ad copy');
      } else {
        setAdCopy(data);
        setError(null);
      }
    } catch (error) {
      console.error('Error fetching ad copy:', error);
      setError('Failed to fetch ad copy');
    } finally {
      setLoading(false);
    }
  };

  const parseFacebookAd = (generatedCopy: string): FacebookAd | null => {
    try {
      const parsed = JSON.parse(generatedCopy);
      if (parsed.headline && parsed.primary_text && parsed.cta) {
        return {
          headline: parsed.headline,
          primary_text: parsed.primary_text,
          cta: parsed.cta,
        };
      }
    } catch (error) {
      console.error('Error parsing ad copy:', error);
    }
    return null;
  };

  const exportAdCopy = () => {
    if (!adCopy) return;

    const facebookAd = parseFacebookAd(adCopy.generated_copy);
    if (!facebookAd) return;

    const content = `Business: ${adCopy.business_name}
Service: ${adCopy.service}
Platform: ${adCopy.platform}
Target Audience: ${adCopy.target_audience}
Tone: ${adCopy.tone}
Created: ${new Date(adCopy.created_at).toLocaleDateString()}

FACEBOOK AD COPY:
==================

Headline: ${facebookAd.headline}

Primary Text:
${facebookAd.primary_text}

Call to Action: ${facebookAd.cta}`;

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${adCopy.business_name}-ad-copy.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    toast({
      title: "Exported!",
      description: "Ad copy has been downloaded",
    });
  };

  if (loading) {
    return (
      <AuthenticatedLayout>
        <div className="container mx-auto px-6 py-8">
          <div className="flex items-center justify-center min-h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </div>
      </AuthenticatedLayout>
    );
  }

  if (error || !adCopy) {
    return (
      <AuthenticatedLayout>
        <div className="container mx-auto px-6 py-8">
          <Card>
            <CardContent className="p-12 text-center">
              <h3 className="text-lg font-semibold mb-2">Ad Copy Not Found</h3>
              <p className="text-muted-foreground mb-6">
                {error || "The ad copy you're looking for doesn't exist or you don't have permission to view it."}
              </p>
              <Button onClick={() => navigate('/my-copies')}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to My Copies
              </Button>
            </CardContent>
          </Card>
        </div>
      </AuthenticatedLayout>
    );
  }

  const facebookAd = parseFacebookAd(adCopy.generated_copy);

  if (!facebookAd) {
    return (
      <AuthenticatedLayout>
        <div className="container mx-auto px-6 py-8">
          <Card>
            <CardContent className="p-12 text-center">
              <h3 className="text-lg font-semibold mb-2">Invalid Ad Format</h3>
              <p className="text-muted-foreground mb-6">
                This ad copy doesn't appear to be in the correct Facebook ad format.
              </p>
              <Button onClick={() => navigate('/my-copies')}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to My Copies
              </Button>
            </CardContent>
          </Card>
        </div>
      </AuthenticatedLayout>
    );
  }

  return (
    <AuthenticatedLayout>
      <div className="container mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Button 
              variant="outline" 
              onClick={() => navigate('/my-copies')}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to My Copies
            </Button>
            <div>
              <h1 className="text-3xl font-bold">{adCopy.business_name} - Facebook Ad</h1>
              <p className="text-muted-foreground">
                Created on {new Date(adCopy.created_at).toLocaleDateString()}
              </p>
            </div>
          </div>
          
          <div className="flex gap-2">
            <Button variant="outline" onClick={exportAdCopy}>
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
            <Button onClick={() => navigate('/generate')}>
              <Edit className="w-4 h-4 mr-2" />
              Create New
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Facebook Ad Preview */}
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold mb-4">Facebook Ad Preview</h2>
              <FacebookAdPreview 
                adCopy={facebookAd} 
                businessName={adCopy.business_name} 
              />
            </div>
          </div>

          {/* Ad Details - Main Section */}
          <div className="space-y-6">
            {/* Ad Details - Highlighted Section */}
            <Card className="border-2 border-accent/20 bg-gradient-to-br from-accent/5 to-primary/5">
              <CardHeader className="pb-4">
                <CardTitle className="text-2xl font-bold flex items-center gap-3">
                  Ad Details
                  <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20">
                    {adCopy.platform}
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Headline */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h4 className="font-semibold text-foreground">Headline</h4>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">
                        {facebookAd.headline.length}/40 chars
                      </span>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => navigator.clipboard.writeText(facebookAd.headline)}
                        className="h-7 px-2"
                      >
                        Copy
                      </Button>
                    </div>
                  </div>
                  <div className="p-3 bg-muted/50 rounded-md border">
                    <p className="text-sm font-medium">{facebookAd.headline}</p>
                  </div>
                </div>

                {/* Primary Text */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h4 className="font-semibold text-foreground">Primary Text</h4>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">
                        {facebookAd.primary_text.length}/125 chars
                      </span>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => navigator.clipboard.writeText(facebookAd.primary_text)}
                        className="h-7 px-2"
                      >
                        Copy
                      </Button>
                    </div>
                  </div>
                  <div className="p-3 bg-muted/50 rounded-md border">
                    <p className="text-sm">{facebookAd.primary_text}</p>
                  </div>
                </div>

                {/* Call to Action */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h4 className="font-semibold text-foreground">Call to Action</h4>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">
                        {facebookAd.cta.length}/20 chars
                      </span>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => navigator.clipboard.writeText(facebookAd.cta)}
                        className="h-7 px-2"
                      >
                        Copy
                      </Button>
                    </div>
                  </div>
                  <div className="p-3 bg-muted/50 rounded-md border">
                    <Badge variant="default" className="bg-primary text-primary-foreground">
                      {facebookAd.cta}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Campaign Information - Secondary Section */}
            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="text-lg font-semibold text-muted-foreground">
                  Campaign Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-medium text-sm text-muted-foreground mb-1">Business Name</h4>
                    <p className="text-sm font-medium">{adCopy.business_name}</p>
                  </div>
                  
                  <div>
                    <h4 className="font-medium text-sm text-muted-foreground mb-1">Service/Product</h4>
                    <p className="text-sm">{adCopy.service}</p>
                  </div>
                  
                  <div>
                    <h4 className="font-medium text-sm text-muted-foreground mb-1">Target Audience</h4>
                    <p className="text-sm">{adCopy.target_audience}</p>
                  </div>
                  
                  <div>
                    <h4 className="font-medium text-sm text-muted-foreground mb-1">Tone</h4>
                    <Badge variant="outline" className="text-xs">{adCopy.tone}</Badge>
                  </div>
                  
                  {adCopy.location && (
                    <div>
                      <h4 className="font-medium text-sm text-muted-foreground mb-1">Location</h4>
                      <p className="text-sm">{adCopy.location}</p>
                    </div>
                  )}
                  
                  {adCopy.framework && (
                    <div>
                      <h4 className="font-medium text-sm text-muted-foreground mb-1">Framework</h4>
                      <Badge variant="outline" className="text-xs">{adCopy.framework}</Badge>
                    </div>
                  )}
                </div>
                
                {adCopy.special_offers && (
                  <div className="pt-2 border-t">
                    <h4 className="font-medium text-sm text-muted-foreground mb-2">Special Offers</h4>
                    <p className="text-sm bg-muted/30 p-2 rounded-md">{adCopy.special_offers}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AuthenticatedLayout>
  );
};

export default AdPreview;