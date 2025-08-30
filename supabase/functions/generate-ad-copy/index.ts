import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.56.1';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: req.headers.get('Authorization')! } } }
    );

    // Get user from auth header
    const { data: { user }, error: authError } = await supabaseClient.auth.getUser();
    if (authError || !user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const {
      businessName,
      service,
      location,
      offer,
      targetAudience,
      tone,
      language,
      framework
    } = await req.json();

    // Check user credits
    const { data: profile, error: profileError } = await supabaseClient
      .from('profiles')
      .select('credits')
      .eq('user_id', user.id)
      .single();

    if (profileError || !profile || profile.credits < 1) {
      return new Response(JSON.stringify({ error: 'Insufficient credits' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Construct OpenAI prompt
    const systemPrompt = `You are an expert ad copywriter specializing in local business advertising. CRITICAL: Always return ONLY valid JSON without any markdown formatting or code blocks. Do not wrap the JSON in \`\`\`json or any other formatting.

Create engaging, ${language} ad copies that resonate with local audiences. Use appropriate local slang, cultural references, and location-specific details when relevant.

Return the response as a JSON object with this exact structure:
{
  "Facebook": ["ad copy 1", "ad copy 2", "ad copy 3"],
  "Instagram": ["ad copy 1", "ad copy 2", "ad copy 3"],
  "Google Ads": ["ad copy 1", "ad copy 2", "ad copy 3"],
  "WhatsApp": ["ad copy 1", "ad copy 2", "ad copy 3"],
  "LinkedIn": ["ad copy 1", "ad copy 2", "ad copy 3"]
}

Each platform should have exactly 3 ad copy variants. Make sure each ad copy is optimized for the specific platform's format and audience behavior.`;

    let userPrompt = `Create ${language} ad copies for:

Business: ${businessName}
Service: ${service}
Location: ${location}
Target Audience: ${targetAudience}
Framework: ${framework}
Tone: ${tone}`;

    if (offer && offer.trim()) {
      userPrompt += `\nSpecial Offer: ${offer}`;
    }

    userPrompt += `

Instructions:
- Use ${framework} framework for structuring the ad copies
- Tone should be ${tone}
- Include location-specific references for ${location}
- Write in ${language} language
- Create platform-optimized content for Facebook, Instagram, Google Ads, WhatsApp, and LinkedIn
- Each platform should have 3 unique variants
- Make the ad copies engaging and action-oriented
- Include relevant local slang or cultural references where appropriate
- Ensure ad copies are compelling and drive action

Generate the ad copies now in the specified JSON format.`;

    // Check if OpenAI API key is available
    const openAIApiKey = Deno.env.get('OPENAI_API_KEY');
    console.log('OpenAI API Key status:', openAIApiKey ? 'Available' : 'Missing');
    
    if (!openAIApiKey) {
      console.error('OPENAI_API_KEY environment variable is not set');
      return new Response(JSON.stringify({ error: 'OpenAI API key not configured' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Call OpenAI API with improved model and parameters
    const openAIResponse = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openAIApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4.1-2025-04-14',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        max_completion_tokens: 2000,
      }),
    });

    if (!openAIResponse.ok) {
      const errorText = await openAIResponse.text();
      console.error('OpenAI API error:', errorText);
      console.error('Response status:', openAIResponse.status);
      return new Response(JSON.stringify({ error: 'Failed to generate ad copy' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const openAIData = await openAIResponse.json();
    console.log('OpenAI response received, choice count:', openAIData.choices?.length);
    
    if (!openAIData.choices || openAIData.choices.length === 0) {
      console.error('No choices in OpenAI response:', openAIData);
      return new Response(JSON.stringify({ error: 'Invalid response from OpenAI' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    let generatedContent = openAIData.choices[0].message.content;
    console.log('Raw OpenAI content preview:', generatedContent?.substring(0, 200));

    // Clean up the response - remove markdown formatting if present
    if (generatedContent.includes('```json')) {
      generatedContent = generatedContent.replace(/```json\s*/g, '').replace(/```\s*$/g, '');
    } else if (generatedContent.includes('```')) {
      generatedContent = generatedContent.replace(/```\s*/g, '');
    }

    // Trim whitespace
    generatedContent = generatedContent.trim();

    let adCopies;
    try {
      adCopies = JSON.parse(generatedContent);
      console.log('Successfully parsed ad copies, platforms:', Object.keys(adCopies));
    } catch (e) {
      console.error('Failed to parse OpenAI response after cleanup:');
      console.error('Cleaned content:', generatedContent);
      console.error('Parse error:', e.message);
      
      // Try to extract JSON from the content if it's embedded
      const jsonMatch = generatedContent.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        try {
          adCopies = JSON.parse(jsonMatch[0]);
          console.log('Successfully extracted and parsed JSON from response');
        } catch (secondError) {
          console.error('Failed to parse extracted JSON:', secondError.message);
          return new Response(JSON.stringify({ error: 'Failed to parse generated content' }), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }
      } else {
        return new Response(JSON.stringify({ error: 'Failed to parse generated content' }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
    }

    // Save to database and deduct credits
    const savePromises = [];
    
    for (const [platform, copies] of Object.entries(adCopies)) {
      for (const copy of copies as string[]) {
        savePromises.push(
          supabaseClient.from('ad_copies').insert({
            user_id: user.id,
            business_name: businessName,
            service: service,
            location: location,
            target_audience: targetAudience,
            platform: platform,
            tone: tone,
            language: language,
            framework: framework,
            special_offers: offer || null,
            generated_copy: copy,
          })
        );
      }
    }

    await Promise.all(savePromises);

    // Deduct credits
    await supabaseClient
      .from('profiles')
      .update({ credits: profile.credits - 1 })
      .eq('user_id', user.id);

    return new Response(JSON.stringify({ 
      success: true, 
      adCopies,
      remainingCredits: profile.credits - 1 
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error in generate-ad-copy function:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});