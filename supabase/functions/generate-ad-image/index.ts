import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const openAIApiKey = Deno.env.get('OPENAI_API_KEY');

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { adCopy, businessName, businessType, platform } = await req.json();

    if (!adCopy) {
      return new Response(
        JSON.stringify({ error: 'Ad copy is required' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    // Create a detailed prompt for DALL-E based on the ad copy
    let imagePrompt = '';
    
    if (platform === 'Facebook' && adCopy.headline && adCopy.primary_text) {
      imagePrompt = `Create a high-quality, professional advertisement image for ${businessName || 'a business'}. 
      The business is in the ${businessType || 'service'} industry. 
      The ad headline is: "${adCopy.headline}"
      The main message is: "${adCopy.primary_text}"
      
      Style: Modern, clean, and eye-catching. Perfect for social media advertising.
      Include relevant visual elements that represent the business and service.
      Use vibrant colors that attract attention.
      No text overlays - just the visual representation.
      Professional photography style with good lighting and composition.`;
    } else if (platform === 'WhatsApp' && adCopy.message_text) {
      imagePrompt = `Create a high-quality, professional advertisement image for ${businessName || adCopy.business_name || 'a business'}. 
      The business message is: "${adCopy.message_text}"
      
      Style: Modern, clean, and eye-catching. Perfect for WhatsApp business messaging.
      Include relevant visual elements that represent the business and service.
      Use warm, trustworthy colors.
      No text overlays - just the visual representation.
      Professional photography style with good lighting and composition.`;
    } else {
      // Fallback for any ad copy format
      const textContent = typeof adCopy === 'string' ? adCopy : JSON.stringify(adCopy);
      imagePrompt = `Create a high-quality, professional advertisement image for ${businessName || 'a business'}.
      Based on this content: "${textContent.substring(0, 500)}"
      
      Style: Modern, clean, and eye-catching. Perfect for digital advertising.
      Include relevant visual elements that represent the business.
      Use vibrant, professional colors.
      No text overlays - just the visual representation.
      Professional photography style with good lighting and composition.`;
    }

    console.log('Generating image with prompt:', imagePrompt);

    const response = await fetch('https://api.openai.com/v1/images/generations', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openAIApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-image-1',
        prompt: imagePrompt,
        n: 1,
        size: '1024x1024',
        quality: 'high',
        output_format: 'png',
        background: 'auto'
      }),
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error('OpenAI API error:', errorData);
      throw new Error(`OpenAI API error: ${response.status} - ${errorData}`);
    }

    const data = await response.json();
    console.log('Image generation response received');

    // gpt-image-1 returns base64 directly
    const imageData = data.data[0];
    
    return new Response(
      JSON.stringify({ 
        imageUrl: imageData.b64_json ? `data:image/png;base64,${imageData.b64_json}` : imageData.url,
        prompt: imagePrompt 
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );

  } catch (error) {
    console.error('Error in generate-ad-image function:', error);
    return new Response(
      JSON.stringify({ 
        error: 'Failed to generate image', 
        details: error.message 
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});