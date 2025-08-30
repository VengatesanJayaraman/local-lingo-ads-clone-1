import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Sparkles, Globe, Target, Zap } from "lucide-react";

export function HeroSection() {
  return (
    <section className="relative py-20 px-6 overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-hero opacity-5" />
      
      <div className="max-w-7xl mx-auto text-center relative">
        <div className="inline-flex items-center px-4 py-2 rounded-full border bg-secondary/50 mb-8">
          <Sparkles className="w-4 h-4 mr-2 text-primary" />
          <span className="text-sm font-medium">AI-Powered Local Ad Copy Generator</span>
        </div>
        
        <h1 className="text-4xl md:text-6xl font-bold mb-6 bg-gradient-hero bg-clip-text text-transparent">
          Create Hyper-Local Ad Copy
          <br />
          That Actually Converts
        </h1>
        
        <p className="text-xl text-muted-foreground mb-8 max-w-3xl mx-auto">
          Generate culturally-aware advertising copy for Indian markets. 
          Perfect Hindi slang, festival-ready content, and local context that speaks to your audience.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
          <Button size="lg" className="bg-gradient-primary shadow-accent text-lg px-8 py-6">
            Start Creating Free
          </Button>
          <Button size="lg" variant="outline" className="text-lg px-8 py-6">
            See Examples
          </Button>
        </div>
        
        {/* Features grid */}
        <div className="grid md:grid-cols-3 gap-8 mt-16">
          <Card className="border-0 shadow-soft">
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-gradient-primary rounded-lg flex items-center justify-center mx-auto mb-4">
                <Globe className="w-6 h-6 text-white" />
              </div>
              <h3 className="font-semibold mb-2">Local Language Support</h3>
              <p className="text-muted-foreground text-sm">
                Tapori, Polite, Funny - choose the tone that fits your brand and audience
              </p>
            </CardContent>
          </Card>
          
          <Card className="border-0 shadow-soft">
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-gradient-secondary rounded-lg flex items-center justify-center mx-auto mb-4">
                <Target className="w-6 h-6 text-white" />
              </div>
              <h3 className="font-semibold mb-2">Festival-Ready</h3>
              <p className="text-muted-foreground text-sm">
                Diwali, Eid, Pongal modes for seasonal campaigns that resonate
              </p>
            </CardContent>
          </Card>
          
          <Card className="border-0 shadow-soft">
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-gradient-primary rounded-lg flex items-center justify-center mx-auto mb-4">
                <Zap className="w-6 h-6 text-white" />
              </div>
              <h3 className="font-semibold mb-2">Multi-Platform Ready</h3>
              <p className="text-muted-foreground text-sm">
                Facebook, Instagram, Google Ads, WhatsApp - optimized for each platform
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}