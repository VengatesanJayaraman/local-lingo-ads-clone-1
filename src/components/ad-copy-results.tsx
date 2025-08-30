import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Copy, Check, Download, ArrowLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from "react-router-dom";
import { FacebookAdPreview } from "./facebook-ad-preview";

interface FacebookAd {
  headline: string;
  primary_text: string;
  cta: string;
}

interface AdCopyResultsProps {
  adCopies: { Facebook: FacebookAd };
  remainingCredits: number;
}

export function AdCopyResults({ adCopies, remainingCredits }: AdCopyResultsProps) {
  const [copiedTexts, setCopiedTexts] = useState<Set<string>>(new Set());
  const { toast } = useToast();
  const navigate = useNavigate();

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
    const facebookAd = adCopies.Facebook;
    let exportText = "Generated Facebook Ad Copy\n\n";
    
    exportText += "FACEBOOK AD\n";
    exportText += "====================\n\n";
    exportText += `Headline: ${facebookAd.headline}\n\n`;
    exportText += `Primary Text: ${facebookAd.primary_text}\n\n`;
    exportText += `Call to Action: ${facebookAd.cta}\n\n`;

    const blob = new Blob([exportText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'facebook-ad-copy.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    toast({
      title: "Exported!",
      description: "Facebook ad copy exported successfully",
    });
  };

  return (
    <section className="py-16 px-6 bg-secondary/30 min-h-screen">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <Button
              variant="ghost"
              onClick={() => navigate('/generate-ad-copy')}
              className="mb-4"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Generator
            </Button>
            <h2 className="text-3xl font-bold">Generated Ad Copies</h2>
            <p className="text-muted-foreground mt-2">
              Your AI-generated ad copies are ready! Click to copy any text.
            </p>
          </div>
          <div className="flex items-center gap-4">
            <Badge variant="secondary" className="flex items-center gap-2">
              Credits Remaining: {remainingCredits}
            </Badge>
            <Button onClick={exportAllCopies} variant="outline">
              <Download className="w-4 h-4 mr-2" />
              Export All
            </Button>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2 items-start">
          {/* Facebook Ad Preview */}
          <div className="order-2 lg:order-1">
            <FacebookAdPreview adCopy={adCopies.Facebook} />
          </div>

          {/* Character Count and Details */}
          <div className="order-1 lg:order-2">
            <Card className="shadow-accent">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Badge variant="default">Facebook</Badge>
                  <span className="text-sm text-muted-foreground">
                    Ad Copy Details
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4">
                  {/* Headline Stats */}
                  <div className="p-3 bg-muted/20 rounded-lg">
                    <div className="flex justify-between items-center mb-2">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs">Headline</Badge>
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
                      <span className="text-xs text-muted-foreground">
                        {adCopies.Facebook.headline.length}/40 characters
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {adCopies.Facebook.headline}
                    </p>
                    <div className="w-full bg-muted rounded-full h-1 mt-2">
                      <div 
                        className="bg-primary h-1 rounded-full transition-all" 
                        style={{ 
                          width: `${Math.min((adCopies.Facebook.headline.length / 40) * 100, 100)}%`,
                          backgroundColor: adCopies.Facebook.headline.length > 40 ? 'hsl(var(--destructive))' : 'hsl(var(--primary))'
                        }}
                      />
                    </div>
                  </div>

                  {/* Primary Text Stats */}
                  <div className="p-3 bg-muted/20 rounded-lg">
                    <div className="flex justify-between items-center mb-2">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs">Primary Text</Badge>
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
                      <span className="text-xs text-muted-foreground">
                        {adCopies.Facebook.primary_text.length}/125 characters
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-3">
                      {adCopies.Facebook.primary_text}
                    </p>
                    <div className="w-full bg-muted rounded-full h-1 mt-2">
                      <div 
                        className="bg-primary h-1 rounded-full transition-all" 
                        style={{ 
                          width: `${Math.min((adCopies.Facebook.primary_text.length / 125) * 100, 100)}%`,
                          backgroundColor: adCopies.Facebook.primary_text.length > 125 ? 'hsl(var(--destructive))' : 'hsl(var(--primary))'
                        }}
                      />
                    </div>
                  </div>

                  {/* CTA Stats */}
                  <div className="p-3 bg-muted/20 rounded-lg">
                    <div className="flex justify-between items-center mb-2">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs">Call to Action</Badge>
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
                      <span className="text-xs text-muted-foreground">
                        {adCopies.Facebook.cta.length}/20 characters
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {adCopies.Facebook.cta}
                    </p>
                    <div className="w-full bg-muted rounded-full h-1 mt-2">
                      <div 
                        className="bg-primary h-1 rounded-full transition-all" 
                        style={{ 
                          width: `${Math.min((adCopies.Facebook.cta.length / 20) * 100, 100)}%`,
                          backgroundColor: adCopies.Facebook.cta.length > 20 ? 'hsl(var(--destructive))' : 'hsl(var(--primary))'
                        }}
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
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