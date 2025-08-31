import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Copy, Check, MoreHorizontal, ThumbsUp, MessageCircle, Share, Facebook, Download } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { downloadImage } from "@/utils/downloadImage";

interface FacebookAd {
  headline: string;
  primary_text: string;
  cta: string;
}

interface FacebookAdPreviewProps {
  adCopy: FacebookAd;
  businessName?: string;
  imageUrl?: string;
}

export function FacebookAdPreview({ adCopy, businessName = "Your Business", imageUrl }: FacebookAdPreviewProps) {
  const [copiedTexts, setCopiedTexts] = useState<Set<string>>(new Set());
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

  const handleDownloadImage = async () => {
    if (!imageUrl) return;
    
    try {
      await downloadImage(imageUrl, `${businessName}-facebook-ad-image`);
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
  };

  return (
    <div className="space-y-4">
      {/* Title Section */}
      <div className="flex items-center gap-2">
        <Facebook className="w-5 h-5 text-blue-600" />
        <h3 className="text-lg font-semibold">Facebook Ad Preview</h3>
      </div>

      {/* Facebook Ad Preview */}
      <div className="max-w-md bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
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
          </p>
        </div>

        {/* Image/Video */}
        <div className="bg-gray-100 h-48 flex items-center justify-center border-t border-b border-gray-100 relative">
          {imageUrl ? (
            <>
              <img 
                src={imageUrl} 
                alt="Facebook ad image"
                className="w-full h-48 object-cover"
              />
              <Button
                size="sm"
                variant="secondary"
                onClick={handleDownloadImage}
                className="absolute top-2 right-2 h-8 w-8 p-0 bg-black/50 hover:bg-black/70 text-white border-0"
              >
                <Download className="w-4 h-4" />
              </Button>
            </>
          ) : (
            <div className="text-center">
              <div className="w-12 h-12 bg-gray-300 rounded-lg flex items-center justify-center mx-auto mb-2">
                <div className="w-6 h-6 bg-gray-400 rounded"></div>
              </div>
              <p className="text-sm text-gray-500">Your ad image/video</p>
            </div>
          )}
        </div>

        {/* Headline */}
        <div className="p-3 pb-2">
          <h3 className="font-semibold text-gray-900 text-base leading-tight">
            {adCopy.headline}
          </h3>
        </div>

        {/* CTA Button */}
        <div className="px-3 pb-3">
          <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-md">
            {adCopy.cta}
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

      </div>
    </div>
  );
}