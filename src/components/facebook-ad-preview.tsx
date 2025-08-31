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
          <h3 className="text-lg font-semibold">Facebook Ad Preview</h3>
        </div>
        <div className="flex gap-2">
          <Button
            size="sm"
            variant={viewMode === 'preview' ? 'default' : 'outline'}
            onClick={() => setViewMode('preview')}
            className="text-xs h-8 px-4 rounded-md"
          >
            Preview
          </Button>
          <Button
            size="sm"
            variant={viewMode === 'edit' ? 'default' : 'outline'}
            onClick={() => setViewMode('edit')}
            className="text-xs h-8 px-4 rounded-md"
          >
            Edit
          </Button>
        </div>
      </div>

      {/* Facebook Ad Preview */}
      <div className="max-w-md mx-auto bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
        {/* Profile Header */}
        <div className="p-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center">
              <span className="text-white font-bold text-sm">
                {businessName.charAt(0).toUpperCase()}
              </span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-sm text-gray-900">{businessName}</span>
                <Badge variant="outline" className="text-xs text-blue-600 border-blue-600 bg-blue-50">
                  Sponsored
                </Badge>
              </div>
              <div className="flex items-center gap-1 text-xs text-gray-500">
                <span>2h</span>
                <span>•</span>
                <div className="w-3 h-3 text-gray-400">🌍</div>
              </div>
            </div>
          </div>
          <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-gray-500 hover:bg-gray-100">
            <MoreHorizontal className="w-4 h-4" />
          </Button>
        </div>

        {/* Primary Text */}
        <div className="px-3 pb-3">
          <p className="text-sm text-gray-900 leading-relaxed">
            {adCopy.primary_text}
            {viewMode === 'edit' && (
              <Button
                size="sm"
                variant="ghost"
                onClick={() => copyToClipboard(adCopy.primary_text, "Primary text")}
                className="ml-2 h-5 w-5 p-0 inline-flex"
              >
                {copiedTexts.has(adCopy.primary_text) ? (
                  <Check className="w-3 h-3 text-green-600" />
                ) : (
                  <Copy className="w-3 h-3" />
                )}
              </Button>
            )}
          </p>
        </div>

        {/* Image/Video Placeholder */}
        <div className="bg-gray-100 h-48 flex items-center justify-center border-t border-b border-gray-100">
          <div className="text-center">
            <div className="w-12 h-12 bg-gray-300 rounded-lg flex items-center justify-center mx-auto mb-2">
              <div className="w-6 h-6 bg-gray-400 rounded"></div>
            </div>
            <p className="text-sm text-gray-500">Your ad image/video</p>
          </div>
        </div>

        {/* Headline */}
        <div className="p-3 pb-2">
          <h3 className="font-semibold text-gray-900 text-base leading-tight">
            {adCopy.headline}
            {viewMode === 'edit' && (
              <Button
                size="sm"
                variant="ghost"
                onClick={() => copyToClipboard(adCopy.headline, "Headline")}
                className="ml-2 h-5 w-5 p-0 inline-flex"
              >
                {copiedTexts.has(adCopy.headline) ? (
                  <Check className="w-3 h-3 text-green-600" />
                ) : (
                  <Copy className="w-3 h-3" />
                )}
              </Button>
            )}
          </h3>
        </div>

        {/* CTA Button */}
        <div className="px-3 pb-3">
          <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-md">
            {adCopy.cta}
            {viewMode === 'edit' && (
              <Button
                size="sm"
                variant="ghost"
                onClick={() => copyToClipboard(adCopy.cta, "Call to action")}
                className="ml-2 h-4 w-4 p-0 text-white hover:bg-blue-800"
              >
                {copiedTexts.has(adCopy.cta) ? (
                  <Check className="w-3 h-3" />
                ) : (
                  <Copy className="w-3 h-3" />
                )}
              </Button>
            )}
          </Button>
        </div>

        {/* Interaction Bar */}
        <div className="border-t border-gray-200 px-3 py-2">
          <div className="flex items-center justify-between text-gray-500">
            <div className="flex items-center gap-6">
              <Button variant="ghost" size="sm" className="h-8 text-gray-500 hover:text-gray-700 hover:bg-gray-50">
                <ThumbsUp className="w-4 h-4 mr-1" />
                <span className="text-sm">Like</span>
              </Button>
              <Button variant="ghost" size="sm" className="h-8 text-gray-500 hover:text-gray-700 hover:bg-gray-50">
                <MessageCircle className="w-4 h-4 mr-1" />
                <span className="text-sm">Comment</span>
              </Button>
              <Button variant="ghost" size="sm" className="h-8 text-gray-500 hover:text-gray-700 hover:bg-gray-50">
                <Share className="w-4 h-4 mr-1" />
                <span className="text-sm">Share</span>
              </Button>
            </div>
          </div>
        </div>

        {/* Edit Mode: Copy All Button */}
        {viewMode === 'edit' && (
          <div className="p-3 border-t bg-gray-50 flex gap-2">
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