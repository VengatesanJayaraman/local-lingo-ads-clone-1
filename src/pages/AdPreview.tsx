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
          {/* Ad Preview */}
          <div>
            <h2 className="text-xl font-semibold mb-4">Facebook Ad Preview</h2>
            <FacebookAdPreview 
              adCopy={facebookAd} 
              businessName={adCopy.business_name} 
            />
          </div>

          {/* Ad Details */}
          <div>
            <h2 className="text-xl font-semibold mb-4">Ad Details</h2>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  Campaign Information
                  <Badge variant="secondary">{adCopy.platform}</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="font-medium text-sm text-muted-foreground mb-1">Business Name</h4>
                  <p>{adCopy.business_name}</p>
                </div>
                
                <div>
                  <h4 className="font-medium text-sm text-muted-foreground mb-1">Service/Product</h4>
                  <p>{adCopy.service}</p>
                </div>
                
                <div>
                  <h4 className="font-medium text-sm text-muted-foreground mb-1">Target Audience</h4>
                  <p>{adCopy.target_audience}</p>
                </div>
                
                <div>
                  <h4 className="font-medium text-sm text-muted-foreground mb-1">Tone</h4>
                  <Badge variant="outline">{adCopy.tone}</Badge>
                </div>
                
                {adCopy.location && (
                  <div>
                    <h4 className="font-medium text-sm text-muted-foreground mb-1">Location</h4>
                    <p>{adCopy.location}</p>
                  </div>
                )}
                
                {adCopy.special_offers && (
                  <div>
                    <h4 className="font-medium text-sm text-muted-foreground mb-1">Special Offers</h4>
                    <p>{adCopy.special_offers}</p>
                  </div>
                )}
                
                {adCopy.framework && (
                  <div>
                    <h4 className="font-medium text-sm text-muted-foreground mb-1">Framework</h4>
                    <Badge variant="outline">{adCopy.framework}</Badge>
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