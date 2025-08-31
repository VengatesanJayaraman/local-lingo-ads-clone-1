import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { ArrowLeft, Download, Edit, Share2 } from "lucide-react";
import { AuthenticatedLayout } from "@/components/layouts/AuthenticatedLayout";
import { FacebookAdPreview } from "@/components/facebook-ad-preview";
import { WhatsAppAdPreview } from "@/components/whatsapp-ad-preview";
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
  image_url?: string;
}

interface FacebookAd {
  headline: string;
  primary_text: string;
  cta: string;
}

interface WhatsAppAd {
  message_text: string;
  business_name: string;
  phone_number: string;
  cta_text: string;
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

  const parseAdCopies = (generatedCopy: string) => {
    try {
      const parsed = JSON.parse(generatedCopy);
      
      // Handle new multi-platform format
      if (parsed.Facebook || parsed.WhatsApp) {
        return {
          facebook: parsed.Facebook || null,
          whatsapp: parsed.WhatsApp || null
        };
      }
      
      // Handle legacy single Facebook format
      if (parsed.headline && parsed.primary_text && parsed.cta) {
        return {
          facebook: {
            headline: parsed.headline,
            primary_text: parsed.primary_text,
            cta: parsed.cta,
          },
          whatsapp: null
        };
      }
    } catch (error) {
      console.error('Error parsing ad copy:', error);
    }
    return { facebook: null, whatsapp: null };
  };

