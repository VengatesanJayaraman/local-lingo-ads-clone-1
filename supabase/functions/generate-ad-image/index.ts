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

    // Create universal image prompt that works for all platforms
    let imagePrompt = '';
    
    // Check if we have Facebook ad copy structure
    if (adCopy.headline && adCopy.primary_text) {
      imagePrompt = `Generate a highly realistic Facebook advertisement image for ${businessName || 'a business'}, a ${service} business${location ? ` in ${location}` : ''}.

Use the following advertisement context:
- Headline: "${adCopy.headline}"
- Message: "${adCopy.primary_text}"
- Target Audience: ${targetAudience}
- Special Offer: ${offer || 'None'}

Image Requirements:
- Ultra-realistic, high-resolution photography style (like a DSLR professional shoot).
- Natural lighting, vibrant colors, and an authentic everyday${location ? ' Indian' : ''} atmosphere.
${location ? `- The setting must clearly reflect ${location}, with visual cues such as local shop design, regional clothing, street signs, or cultural elements.` : '- The setting must reflect an authentic local atmosphere with appropriate cultural elements.'}
- Include people who look like ${targetAudience} (e.g.,${location ? ' Indian college students, families, or working professionals' : ' local college students, families, or working professionals'}).
- Show them engaging with the ${service} naturally, in a friendly and relatable way.
${offer && offer !== 'None' ? `- Visually represent the ${offer} (e.g., if Buy 1 Get 1 Free, show two products served together or a celebratory vibe).` : ''}
- Mood and colors should align with the ad's tone: ${tone === 'casual' ? 'Friendly and Approachable' : tone === 'professional' ? 'Clean and Trustworthy' : 'Exciting and Energetic'}.
- Must look perfect for Facebook's ad format: eye-catching, scroll-stopping, yet professional.

Restrictions:
- Do NOT include artificial text overlays or banners in the image.
- Avoid Western-style stock models or foreign backdrops.
- People should look like real everyday locals${location ? ` in ${location}` : ''}.
- The final output must look like a genuine ad campaign photo for ${businessName || 'the business'}.`;

    } else if (adCopy.message_text) {
      imagePrompt = `Create a highly realistic, professional advertisement image for ${businessName || adCopy.business_name || 'a business'}, a ${service} business.

Business Message Context: "${adCopy.message_text}"
- Target Audience: ${targetAudience}
- Special Offer: ${offer}
- Location: ${location}
- Communication Tone: ${tone}

Visual Style:
- Ultra-realistic, high-resolution photography style (like DSLR ad shoot).
- Natural lighting, vibrant colors, authentic everyday atmosphere.
- Must feel like a real local photo, not stock or cartoonish.
- Perfect for both Facebook and WhatsApp advertising.

Scene Requirements:
- Show a real-life setting${location ? ` in ${location}, with visual cues of the region` : ' with authentic local atmosphere'}.
- Include people from the ${targetAudience} demographic naturally interacting with the ${service}.
- Show them engaging with the service authentically.
${location ? `- Subtle background details that make it feel rooted in ${location}.` : '- Authentic local business environment.'}
${offer ? `- Highlight the ${offer} visually in a natural way within the scene.` : ''}

Mood & Colors:
- ${tone === 'casual' ? 'Friendly and Approachable' : tone === 'professional' ? 'Clean and Trustworthy' : 'Exciting and Energetic'} based on tone.
- Warm, inviting colors that look great on social media.

Restrictions:
- No artificial text overlays in the image.
- Avoid Western-style stock models. People should look like everyday locals${location ? ` in ${location}` : ''}.
- Must look like a professionally shot ad campaign from a real local business.`;

    } else {
      // Fallback for other formats
      const textContent = typeof adCopy === 'string' ? adCopy : JSON.stringify(adCopy);
      imagePrompt = `Create a highly realistic, professional advertisement image for ${businessName || 'a business'}, a ${service} business.

Advertisement Context: "${textContent.substring(0, 300)}"
- Target Audience: ${targetAudience}
- Special Offer: ${offer}
- Location: ${location}
- Tone: ${tone}

Visual Style:
- Ultra-realistic, high-resolution photography style.
- Natural lighting, vibrant colors, authentic atmosphere.
- Perfect for social media advertising.

Scene Requirements:
- Show a real-life setting with people from the ${targetAudience} demographic.
- Authentic interaction with ${service}.
${location ? `- Local elements for ${location}.` : ''}
${offer ? `- Visual representation of: ${offer}.` : ''}

Mood & Colors:
- ${tone === 'casual' ? 'Friendly and Approachable' : tone === 'professional' ? 'Clean and Trustworthy' : 'Exciting and Energetic'}.

Restrictions:
- No text overlays.
- Authentic local business photography style.`;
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
        output_format: 'png'
      }),
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error('OpenAI API error:', errorData);
      throw new Error(`OpenAI API error: ${response.status} - ${errorData}`);
    }

    const data = await response.json();
    console.log('Image generation response received');

    // gpt-image-1 returns base64 data instead of URL
    const imageData = data.data[0];
    
    // Convert base64 to data URL for immediate use
    const base64Image = imageData.b64_json;
    const imageUrl = `data:image/png;base64,${base64Image}`;
    
    return new Response(
      JSON.stringify({ 
        imageUrl: imageUrl,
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