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
    const { 
      adCopy, 
      businessName, 
      businessType, 
      platform,
      originalInputs 
    } = await req.json();

    if (!adCopy) {
      return new Response(
        JSON.stringify({ error: 'Ad copy is required' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    // Extract enhanced context from originalInputs
    const {
      service = businessType,
      targetAudience = 'general audience',
      offer = '',
      location = '',
      tone = 'professional',
      language = 'English'
    } = originalInputs || {};

    // Create enhanced prompts based on platform and user context
    let imagePrompt = '';
    
    if (platform === 'Facebook' && adCopy.headline && adCopy.primary_text) {
      imagePrompt = `Create a highly realistic, professional Facebook advertisement image for ${businessName || 'a business'}, a ${service} business${location ? ` in ${location}` : ''}.

Advertisement Context:
- Headline: "${adCopy.headline}"
- Message: "${adCopy.primary_text}"
- Target Audience: ${targetAudience}
- Special Offer: ${offer || 'None'}

Visual Style:
- Ultra-realistic, high-resolution photography style (like DSLR ad shoot).
- Natural lighting, vibrant colors, authentic everyday atmosphere.
- Must feel like a real local photo, not stock or cartoonish.

Scene Requirements:
- Show a real-life setting${location ? ` in ${location}, with visual cues of the region (e.g., local shop design, street signs, cultural elements)` : ' with authentic local atmosphere'}.
- Include people from the ${targetAudience} demographic naturally interacting with the ${service}.
- Show them engaging with the service authentically (e.g., enjoying products, using services naturally).
${location ? `- Subtle background details that make it feel rooted in ${location} (e.g., local storefronts, regional clothing, cultural elements).` : '- Authentic local business environment with genuine cultural elements.'}
${offer ? `- Highlight the ${offer} visually in a natural way within the scene.` : ''}

Mood & Colors:
- ${tone === 'casual' ? 'Friendly and Approachable' : tone === 'professional' ? 'Clean and Trustworthy' : 'Exciting and Energetic'} based on tone.
- Warm, inviting colors that look great on social media.
- Composition perfect for Facebook ad format.

Restrictions:
- No artificial text overlays in the image.
- Avoid Western-style stock models. People should look like everyday locals${location ? ` in ${location}` : ''}.
- Must look like a professionally shot ad campaign from a real local business.`;

    } else if (platform === 'WhatsApp' && adCopy.message_text) {
      imagePrompt = `Create a high-quality, professional WhatsApp business image for ${businessName || adCopy.business_name || 'a business'}.

Business Message: "${adCopy.message_text}"
- Service: ${service}
- Target Audience: ${targetAudience}
- Special Offer: ${offer}
- Location: ${location}
- Communication Tone: ${tone}

Visual Requirements:
- Style: Trustworthy, personal, and professional for WhatsApp business
- Mood: ${tone === 'casual' ? 'Friendly and conversational' : tone === 'professional' ? 'Reliable and trustworthy' : 'Approachable yet dynamic'}
- Colors: ${tone === 'casual' ? 'Soft and warm' : tone === 'professional' ? 'Clean and professional' : 'Balanced and inviting'}
- Include visual elements representing ${service}
- Appeal to ${targetAudience} demographic
${offer ? `- Subtle visual representation of: ${offer}` : ''}
${location ? `- Include cultural/regional appropriateness for ${location}` : ''}
- Perfect for WhatsApp business messaging
- No text overlays - just visual representation
- Professional photography with natural lighting`;

    } else {
      // Enhanced fallback for any ad copy format
      const textContent = typeof adCopy === 'string' ? adCopy : JSON.stringify(adCopy);
      imagePrompt = `Create a high-quality, professional advertisement image for ${businessName || 'a business'}.

Context:
- Business: ${service} industry
- Target Audience: ${targetAudience}
- Special Offer: ${offer}
- Location: ${location}
- Tone: ${tone}
- Ad Content: "${textContent.substring(0, 300)}"

Visual Requirements:
- Style: Modern, professional, and platform-appropriate
- Mood: ${tone === 'casual' ? 'Approachable and friendly' : tone === 'professional' ? 'Clean and trustworthy' : 'Dynamic and engaging'}
- Include industry-specific visual elements for ${service}
- Appeal to ${targetAudience}
${offer ? `- Visual representation of offer: ${offer}` : ''}
${location ? `- Appropriate for ${location} market` : ''}
- No text overlays - pure visual communication
- Professional photography style with excellent composition`;
    }

    console.log('Generating image with prompt:', imagePrompt);

    const response = await fetch('https://api.openai.com/v1/images/generations', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openAIApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'dall-e-3',
        prompt: imagePrompt,
        n: 1,
        size: '1024x1024',
        quality: 'hd',
        response_format: 'url'
      }),
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error('OpenAI API error:', errorData);
      throw new Error(`OpenAI API error: ${response.status} - ${errorData}`);
    }

    const data = await response.json();
    console.log('Image generation response received');

    // DALL-E 3 returns URL directly
    const imageData = data.data[0];
    
    return new Response(
      JSON.stringify({ 
        imageUrl: imageData.url,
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