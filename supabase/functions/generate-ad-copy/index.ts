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
      businessType,
      offer,
      festivalMode,
      targetAudience,
      city,
      locality,
      selectedPlatforms,
      variants,
      tone,
      age,
      gender,
      painpoint,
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
    const prompt = `You are an AI ad copywriter. 
Generate ${variants} unique ad copies for a ${businessType} business named ${businessName}, 
located in ${locality}, ${city}.

Offer: ${offer || 'No special offer'}
Festival Mode: ${festivalMode}
Target Audience: Age ${age}, Gender ${gender}, Painpoint: ${painpoint}
Framework: ${framework}
Platforms: ${selectedPlatforms.join(', ')}
Tone: ${tone}

Use local slang and cultural flavor suitable for ${locality}, ${city}.
Group outputs by platform (${selectedPlatforms.join(', ')}).

Return the response as a JSON object with this structure:
{
  "platform_name": [
    "ad copy 1",
    "ad copy 2",
    "ad copy 3"
  ]
}

Make each ad copy engaging, locally relevant, and optimized for the specific platform.`;

    // Call OpenAI API
    const openAIResponse = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${Deno.env.get('OPENAI_API_KEY')}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: 'You are an expert ad copywriter. Always return valid JSON.' },
          { role: 'user', content: prompt }
        ],
        max_tokens: 2000,
        temperature: 0.8,
      }),
    });

    if (!openAIResponse.ok) {
      console.error('OpenAI API error:', await openAIResponse.text());
      return new Response(JSON.stringify({ error: 'Failed to generate ad copy' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const openAIData = await openAIResponse.json();
    const generatedContent = openAIData.choices[0].message.content;

    let adCopies;
    try {
      adCopies = JSON.parse(generatedContent);
    } catch (e) {
      console.error('Failed to parse OpenAI response:', generatedContent);
      return new Response(JSON.stringify({ error: 'Failed to parse generated content' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Save to database and deduct credits
    const savePromises = [];
    
    for (const [platform, copies] of Object.entries(adCopies)) {
      for (const copy of copies as string[]) {
        savePromises.push(
          supabaseClient.from('ad_copies').insert({
            user_id: user.id,
            business_name: businessName,
            business_type: businessType,
            target_audience: targetAudience,
            platform: platform,
            tone: tone,
            special_offers: offer,
            generated_copy: copy,
            city: city,
            locality: locality,
            festival_mode: festivalMode,
            framework: framework,
            age: age,
            gender: gender,
            painpoint: painpoint,
            num_variants: parseInt(variants),
            platforms: selectedPlatforms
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