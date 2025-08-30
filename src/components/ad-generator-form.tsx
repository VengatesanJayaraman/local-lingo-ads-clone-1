import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Sparkles, CreditCard } from "lucide-react";

export function AdGeneratorForm() {
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([]);
  const [variants, setVariants] = useState("3");
  
  const platforms = [
    { id: "facebook", label: "Facebook" },
    { id: "instagram", label: "Instagram" },
    { id: "linkedin", label: "LinkedIn" },
    { id: "google-ads", label: "Google Ads" },
    { id: "whatsapp", label: "WhatsApp" },
    { id: "youtube", label: "YouTube" }
  ];

  const handlePlatformChange = (platformId: string, checked: boolean) => {
    if (checked) {
      setSelectedPlatforms(prev => [...prev, platformId]);
    } else {
      setSelectedPlatforms(prev => prev.filter(id => id !== platformId));
    }
  };

  return (
    <section className="py-16 px-6 bg-secondary/30">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">Generate Your Ad Copy</h2>
          <p className="text-muted-foreground">
            Fill in the details below and let AI create compelling local ad copy for your business
          </p>
          <div className="flex items-center justify-center mt-4">
            <Badge variant="secondary" className="flex items-center gap-2">
              <CreditCard className="w-4 h-4" />
              Credits Available: 20
            </Badge>
          </div>
        </div>

        <Card className="shadow-accent">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary" />
              Business & Audience Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="business-name">Business Name</Label>
                <Input id="business-name" placeholder="Your Business Name" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="business-type">Business Type</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select business type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="restaurant">Restaurant</SelectItem>
                    <SelectItem value="retail">Retail Store</SelectItem>
                    <SelectItem value="service">Service Business</SelectItem>
                    <SelectItem value="healthcare">Healthcare</SelectItem>
                    <SelectItem value="education">Education</SelectItem>
                    <SelectItem value="real-estate">Real Estate</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="offer">Special Offer (Optional)</Label>
              <Input id="offer" placeholder="e.g., 20% off, Buy 1 Get 1 Free" />
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="festival-mode">Festival Mode</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select festival mode" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="normal">Normal</SelectItem>
                    <SelectItem value="diwali">Diwali</SelectItem>
                    <SelectItem value="eid">Eid</SelectItem>
                    <SelectItem value="pongal">Pongal</SelectItem>
                    <SelectItem value="holi">Holi</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="tone">Tone</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select tone" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="tapori">Tapori</SelectItem>
                    <SelectItem value="polite">Polite</SelectItem>
                    <SelectItem value="funny">Funny</SelectItem>
                    <SelectItem value="professional">Professional</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="target-audience">Target Audience</Label>
              <Textarea 
                id="target-audience" 
                placeholder="e.g., Young professionals aged 25-35, working mothers, college students"
                rows={3}
              />
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="city">City</Label>
                <Input id="city" placeholder="e.g., Mumbai, Delhi, Bangalore" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="locality">Locality</Label>
                <Input id="locality" placeholder="e.g., Andheri, CP, Koramangala" />
              </div>
            </div>

            <div className="space-y-4">
              <Label>Target Platforms</Label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {platforms.map((platform) => (
                  <div key={platform.id} className="flex items-center space-x-2">
                    <Checkbox
                      id={platform.id}
                      checked={selectedPlatforms.includes(platform.id)}
                      onCheckedChange={(checked) => 
                        handlePlatformChange(platform.id, checked as boolean)
                      }
                    />
                    <Label htmlFor={platform.id} className="text-sm">
                      {platform.label}
                    </Label>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="variants">Number of Variants</Label>
              <Select value={variants} onValueChange={setVariants}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="3">3 variants</SelectItem>
                  <SelectItem value="4">4 variants</SelectItem>
                  <SelectItem value="5">5 variants</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button 
              className="w-full bg-gradient-primary shadow-accent text-lg py-6"
              size="lg"
            >
              Generate Ad Copy (1 Credit)
            </Button>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}