import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Copy, Check, Phone, MessageCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface WhatsAppAd {
  message_text: string;
  business_name: string;
  phone_number: string;
  cta_text: string;
}

interface WhatsAppAdPreviewProps {
  adCopy: WhatsAppAd;
  businessName?: string;
}

export function WhatsAppAdPreview({ adCopy, businessName }: WhatsAppAdPreviewProps) {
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
    const completeAd = `Business: ${adCopy.business_name}
Phone: ${adCopy.phone_number}

${adCopy.message_text}

${adCopy.cta_text}`;
    
    copyToClipboard(completeAd, "Complete WhatsApp ad");
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <MessageCircle className="w-5 h-5 text-green-600" />
          <h3 className="text-lg font-semibold">WhatsApp Preview</h3>
        </div>
        <div className="flex gap-2">
          <Button
            variant={viewMode === 'preview' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('preview')}
          >
            Preview
          </Button>
          <Button
            variant={viewMode === 'edit' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('edit')}
          >
            Edit Mode
          </Button>
        </div>
      </div>

      <Card className="max-w-sm mx-auto">
        <CardContent className="p-0">
          {/* WhatsApp Chat Interface */}
          <div className="bg-green-500 text-white p-3 rounded-t-lg">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                <span className="text-xs font-semibold">
                  {(businessName || adCopy.business_name).charAt(0).toUpperCase()}
                </span>
              </div>
              <div>
                <div className="font-semibold text-sm flex items-center gap-1">
                  {businessName || adCopy.business_name}
                  {viewMode === 'edit' && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => copyToClipboard(adCopy.business_name, "Business name")}
                      className="h-4 w-4 p-0 text-white hover:bg-white/20"
                    >
                      {copiedTexts.has(adCopy.business_name) ? (
                        <Check className="w-3 h-3" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                    </Button>
                  )}
                </div>
                <div className="text-xs opacity-90 flex items-center gap-1">
                  <Phone className="w-3 h-3" />
                  {adCopy.phone_number}
                  {viewMode === 'edit' && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => copyToClipboard(adCopy.phone_number, "Phone number")}
                      className="h-4 w-4 p-0 text-white hover:bg-white/20"
                    >
                      {copiedTexts.has(adCopy.phone_number) ? (
                        <Check className="w-3 h-3" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Chat Messages */}
          <div className="bg-gray-100 p-4 space-y-3 min-h-[200px]">
            {/* Business Message */}
            <div className="flex justify-end">
              <div className="bg-green-500 text-white p-3 rounded-lg max-w-[80%] relative">
                <p className="text-sm whitespace-pre-wrap">
                  {adCopy.message_text}
                </p>
                {viewMode === 'edit' && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => copyToClipboard(adCopy.message_text, "Message text")}
                    className="absolute -top-2 -right-2 h-6 w-6 p-0 bg-white text-green-600 hover:bg-gray-100"
                  >
                    {copiedTexts.has(adCopy.message_text) ? (
                      <Check className="w-3 h-3" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                  </Button>
                )}
                <div className="text-xs opacity-75 mt-1">
                  {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            </div>

            {/* CTA Button Message */}
            <div className="flex justify-end">
              <div className="bg-blue-500 text-white p-3 rounded-lg max-w-[80%] relative">
                <div className="flex items-center gap-2">
                  <MessageCircle className="w-4 h-4" />
                  <span className="text-sm font-medium">
                    {adCopy.cta_text}
                  </span>
                </div>
                {viewMode === 'edit' && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => copyToClipboard(adCopy.cta_text, "CTA text")}
                    className="absolute -top-2 -right-2 h-6 w-6 p-0 bg-white text-blue-600 hover:bg-gray-100"
                  >
                    {copiedTexts.has(adCopy.cta_text) ? (
                      <Check className="w-3 h-3" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                  </Button>
                )}
                <div className="text-xs opacity-75 mt-1">
                  {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            </div>
          </div>

          {/* WhatsApp Input Area */}
          <div className="bg-gray-200 p-3 rounded-b-lg">
            <div className="bg-white rounded-full px-4 py-2 flex items-center gap-2">
              <span className="text-gray-500 text-sm">Type a message...</span>
              <div className="ml-auto">
                <MessageCircle className="w-5 h-5 text-gray-400" />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {viewMode === 'edit' && (
        <div className="text-center">
          <Button onClick={copyCompleteAd} className="bg-green-600 hover:bg-green-700">
            <Copy className="w-4 h-4 mr-2" />
            Copy All WhatsApp Content
          </Button>
        </div>
      )}
    </div>
  );
}