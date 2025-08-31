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
      {/* Title Section */}
      <div className="flex items-center gap-2">
        <MessageCircle className="w-5 h-5 text-green-600" />
        <h3 className="text-lg font-semibold">WhatsApp Preview</h3>
      </div>

      <Card className="max-w-sm">
        <CardContent className="p-0">
          {/* Chat Interface */}
          <div className="bg-green-500 text-white p-3 rounded-t-lg">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                <span className="text-xs font-semibold">
                  {(businessName || adCopy.business_name).charAt(0).toUpperCase()}
                </span>
              </div>
               <div>
                 <div className="font-semibold text-sm">
                   {businessName || adCopy.business_name}
                 </div>
                 <div className="text-xs opacity-90 flex items-center gap-1">
                   <Phone className="w-3 h-3" />
                   {adCopy.phone_number}
                 </div>
              </div>
            </div>
          </div>

          {/* Chat Messages */}
          <div className="bg-gray-100 p-4 space-y-3 min-h-[200px]">
             {/* Business Message */}
             <div className="flex justify-end">
               <div className="bg-green-500 text-white p-3 rounded-lg max-w-[80%]">
                 <p className="text-sm whitespace-pre-wrap">
                   {adCopy.message_text}
                 </p>
                 <div className="text-xs opacity-75 mt-1">
                   {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                 </div>
               </div>
             </div>

             {/* CTA Button Message */}
             <div className="flex justify-end">
               <div className="bg-blue-500 text-white p-3 rounded-lg max-w-[80%]">
                 <div className="flex items-center gap-2">
                   <MessageCircle className="w-4 h-4" />
                   <span className="text-sm font-medium">
                     {adCopy.cta_text}
                   </span>
                 </div>
                 <div className="text-xs opacity-75 mt-1">
                   {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                 </div>
               </div>
             </div>
          </div>

          {/* Input Area */}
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

    </div>
  );
}