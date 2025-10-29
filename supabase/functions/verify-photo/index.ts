import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { imageBase64, taskName } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');

    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY is not configured');
    }

    // Use Lovable AI with vision to analyze the image
    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          {
            role: 'system',
            content: 'You are a hygiene verification assistant. Analyze images to determine cleanliness levels. Respond with a score from 0-100 and a brief explanation.'
          },
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text: `Analyze this image for the task "${taskName}". Rate the cleanliness/hygiene level from 0-100. Consider:\n- Overall cleanliness\n- Organization\n- Hygiene standards\n- Task completion\n\nProvide: 1) A score (0-100), 2) Brief feedback (max 50 words)`
              },
              {
                type: 'image_url',
                image_url: {
                  url: imageBase64.startsWith('data:') ? imageBase64 : `data:image/jpeg;base64,${imageBase64}`
                }
              }
            ]
          }
        ]
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('AI Gateway error:', response.status, errorText);
      throw new Error(`AI verification failed: ${response.status}`);
    }

    const data = await response.json();
    const aiResponse = data.choices?.[0]?.message?.content || '';
    
    // Extract score from AI response
    const scoreMatch = aiResponse.match(/\b(\d{1,3})\b/);
    const score = scoreMatch ? parseInt(scoreMatch[1]) : 50;
    
    // Ensure score is within 0-100 range
    const finalScore = Math.min(Math.max(score, 0), 100);
    
    return new Response(
      JSON.stringify({
        score: finalScore,
        feedback: aiResponse,
        verified: finalScore >= 70
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  } catch (error) {
    console.error('Error in verify-photo:', error);
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : 'Unknown error',
        score: 0,
        verified: false
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
