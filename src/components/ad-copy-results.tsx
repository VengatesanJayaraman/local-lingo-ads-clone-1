import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Copy, Check, Download, ArrowLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from "react-router-dom";

interface AdCopyResultsProps {
  adCopies: Record<string, string[]>;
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
    let exportText = "Generated Ad Copies\n\n";
    
    Object.entries(adCopies).forEach(([platform, copies]) => {
      exportText += `${platform.toUpperCase()}\n`;
      exportText += "=".repeat(platform.length + 10) + "\n\n";
      
      copies.forEach((copy, index) => {
        exportText += `${index + 1}. ${copy}\n\n`;
      });
      
      exportText += "\n";
    });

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

        <div className="grid gap-6">
          {Object.entries(adCopies).map(([platform, copies]) => (
            <Card key={platform} className="shadow-accent">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Badge variant="default">{platform}</Badge>
                  <span className="text-sm text-muted-foreground">
                    {copies.length} variants
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4">
                  {copies.map((copy, index) => (
                    <div
                      key={index}
                      className="p-4 bg-background rounded-lg border relative group"
                    >
                      <p className="text-sm leading-relaxed pr-12">{copy}</p>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={() => copyToClipboard(copy)}
                      >
                        {copiedTexts.has(copy) ? (
                          <Check className="w-4 h-4 text-green-600" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="mt-8 text-center">
          <Button
            onClick={() => navigate('/my-ad-copies')}
            className="bg-gradient-primary shadow-accent"
          >
            View All Saved Copies
          </Button>
        </div>
      </div>
    </section>
  );
}