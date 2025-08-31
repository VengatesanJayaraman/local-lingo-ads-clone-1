import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface GenerateImageParams {
  adCopy: any;
  businessName?: string;
  businessType?: string;
  platform: string;
  originalInputs?: any;
}

interface ImageGenerationResult {
  imageUrl: string;
  prompt: string;
}

export const useImageGeneration = () => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImages, setGeneratedImages] = useState<Record<string, string>>({});
  const { toast } = useToast();

  const generateImage = async (params: GenerateImageParams): Promise<ImageGenerationResult | null> => {
    setIsGenerating(true);
    
    try {
      const { data, error } = await supabase.functions.invoke('generate-ad-image', {
        body: {
          adCopy: params.adCopy,
          businessName: params.businessName,
          businessType: params.businessType,
          platform: params.platform,
          originalInputs: params.originalInputs
        }
      });

      if (error) {
        console.error('Error generating image:', error);
        toast({
          title: "Error",
          description: "Failed to generate image. Please try again.",
          variant: "destructive",
        });
        return null;
      }

      if (data?.imageUrl) {
        // Store the generated image URL
        const key = `${params.platform}-${Date.now()}`;
        setGeneratedImages(prev => ({
          ...prev,
          [key]: data.imageUrl
        }));

        toast({
          title: "Success!",
          description: "Image generated successfully",
        });

        return {
          imageUrl: data.imageUrl,
          prompt: data.prompt
        };
      }

      return null;
    } catch (error) {
      console.error('Error generating image:', error);
      toast({
        title: "Error",
        description: "Failed to generate image. Please try again.",
        variant: "destructive",
      });
      return null;
    } finally {
      setIsGenerating(false);
    }
  };

  return {
    generateImage,
    isGenerating,
    generatedImages
  };
};