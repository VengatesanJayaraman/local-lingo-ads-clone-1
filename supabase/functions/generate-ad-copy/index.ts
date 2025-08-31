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
      framework,
      platforms
    } = await req.json();

    // Set business type based on service or use default
    const businessType = service || 'General';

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

    // Handle auto-detect language based on location and target audience
    let detectedLanguage = language;
    if (language === 'Auto-detect') {
      const locationLower = location.toLowerCase();
      const audienceLower = targetAudience.toLowerCase();
      
      // Location-based detection
      if (locationLower.includes('chennai') || locationLower.includes('tamil nadu') || 
          locationLower.includes('coimbatore') || locationLower.includes('madurai')) {
        detectedLanguage = 'Tanglish';
      } else if (locationLower.includes('mumbai') || locationLower.includes('pune') || 
                 locationLower.includes('maharashtra') || locationLower.includes('delhi') || 
                 locationLower.includes('gurgaon') || locationLower.includes('noida')) {
        detectedLanguage = 'Hinglish';
      } else if (locationLower.includes('bangalore') || locationLower.includes('bengaluru') || 
                 locationLower.includes('karnataka') || locationLower.includes('mysore')) {
        detectedLanguage = 'English';
      } else if (locationLower.includes('hyderabad') || locationLower.includes('telangana') || 
                 locationLower.includes('vijayawada')) {
        detectedLanguage = 'Telugu';
      } else if (locationLower.includes('kochi') || locationLower.includes('kerala') || 
                 locationLower.includes('thiruvananthapuram')) {
        detectedLanguage = 'Malayalam';
      } else if (locationLower.includes('kolkata') || locationLower.includes('west bengal')) {
        detectedLanguage = 'Bengali';
      } else if (locationLower.includes('ahmedabad') || locationLower.includes('gujarat') || 
                 locationLower.includes('surat')) {
        detectedLanguage = 'Gujarati';
      } else if (locationLower.includes('chandigarh') || locationLower.includes('punjab') || 
                 locationLower.includes('amritsar')) {
        detectedLanguage = 'Punjabi';
      } else if (locationLower.includes('jaipur') || locationLower.includes('rajasthan') || 
                 audienceLower.includes('hindi')) {
        detectedLanguage = 'Hinglish';
      } else {
        // Default to English for metros or unclear locations
        detectedLanguage = 'English';
      }
      
      console.log(`Auto-detected language: ${detectedLanguage} for location: ${location}`);
    }

    // Build response structure based on selected platforms
    const responseStructure = {};
    const platformRules = [];

    if (platforms.includes('Facebook')) {
      responseStructure['Facebook'] = {
        headline: "text",
        primary_text: "text", 
        cta: "text"
      };
      platformRules.push(`- Facebook: 
  - "headline" must be short (25–40 characters), catchy, and hook the audience.
  - "primary_text" should be 1–3 sentences, persuasive, engaging, and can include local slang or emojis if appropriate.
  - "cta" must be short, action-oriented, and fit Facebook CTA styles (e.g., Visit Us Today, Call Now, Order Online).`);
    }

    if (platforms.includes('WhatsApp')) {
      responseStructure['WhatsApp'] = {
        message_text: "text",
        business_name: "text",
        phone_number: "text",
        cta_text: "text"
      };
      platformRules.push(`- WhatsApp:
  - "message_text" should be conversational, personal, and under 160 characters, like a direct message to a friend.
  - "business_name" should be the business name exactly as provided.
  - "phone_number" should be a realistic local phone number (format: +91-XXXXXXXXXX).
  - "cta_text" should be casual and action-oriented (e.g., "Message us now", "Call today", "Book appointment").`);
    }

    // Construct OpenAI prompt
    const systemPrompt = `You are an expert ad copywriter specializing in hyper-local advertising for small Indian businesses. 

CRITICAL:
- Always return ONLY valid JSON without any markdown formatting or code blocks. 
- Do not wrap the JSON in \`\`\`json or any other formatting. 
- The JSON must strictly follow the given structure. 

Create engaging, ${detectedLanguage} ad copy for the selected platforms that resonates with local audiences. 
Use appropriate local slang, cultural references, and location-specific details when relevant. 
Optimize the ad copy for each platform's format and audience behavior.

${detectedLanguage === 'Hinglish' ? 'Use a natural mix of Hindi and English words that urban Indians commonly use.' : ''}
${detectedLanguage === 'Tanglish' ? 'Use a natural mix of Tamil and English words that urban Tamil speakers commonly use.' : ''}

Return the response as a JSON object with this exact structure:
${JSON.stringify(responseStructure, null, 2)}

Platform-specific rules:
${platformRules.join('\n')}`;

    // Get tone-specific instructions
    const getToneInstructions = (tone: string) => {
      switch (tone) {
        case 'friendly':
          return 'conversational, approachable, warm, like talking to a friend. Use everyday language and make it relatable.';
        case 'funny-local':
          return 'humorous with heavy local slang and colloquialisms. Include witty wordplay, local expressions, and culturally relevant humor.';
        case 'trendy':
          return 'modern, hip, youthful. Use current trends, contemporary language, and appeal to younger demographics.';
        case 'professional':
          return 'authoritative, credible, trustworthy. Build confidence and expertise while maintaining professionalism.';
        case 'persuasive':
          return 'direct, action-oriented, urgent. Create compelling calls-to-action and sense of urgency without being pushy.';
        case 'emotional':
          return 'heart-touching, emotionally connecting. Evoke feelings, create emotional resonance, and connect on a personal level.';
        default:
          return 'engaging and appropriate for the target audience.';
      }
    };

    let userPrompt = `Create ${detectedLanguage} ad copy for the following platforms: ${platforms.join(', ')}

Business: ${businessName}
Service: ${service}
Location: ${location}
Target Audience: ${targetAudience}
Tone Style: ${tone}`;

    if (offer && offer.trim()) {
      userPrompt += `\nSpecial Offer: ${offer}`;
    }

    userPrompt += `

Instructions:
- Tone should be ${getToneInstructions(tone)}
- Include location-specific references for ${location}.
- Write in ${detectedLanguage} language.
- Optimize for each platform's audience engagement style.
- Ensure the ad copy is engaging, action-oriented, and drives conversions.
- For WhatsApp, generate a realistic local phone number for the business.
- Always return the response strictly in the specified JSON format without extra text.`;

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
    console.log('Selected platforms for this request:', platforms);
    console.log('Raw OpenAI content (full):', generatedContent);

    // Clean up the response - remove markdown formatting if present
    if (generatedContent.includes('```json')) {
      generatedContent = generatedContent.replace(/```json\s*/g, '').replace(/```\s*$/g, '');
    } else if (generatedContent.includes('```')) {
      generatedContent = generatedContent.replace(/```\s*/g, '');
    }

    // Trim whitespace
    generatedContent = generatedContent.trim();
    console.log('Cleaned content:', generatedContent);

    let adCopies;
    try {
      adCopies = JSON.parse(generatedContent);
      console.log('Successfully parsed ad copies, platforms:', Object.keys(adCopies));
      console.log('Full parsed ad copies:', JSON.stringify(adCopies, null, 2));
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
    const { data: insertData, error: insertError } = await supabaseClient.from('ad_copies').insert({
      user_id: user.id,
      business_name: businessName,
      business_type: businessType || 'General',
      service: service,
      location: location,
      target_audience: targetAudience,
      platform: platforms[0], // Primary platform for backward compatibility
      platforms: platforms,
      tone: tone,
      language: language,
      framework: framework || 'AIDA',
      special_offers: offer || null,
      generated_copy: JSON.stringify(adCopies),
      num_variants: 1
    }).select('id').single();

    if (insertError) {
      console.error('Error saving ad copy:', insertError);
      throw new Error('Failed to save ad copy');
    }

    // Deduct credits
    await supabaseClient
      .from('profiles')
      .update({ credits: profile.credits - 1 })
      .eq('user_id', user.id);

    return new Response(JSON.stringify({ 
      success: true, 
      adCopies,
      remainingCredits: profile.credits - 1,
      adCopyId: insertData?.id 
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