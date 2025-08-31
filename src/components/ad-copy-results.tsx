import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Copy, Check, Download, RotateCcw, ImageIcon, Sparkles } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from "react-router-dom";
import { FacebookAdPreview } from "./facebook-ad-preview";
import { WhatsAppAdPreview } from "./whatsapp-ad-preview";
import { useImageGeneration } from "@/hooks/useImageGeneration";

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

interface AdCopyResultsProps {
  adCopies: { 
    Facebook?: FacebookAd;
    WhatsApp?: WhatsAppAd;
  };
  remainingCredits: number;
  originalInputs: {
    businessName: string;
    service: string;
    location: string;
    offer?: string;
    targetAudience: string;
    tone: string;
    language: string;
    framework: string;
    platforms: string[];
    adCopyId?: string;
  };
  onRegenerate: (inputs: any) => Promise<void>;
  isRegenerating: boolean;
}

export function AdCopyResults({ adCopies, remainingCredits, originalInputs, onRegenerate, isRegenerating }: AdCopyResultsProps) {
  const [copiedTexts, setCopiedTexts] = useState<Set<string>>(new Set());
  const [generatedImage, setGeneratedImage] = useState<string>("");
  const { toast } = useToast();
  const navigate = useNavigate();
  const { generateImage, isGenerating } = useImageGeneration();

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedTexts(prev => new Set([...prev, text]));
      toast({
        title: "Copied!",
        description: "Ad copy copied to clipboard",
      });
      
      // Reset the copied state after 2 seconds
      setTimeout(() => {
        setCopiedTexts(prev => {
          const newSet = new Set(prev);
          newSet.delete(text);
          return newSet;
        });
      }, 2000);
    } catch (err) {
      toast({
        title: "Error",
        description: "Failed to copy to clipboard",
        variant: "destructive",
      });
    }
  };

  const exportAllCopies = () => {
    let exportText = "Generated Ad Copies\n\n";
    
    if (adCopies.Facebook) {
      const facebookAd = adCopies.Facebook;
      exportText += "FACEBOOK AD\n";
      exportText += "====================\n\n";
      exportText += `Headline: ${facebookAd.headline}\n\n`;
      exportText += `Primary Text: ${facebookAd.primary_text}\n\n`;
      exportText += `Call to Action: ${facebookAd.cta}\n\n`;
    }

    if (adCopies.WhatsApp) {
      const whatsappAd = adCopies.WhatsApp;
      exportText += "WHATSAPP AD\n";
      exportText += "====================\n\n";
      exportText += `Business Name: ${whatsappAd.business_name}\n\n`;
      exportText += `Phone Number: ${whatsappAd.phone_number}\n\n`;
      exportText += `Message Text: ${whatsappAd.message_text}\n\n`;
      exportText += `Call to Action: ${whatsappAd.cta_text}\n\n`;
    }

    const blob = new Blob([exportText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ad-copies.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    toast({
      title: "Exported!",
      description: "Ad copies exported successfully",
    });
  };

  const handleGenerateImage = async () => {
    // Use Facebook ad copy for image generation if available, otherwise WhatsApp
    const adCopy = adCopies.Facebook || adCopies.WhatsApp;
    
    const result = await generateImage({
      adCopy,
      businessName: originalInputs.businessName,
      businessType: originalInputs.service,
      platform: 'Universal', // Single image for all platforms
      originalInputs,
      adCopyId: originalInputs.adCopyId
    });

    if (result?.imageUrl) {
      setGeneratedImage(result.imageUrl);
    }
  };

  return (
    <section className="py-12 px-6 bg-secondary/20 min-h-screen">
      <div className="max-w-6xl mx-auto">
        {/* Header Section - Cleaner Layout */}
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-3">Generated Ad Copies</h2>
          <p className="text-muted-foreground mb-6">
            Your AI-generated ad copies are ready! Copy text with one click.
          </p>
          
          {/* Action Buttons Row */}
          <div className="flex items-center justify-center gap-4 flex-wrap">
            <Button
              size="lg"
              onClick={() => onRegenerate(originalInputs)}
              className="bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary"
              disabled={isRegenerating || remainingCredits < 1}
            >
              {isRegenerating ? (
                <RotateCcw className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <RotateCcw className="w-4 h-4 mr-2" />
              )}
              {isRegenerating ? "Regenerating..." : "Regenerate"}
            </Button>
            
            <Button onClick={exportAllCopies} variant="outline">
              <Download className="w-4 h-4 mr-2" />
              Export All
            </Button>
            
            <Badge variant="secondary" className="px-4 py-2">
              Credits: {remainingCredits}
            </Badge>
          </div>
        </div>

            <div className="space-y-12">
            {/* Image Generation Section */}
            <div className="text-center space-y-4">
              <Button
                size="lg"
                variant="outline"
                onClick={handleGenerateImage}
                disabled={isGenerating}
                className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white border-none"
              >
                {isGenerating ? (
                  <>
                    <Sparkles className="w-4 h-4 mr-2 animate-spin" />
                    Generating AI Image...
                  </>
                ) : (
                  <>
                    <ImageIcon className="w-4 h-4 mr-2" />
                    Generate AI Image
                  </>
                )}
              </Button>
              
              {generatedImage && (
                <Button
                  variant="outline"
                  onClick={async () => {
                    try {
                      const { downloadImage } = await import("@/utils/downloadImage");
                      await downloadImage(generatedImage, `${originalInputs.businessName}-ad-image`);
                      toast({
                        title: "Downloaded!",
                        description: "Image has been downloaded successfully",
                      });
                    } catch (error) {
                      toast({
                        title: "Error",
                        description: "Failed to download image",
                        variant: "destructive",
                      });
                    }
                  }}
                  className="ml-4"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Download Image
                </Button>
              )}
            </div>

            {/* Previews Section */}
            <div className="grid gap-12 lg:grid-cols-2 items-start">
              {adCopies.Facebook && (
                <div className="flex justify-start">
                  <FacebookAdPreview 
                    adCopy={adCopies.Facebook} 
                    businessName={originalInputs.businessName}
                    imageUrl={generatedImage}
                  />
                </div>
              )}
              {adCopies.WhatsApp && (
                <div className="flex justify-start">
                  <WhatsAppAdPreview 
                    adCopy={adCopies.WhatsApp} 
                    businessName={originalInputs.businessName}
                  />
                </div>
              )}
            </div>

          {/* Copy Details Section */}
          <div className="grid gap-12 lg:grid-cols-2 items-start">
            {/* Facebook Ad Details */}
            {adCopies.Facebook && (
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
                            {adCopies.Facebook.headline.length} chars
                          </span>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => copyToClipboard(adCopies.Facebook.headline)}
                            className="h-6 w-6 p-0"
                          >
                            {copiedTexts.has(adCopies.Facebook.headline) ? (
                              <Check className="w-3 h-3 text-green-600" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </Button>
                        </div>
                      </div>
                      <div className="p-3 bg-muted/30 rounded-md">
                        <p className="text-sm">{adCopies.Facebook.headline}</p>
                      </div>
                    </div>

                    {/* Primary Text */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-muted-foreground">Primary Text</span>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-muted-foreground">
                            {adCopies.Facebook.primary_text.length} chars
                          </span>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => copyToClipboard(adCopies.Facebook.primary_text)}
                            className="h-6 w-6 p-0"
                          >
                            {copiedTexts.has(adCopies.Facebook.primary_text) ? (
                              <Check className="w-3 h-3 text-green-600" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </Button>
                        </div>
                      </div>
                      <div className="p-3 bg-muted/30 rounded-md">
                        <p className="text-sm leading-relaxed">{adCopies.Facebook.primary_text}</p>
                      </div>
                    </div>

                    {/* Call to Action */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-muted-foreground">Call to Action</span>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-muted-foreground">
                            {adCopies.Facebook.cta.length} chars
                          </span>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => copyToClipboard(adCopies.Facebook.cta)}
                            className="h-6 w-6 p-0"
                          >
                            {copiedTexts.has(adCopies.Facebook.cta) ? (
                              <Check className="w-3 h-3 text-green-600" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </Button>
                        </div>
                      </div>
                      <div className="p-3 bg-muted/30 rounded-md">
                        <p className="text-sm">{adCopies.Facebook.cta}</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* WhatsApp Ad Details */}
            {adCopies.WhatsApp && (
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
                            {adCopies.WhatsApp.message_text.length} chars
                          </span>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => copyToClipboard(adCopies.WhatsApp.message_text)}
                            className="h-6 w-6 p-0"
                          >
                            {copiedTexts.has(adCopies.WhatsApp.message_text) ? (
                              <Check className="w-3 h-3 text-green-600" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </Button>
                        </div>
                      </div>
                      <div className="p-3 bg-muted/30 rounded-md">
                        <p className="text-sm leading-relaxed">{adCopies.WhatsApp.message_text}</p>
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
                            onClick={() => copyToClipboard(adCopies.WhatsApp.business_name)}
                            className="h-6 w-6 p-0"
                          >
                            {copiedTexts.has(adCopies.WhatsApp.business_name) ? (
                              <Check className="w-3 h-3 text-green-600" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </Button>
                        </div>
                        <div className="p-3 bg-muted/30 rounded-md">
                          <p className="text-sm">{adCopies.WhatsApp.business_name}</p>
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium text-muted-foreground">Phone</span>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => copyToClipboard(adCopies.WhatsApp.phone_number)}
                            className="h-6 w-6 p-0"
                          >
                            {copiedTexts.has(adCopies.WhatsApp.phone_number) ? (
                              <Check className="w-3 h-3 text-green-600" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </Button>
                        </div>
                        <div className="p-3 bg-muted/30 rounded-md">
                          <p className="text-sm">{adCopies.WhatsApp.phone_number}</p>
                        </div>
                      </div>
                    </div>

                    {/* Call to Action */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-muted-foreground">Call to Action</span>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-muted-foreground">
                            {adCopies.WhatsApp.cta_text.length} chars
                          </span>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => copyToClipboard(adCopies.WhatsApp.cta_text)}
                            className="h-6 w-6 p-0"
                          >
                            {copiedTexts.has(adCopies.WhatsApp.cta_text) ? (
                              <Check className="w-3 h-3 text-green-600" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </Button>
                        </div>
                      </div>
                      <div className="p-3 bg-muted/30 rounded-md">
                        <p className="text-sm">{adCopies.WhatsApp.cta_text}</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        <div className="mt-8 text-center">
          <Button
            onClick={() => navigate('/my-copies')}
            className="bg-gradient-primary shadow-accent"
          >
            View All Saved Copies
          </Button>
        </div>
      </div>
    </section>
  );
}