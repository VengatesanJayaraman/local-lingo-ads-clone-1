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
          <div>
            <h1 className="text-3xl font-bold">{adCopy.business_name} - Facebook Ad</h1>
            <p className="text-muted-foreground">
              Created on {new Date(adCopy.created_at).toLocaleDateString()}
            </p>
          </div>
          
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              onClick={() => navigate('/my-copies')}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to My Copies
            </Button>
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

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          {/* Facebook Ad Preview */}
          <div className="space-y-6">
            <h2 className="text-2xl font-bold mb-4">Facebook Ad Preview</h2>
            <FacebookAdPreview 
              adCopy={facebookAd} 
              businessName={adCopy.business_name} 
            />
          </div>

          {/* Ad Copy Details - Main Section */}
          <div className="space-y-6">
            {/* Ad Copy Details - Highlighted Section */}
            <Card>
              <CardHeader className="pb-4">
                <div className="flex items-center gap-3">
                  <Badge variant="default" className="bg-orange-500 hover:bg-orange-600 text-white">
                    Facebook
                  </Badge>
                  <CardTitle className="text-xl font-semibold text-muted-foreground">
                    Ad Copy Details
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Headline */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="font-semibold text-foreground">Headline</h4>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-muted-foreground">
                        {facebookAd.headline.length}/40 characters
                      </span>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => {
                          navigator.clipboard.writeText(facebookAd.headline);
                          toast({
                            title: "Copied!",
                            description: "Headline copied to clipboard",
                          });
                        }}
                        className="h-8 w-8 p-0"
                      >
                        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
                      </Button>
                    </div>
                  </div>
                  <div className="p-4 bg-muted/30 rounded-md border-l-4 border-orange-500">
                    <p className="text-sm font-medium">{facebookAd.headline}</p>
                  </div>
                </div>

                {/* Primary Text */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="font-semibold text-foreground">Primary Text</h4>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-muted-foreground">
                        {facebookAd.primary_text.length}/125 characters
                      </span>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => {
                          navigator.clipboard.writeText(facebookAd.primary_text);
                          toast({
                            title: "Copied!",
                            description: "Primary text copied to clipboard",
                          });
                        }}
                        className="h-8 w-8 p-0"
                      >
                        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
                      </Button>
                    </div>
                  </div>
                  <div className="p-4 bg-muted/30 rounded-md border-l-4 border-red-500">
                    <p className="text-sm leading-relaxed">{facebookAd.primary_text}</p>
                  </div>
                </div>

                {/* Call to Action */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="font-semibold text-foreground">Call to Action</h4>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-muted-foreground">
                        {facebookAd.cta.length}/20 characters
                      </span>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => {
                          navigator.clipboard.writeText(facebookAd.cta);
                          toast({
                            title: "Copied!",
                            description: "Call to action copied to clipboard",
                          });
                        }}
                        className="h-8 w-8 p-0"
                      >
                        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
                      </Button>
                    </div>
                  </div>
                  <div className="p-4 bg-muted/30 rounded-md border-l-4 border-orange-500">
                    <p className="text-sm font-medium">{facebookAd.cta}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Campaign Information - Tag Style */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-muted-foreground">Campaign Information</h3>
              
              <div className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  <Badge variant="outline" className="bg-background">
                    <span className="text-xs text-muted-foreground mr-1">Business:</span>
                    {adCopy.business_name}
                  </Badge>
                  <Badge variant="outline" className="bg-background">
                    <span className="text-xs text-muted-foreground mr-1">Service:</span>
                    {adCopy.service}
                  </Badge>
                </div>
                
                <div className="flex flex-wrap gap-2">
                  <Badge variant="outline" className="bg-background">
                    <span className="text-xs text-muted-foreground mr-1">Audience:</span>
                    {adCopy.target_audience}
                  </Badge>
                  <Badge variant="outline" className="bg-background">
                    <span className="text-xs text-muted-foreground mr-1">Tone:</span>
                    {adCopy.tone}
                  </Badge>
                </div>
                
                {(adCopy.location || adCopy.framework) && (
                  <div className="flex flex-wrap gap-2">
                    {adCopy.location && (
                      <Badge variant="outline" className="bg-background">
                        <span className="text-xs text-muted-foreground mr-1">Location:</span>
                        {adCopy.location}
                      </Badge>
                    )}
                    {adCopy.framework && (
                      <Badge variant="outline" className="bg-background">
                        <span className="text-xs text-muted-foreground mr-1">Framework:</span>
                        {adCopy.framework}
                      </Badge>
                    )}
                  </div>
                )}
                
                {adCopy.special_offers && (
                  <div className="mt-3 pt-3 border-t border-border/50">
                    <p className="text-xs text-muted-foreground mb-1">Special Offers:</p>
                    <p className="text-sm bg-muted/30 p-2 rounded-md">{adCopy.special_offers}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </AuthenticatedLayout>
  );
};

export default AdPreview;