  const exportAdCopy = () => {
    if (!adCopy) return;

    const { facebook, whatsapp } = parseAdCopies(adCopy.generated_copy);
    let content = `Business: ${adCopy.business_name}
Service: ${adCopy.service}
Platforms: ${adCopy.platforms?.join(', ') || adCopy.platform}
Target Audience: ${adCopy.target_audience}
Tone: ${adCopy.tone}
Created: ${new Date(adCopy.created_at).toLocaleDateString()}

`;

    if (facebook) {
      content += `FACEBOOK AD COPY:
==================

Headline: ${facebook.headline}

Primary Text:
${facebook.primary_text}

Call to Action: ${facebook.cta}

`;
    }

    if (whatsapp) {
      content += `WHATSAPP AD COPY:
==================

Business Name: ${whatsapp.business_name}
Phone Number: ${whatsapp.phone_number}

Message Text:
${whatsapp.message_text}

Call to Action: ${whatsapp.cta_text}`;
    }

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

  const { facebook, whatsapp } = parseAdCopies(adCopy.generated_copy);

  if (!facebook && !whatsapp) {
    return (
      <AuthenticatedLayout>
        <div className="container mx-auto px-6 py-8">
          <Card>
            <CardContent className="p-12 text-center">
              <h3 className="text-lg font-semibold mb-2">Invalid Ad Format</h3>
              <p className="text-muted-foreground mb-6">
                This ad copy doesn't appear to be in a valid format.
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
      <section className="py-12 px-6 bg-secondary/20 min-h-screen">
        <div className="max-w-6xl mx-auto">
          {/* Header Section - Cleaner Layout */}
          <div className="text-center mb-12">
            <h1 className="text-3xl font-bold mb-3">{adCopy.business_name} - Ad Preview</h1>
            <p className="text-muted-foreground mb-6">
              Created on {new Date(adCopy.created_at).toLocaleDateString()}
            </p>
            
            {/* Action Buttons Row */}
            <div className="flex items-center justify-center gap-4 flex-wrap">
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

          <div className="space-y-12">
            {/* Previews Section */}
            <div className="grid gap-12 lg:grid-cols-2 items-start">
              {facebook && (
                <div className="flex justify-start">
                  <FacebookAdPreview 
                    adCopy={facebook} 
                    businessName={adCopy.business_name}
                    imageUrl={adCopy.image_url}
                  />
                </div>
              )}
              {whatsapp && (
                <div className="flex justify-start">
                  <WhatsAppAdPreview 
                    adCopy={whatsapp} 
                    businessName={adCopy.business_name} 
                  />
                </div>
              )}
            </div>

            {/* Copy Details Section */}
            <div className="grid gap-12 lg:grid-cols-2 items-start">
              {/* Facebook Ad Details */}
              {facebook && (
                <Card className="border-muted/50">
                  <CardHeader className="pb-4">
                    <CardTitle className="text-lg font-semibold flex items-center gap-2">
                      <Badge variant="default">Facebook</Badge>
                      Copy Details
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {/* Headline */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium text-muted-foreground">Headline</span>
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-muted-foreground">
                              {facebook.headline.length} chars
                            </span>
                            <Button 
                              size="sm" 
                              variant="ghost"
                              onClick={() => {
                                navigator.clipboard.writeText(facebook.headline);
                                toast({
                                  title: "Copied!",
                                  description: "Headline copied to clipboard",
                                });
                              }}
                              className="h-6 w-6 p-0"
                            >
                              <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                              </svg>
                            </Button>
                          </div>
                        </div>
                        <div className="p-3 bg-muted/30 rounded-md">
                          <p className="text-sm">{facebook.headline}</p>
                        </div>
                      </div>

                      {/* Primary Text */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium text-muted-foreground">Primary Text</span>
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-muted-foreground">
                              {facebook.primary_text.length} chars
                            </span>
                            <Button 
                              size="sm" 
                              variant="ghost"
                              onClick={() => {
                                navigator.clipboard.writeText(facebook.primary_text);
                                toast({
                                  title: "Copied!",
                                  description: "Primary text copied to clipboard",
                                });
                              }}
                              className="h-6 w-6 p-0"
                            >
                              <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                              </svg>
                            </Button>
                          </div>
                        </div>
                        <div className="p-3 bg-muted/30 rounded-md">
                          <p className="text-sm leading-relaxed">{facebook.primary_text}</p>
                        </div>
                      </div>

                      {/* Call to Action */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium text-muted-foreground">Call to Action</span>
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-muted-foreground">
                              {facebook.cta.length} chars
                            </span>
                            <Button 
                              size="sm" 
                              variant="ghost"
                              onClick={() => {
                                navigator.clipboard.writeText(facebook.cta);
                                toast({
                                  title: "Copied!",
                                  description: "Call to action copied to clipboard",
                                });
                              }}
                              className="h-6 w-6 p-0"
                            >
                              <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                              </svg>
                            </Button>
                          </div>
                        </div>
                        <div className="p-3 bg-muted/30 rounded-md">
                          <p className="text-sm">{facebook.cta}</p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* WhatsApp Ad Details */}
              {whatsapp && (
                <Card className="border-muted/50">
                  <CardHeader className="pb-4">
                    <CardTitle className="text-lg font-semibold flex items-center gap-2">
                      <Badge variant="default" className="bg-green-600">WhatsApp</Badge>
                      Copy Details
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {/* Message Text */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium text-muted-foreground">Message Text</span>
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-muted-foreground">
                              {whatsapp.message_text.length} chars
                            </span>
                            <Button 
                              size="sm" 
                              variant="ghost"
                              onClick={() => {
                                navigator.clipboard.writeText(whatsapp.message_text);
                                toast({
                                  title: "Copied!",
                                  description: "Message text copied to clipboard",
                                });
                              }}
                              className="h-6 w-6 p-0"
                            >
                              <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                              </svg>
                            </Button>
                          </div>
                        </div>
                        <div className="p-3 bg-muted/30 rounded-md">
                          <p className="text-sm leading-relaxed">{whatsapp.message_text}</p>
                        </div>
                      </div>

                      {/* Business Details */}
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-medium text-muted-foreground">Business</span>
                            <Button 
                              size="sm" 
                              variant="ghost"
                              onClick={() => {
                                navigator.clipboard.writeText(whatsapp.business_name);
                                toast({
                                  title: "Copied!",
                                  description: "Business name copied to clipboard",
                                });
                              }}
                              className="h-6 w-6 p-0"
                            >
                              <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                              </svg>
                            </Button>
                          </div>
                          <div className="p-3 bg-muted/30 rounded-md">
                            <p className="text-sm">{whatsapp.business_name}</p>
                          </div>
                        </div>
                        
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-medium text-muted-foreground">Phone</span>
                            <Button 
                              size="sm" 
                              variant="ghost"
                              onClick={() => {
                                navigator.clipboard.writeText(whatsapp.phone_number);
                                toast({
                                  title: "Copied!",
                                  description: "Phone number copied to clipboard",
                                });
                              }}
                              className="h-6 w-6 p-0"
                            >
                              <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                              </svg>
                            </Button>
                          </div>
                          <div className="p-3 bg-muted/30 rounded-md">
                            <p className="text-sm">{whatsapp.phone_number}</p>
                          </div>
                        </div>
                      </div>

                      {/* Call to Action */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium text-muted-foreground">Call to Action</span>
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-muted-foreground">
                              {whatsapp.cta_text.length} chars
                            </span>
                            <Button 
                              size="sm" 
                              variant="ghost"
                              onClick={() => {
                                navigator.clipboard.writeText(whatsapp.cta_text);
                                toast({
                                  title: "Copied!",
                                  description: "CTA text copied to clipboard",
                                });
                              }}
                              className="h-6 w-6 p-0"
                            >
                              <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                              </svg>
                            </Button>
                          </div>
                        </div>
                        <div className="p-3 bg-muted/30 rounded-md">
                          <p className="text-sm">{whatsapp.cta_text}</p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </div>
      </section>
    </AuthenticatedLayout>
  );
};

export default AdPreview;