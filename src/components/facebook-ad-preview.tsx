import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Copy, Check, MoreHorizontal, ThumbsUp, MessageCircle, Share, Facebook } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface FacebookAd {
  headline: string;
  primary_text: string;
  cta: string;
}

interface FacebookAdPreviewProps {
  adCopy: FacebookAd;
  businessName?: string;
}

export function FacebookAdPreview({ adCopy, businessName = "Your Business" }: FacebookAdPreviewProps) {
  const [copiedTexts, setCopiedTexts] = useState<Set<string>>(new Set());
  const [viewMode, setViewMode] = useState<'preview' | 'edit'>('preview');
  const { toast } = useToast();

  const copyToClipboard = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedTexts(prev => new Set([...prev, text]));
      toast({
        title: "Copied!",
        description: `${label} copied to clipboard`,
      });
      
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

  const copyCompleteAd = () => {
    const completeAd = `${adCopy.primary_text}\n\nHeadline: ${adCopy.headline}\nCTA: ${adCopy.cta}`;
    copyToClipboard(completeAd, "Complete ad");
  };

  return (
    <div className="space-y-4">
      {/* Title Section */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Facebook className="w-5 h-5 text-blue-600" />
          <h3 className="text-lg font-semibold">Facebook Preview</h3>
        </div>
        <div className="flex gap-2">
          <Button
            size="sm"
            variant={viewMode === 'preview' ? 'default' : 'ghost'}
            onClick={() => setViewMode('preview')}
            className="text-xs h-7"
          >
            Preview
          </Button>
          <Button
            size="sm"
            variant={viewMode === 'edit' ? 'default' : 'ghost'}
            onClick={() => setViewMode('edit')}
            className="text-xs h-7"
          >
            Edit
          </Button>
        </div>
      </div>

      {/* Facebook Ad Preview */}
      <div className="max-w-md mx-auto bg-background border rounded-lg shadow-sm overflow-hidden">

      {/* Facebook Ad Structure */}
      <div className="bg-background">
        {/* Profile Header */}
        <div className="p-3 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
            <span className="text-white font-semibold text-sm">
              {businessName.charAt(0).toUpperCase()}
            </span>
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-sm">{businessName}</span>
              <Badge 
                variant="secondary" 
                className="text-xs px-1.5 py-0.5 bg-blue-50 text-blue-600 border-blue-200"
              >
                Sponsored
              </Badge>
            </div>
            <div className="text-xs text-muted-foreground">2h • 🌍</div>
          </div>
          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </div>

        {/* Primary Text */}
        <div className="px-3 pb-3 relative group">
          <p className="text-sm leading-relaxed">{adCopy.primary_text}</p>
          {viewMode === 'edit' && (
            <Button
              size="sm"
              variant="ghost"
              className="absolute top-0 right-0 opacity-0 group-hover:opacity-100 transition-opacity"
              onClick={() => copyToClipboard(adCopy.primary_text, "Primary text")}
            >
              {copiedTexts.has(adCopy.primary_text) ? (
                <Check className="w-3 h-3 text-green-600" />
              ) : (
                <Copy className="w-3 h-3" />
              )}
            </Button>
          )}
        </div>

        {/* Ad Visual Placeholder */}
        <div className="mx-3 mb-3 aspect-video bg-gradient-to-br from-muted to-muted/50 rounded border flex items-center justify-center">
          <div className="text-center text-muted-foreground">
            <div className="w-12 h-12 mx-auto mb-2 bg-muted-foreground/20 rounded-lg flex items-center justify-center">
              <span className="text-lg">📸</span>
            </div>
            <p className="text-xs">Your ad image/video</p>
          </div>
        </div>

        {/* Headline */}
        <div className="px-3 pb-2 relative group">
          <h3 className="font-semibold text-base leading-snug">{adCopy.headline}</h3>
          {viewMode === 'edit' && (
            <Button
              size="sm"
              variant="ghost"
              className="absolute top-0 right-0 opacity-0 group-hover:opacity-100 transition-opacity"
              onClick={() => copyToClipboard(adCopy.headline, "Headline")}
            >
              {copiedTexts.has(adCopy.headline) ? (
                <Check className="w-3 h-3 text-green-600" />
              ) : (
                <Copy className="w-3 h-3" />
              )}
            </Button>
          )}
        </div>

        {/* CTA Button */}
        <div className="px-3 pb-3 relative group">
          <div className="flex items-center gap-2">
            <Button 
              className="bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm px-6 py-2 h-auto"
              onClick={() => {}} // Disabled for preview
            >
              {adCopy.cta}
            </Button>
            {viewMode === 'edit' && (
              <Button
                size="sm"
                variant="ghost"
                className="opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={() => copyToClipboard(adCopy.cta, "CTA")}
              >
                {copiedTexts.has(adCopy.cta) ? (
                  <Check className="w-3 h-3 text-green-600" />
                ) : (
                  <Copy className="w-3 h-3" />
                )}
              </Button>
            )}
          </div>
        </div>

        {/* Facebook Interaction Bar */}
        <div className="border-t px-3 py-2">
          <div className="flex items-center justify-between text-muted-foreground">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm" className="h-8 text-muted-foreground hover:text-foreground">
                <ThumbsUp className="w-4 h-4 mr-1" />
                <span className="text-sm">Like</span>
              </Button>
              <Button variant="ghost" size="sm" className="h-8 text-muted-foreground hover:text-foreground">
                <MessageCircle className="w-4 h-4 mr-1" />
                <span className="text-sm">Comment</span>
              </Button>
              <Button variant="ghost" size="sm" className="h-8 text-muted-foreground hover:text-foreground">
                <Share className="w-4 h-4 mr-1" />
                <span className="text-sm">Share</span>
              </Button>
            </div>
          </div>
        </div>
      </div>

        {/* Edit Mode: Copy Actions */}
        {viewMode === 'edit' && (
          <div className="p-3 border-t bg-muted/20 flex gap-2">
            <Button 
              onClick={copyCompleteAd}
              variant="outline" 
              size="sm"
              className="flex-1"
            >
              <Copy className="w-3 h-3 mr-1" />
              Copy All
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}