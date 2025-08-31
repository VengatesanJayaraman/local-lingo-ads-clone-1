import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Sparkles, CreditCard, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useUserProfile } from "@/hooks/useUserProfile";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { AdCopyResults } from "./ad-copy-results";

const formSchema = z.object({
  businessName: z.string().min(1, "Business name is required"),
  service: z.string().min(1, "Service is required"),
  location: z.string().min(1, "Location is required"),
  offer: z.string().optional(),
  targetAudience: z.string().min(1, "Target audience is required"),
  tone: z.string().min(1, "Tone is required"),
  language: z.string().min(1, "Language is required"),
  framework: z.string().min(1, "Framework is required"),
  platforms: z.array(z.string()).min(1, "Please select at least one platform"),
});

export function AdGeneratorForm() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [generatedResults, setGeneratedResults] = useState<{
    adCopies: { 
      Facebook?: { headline: string; primary_text: string; cta: string };
      WhatsApp?: { message_text: string; business_name: string; phone_number: string; cta_text: string };
    };
    remainingCredits: number;
    originalInputs?: z.infer<typeof formSchema> & { adCopyId?: string };
  } | null>(null);
  const { toast } = useToast();
  const { profile, updateCredits } = useUserProfile();
  const { user, session } = useAuth();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      businessName: "",
      service: "",
      location: "",
      offer: "",
      targetAudience: "",
      tone: "friendly",
      language: "English",
      framework: "AIDA",
      platforms: ["Facebook"],
    },
  });
  

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    // Check if user is authenticated
    if (!user || !session) {
      toast({
        title: "Authentication Required",
        description: "Please log in to generate ad copy.",
        variant: "destructive",
      });
      return;
    }

    if (!profile || profile.credits < 1) {
      toast({
        title: "Insufficient Credits",
        description: "You need at least 1 credit to generate ad copy.",
        variant: "destructive",
      });
      return;
    }

    setIsGenerating(true);
    try {
      // Refresh session to ensure we have a valid token
      const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
      
      if (sessionError || !sessionData.session) {
        throw new Error("Session expired. Please log in again.");
      }

      console.log("User authenticated:", user.id);
      console.log("Session valid:", !!sessionData.session.access_token);

      const { data, error } = await supabase.functions.invoke('generate-ad-copy', {
        body: values,
      });

      if (error) {
        console.error("Edge function error:", error);
        throw error;
      }

      if (data.success) {
        setGeneratedResults({
          adCopies: data.adCopies,
          remainingCredits: data.remainingCredits,
          originalInputs: { ...values, adCopyId: data.adCopyId },
        });
        updateCredits(data.remainingCredits);
        toast({
          title: "Success!",
          description: "Ad copies generated successfully!",
        });
      } else {
        throw new Error(data.error || 'Failed to generate ad copy');
      }
    } catch (error: any) {
      console.error("Ad generation error:", error);
      
      // Handle specific authorization errors
      if (error.message?.includes("Missing authorization header") || 
          error.message?.includes("Unauthorized") ||
          error.code === 401) {
        toast({
          title: "Authentication Error",
          description: "Your session has expired. Please refresh the page and try again.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Error",
          description: error.message || "Failed to generate ad copy",
          variant: "destructive",
        });
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const handleRegenerate = async (inputs: z.infer<typeof formSchema>) => {
    if (!user || !session) {
      toast({
        title: "Authentication Required",
        description: "Please log in to regenerate ad copy.",
        variant: "destructive",
      });
      return;
    }

    if (!profile || profile.credits < 1) {
      toast({
        title: "Insufficient Credits",
        description: "You need at least 1 credit to regenerate ad copy.",
        variant: "destructive",
      });
      return;
    }

    setIsRegenerating(true);
    try {
      const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
      
      if (sessionError || !sessionData.session) {
        throw new Error("Session expired. Please log in again.");
      }

      const { data, error } = await supabase.functions.invoke('generate-ad-copy', {
        body: inputs,
      });

      if (error) {
        console.error("Edge function error:", error);
        throw error;
      }

      if (data.success) {
        setGeneratedResults({
          adCopies: data.adCopies,
          remainingCredits: data.remainingCredits,
          originalInputs: { ...inputs, adCopyId: data.adCopyId },
        });
        updateCredits(data.remainingCredits);
        toast({
          title: "Regenerated!",
          description: "New ad copies generated successfully!",
        });
      } else {
        throw new Error(data.error || 'Failed to regenerate ad copy');
      }
    } catch (error: any) {
      console.error("Ad regeneration error:", error);
      
      if (error.message?.includes("Missing authorization header") || 
          error.message?.includes("Unauthorized") ||
          error.code === 401) {
        toast({
          title: "Authentication Error",
          description: "Your session has expired. Please refresh the page and try again.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Error",
          description: error.message || "Failed to regenerate ad copy",
          variant: "destructive",
        });
      }
    } finally {
      setIsRegenerating(false);
    }
  };

  if (generatedResults && generatedResults.originalInputs) {
    return (
      <AdCopyResults
        adCopies={generatedResults.adCopies}
        remainingCredits={generatedResults.remainingCredits}
        originalInputs={generatedResults.originalInputs}
        onRegenerate={handleRegenerate}
        isRegenerating={isRegenerating}
      />
    );
  }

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
              Credits Available: {profile?.credits || 0}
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
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="businessName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Business Name</FormLabel>
                        <FormControl>
                          <Input placeholder="Your Business Name" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="service"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Service</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., Hair salon, Plumbing, Web design" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="location"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Location</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Mumbai, Koramangala Bangalore" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="offer"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Offer (Optional)</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., 20% off, Buy 1 Get 1 Free" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="targetAudience"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Target Audience</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="e.g., Young professionals aged 25-35, working mothers, college students"
                          rows={3}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="tone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Tone</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select tone" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="friendly">Friendly / Casual</SelectItem>
                            <SelectItem value="funny-local">Funny / Local Slang Heavy</SelectItem>
                            <SelectItem value="trendy">Trendy / Youthful</SelectItem>
                            <SelectItem value="professional">Professional / Trustworthy</SelectItem>
                            <SelectItem value="persuasive">Persuasive / Urgent</SelectItem>
                            <SelectItem value="emotional">Emotional / Heart-touching</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="language"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Language</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select language" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="English">English</SelectItem>
                            <SelectItem value="Tamil">Tamil</SelectItem>
                            <SelectItem value="Hindi">Hindi</SelectItem>
                            <SelectItem value="Hinglish">Hinglish (Hindi + English mix)</SelectItem>
                            <SelectItem value="Tanglish">Tanglish (Tamil + English mix)</SelectItem>
                            <SelectItem value="Telugu">Telugu</SelectItem>
                            <SelectItem value="Kannada">Kannada</SelectItem>
                            <SelectItem value="Malayalam">Malayalam</SelectItem>
                            <SelectItem value="Bengali">Bengali</SelectItem>
                            <SelectItem value="Marathi">Marathi</SelectItem>
                            <SelectItem value="Gujarati">Gujarati</SelectItem>
                            <SelectItem value="Punjabi">Punjabi</SelectItem>
                            <SelectItem value="Auto-detect">Auto-detect (AI decides based on location + target audience)</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="framework"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Marketing Framework</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select framework" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="AIDA">AIDA (Attention, Interest, Desire, Action)</SelectItem>
                          <SelectItem value="PAS">PAS (Problem, Agitation, Solution)</SelectItem>
                          <SelectItem value="FOMO">FOMO (Fear of Missing Out)</SelectItem>
                          <SelectItem value="Benefits">Benefits-focused</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="platforms"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Choose Platforms</FormLabel>
                      <FormControl>
                        <div className="flex gap-4">
                          <div className="flex items-center space-x-2">
                            <Checkbox
                              id="facebook"
                              checked={field.value?.includes("Facebook")}
                              onCheckedChange={(checked) => {
                                const current = field.value || [];
                                if (checked) {
                                  field.onChange([...current, "Facebook"]);
                                } else {
                                  field.onChange(current.filter(p => p !== "Facebook"));
                                }
                              }}
                            />
                            <Label htmlFor="facebook">Facebook</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Checkbox
                              id="whatsapp"
                              checked={field.value?.includes("WhatsApp")}
                              onCheckedChange={(checked) => {
                                const current = field.value || [];
                                if (checked) {
                                  field.onChange([...current, "WhatsApp"]);
                                } else {
                                  field.onChange(current.filter(p => p !== "WhatsApp"));
                                }
                              }}
                            />
                            <Label htmlFor="whatsapp">WhatsApp</Label>
                          </div>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />


                <Button 
                  type="submit"
                  className="w-full bg-gradient-primary shadow-accent text-lg py-6"
                  size="lg"
                  disabled={isGenerating || !profile || profile.credits < 1}
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    "Generate Ad Copy (1 Credit)"
                  )}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}