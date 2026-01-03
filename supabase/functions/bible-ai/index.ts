import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { type, text, reference, language } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    let systemPrompt = "";
    let userPrompt = "";

    if (type === "summary") {
      systemPrompt = language === "pt"
        ? "Você é um estudioso bíblico. Forneça um resumo conciso e perspicaz do texto bíblico dado, destacando os temas principais e a aplicação prática. Mantenha o resumo em 2-3 parágrafos."
        : "You are a Bible scholar. Provide a concise, insightful summary of the given Bible text, highlighting the main themes and practical application. Keep the summary to 2-3 paragraphs.";
      
      userPrompt = language === "pt"
        ? `Resuma esta passagem bíblica (${reference}):\n\n${text}`
        : `Summarize this Bible passage (${reference}):\n\n${text}`;
    } else if (type === "characters") {
      systemPrompt = language === "pt"
        ? "Você é um estudioso bíblico. Extraia todos os personagens (pessoas, figuras, grupos) mencionados no texto bíblico dado. Retorne APENAS um array JSON de objetos com 'name' (nome do personagem) e 'verses' (array de números de versículos onde aparecem). Sem explicação, apenas JSON."
        : "You are a Bible scholar. Extract all characters (people, figures, groups) mentioned in the given Bible text. Return ONLY a JSON array of objects with 'name' (character name) and 'verses' (array of verse numbers where they appear). No explanation, just JSON.";
      
      userPrompt = language === "pt"
        ? `Extraia os personagens deste texto bíblico:\n\n${text}`
        : `Extract characters from this Bible text:\n\n${text}`;
    }

    console.log(`Processing ${type} request for ${reference}`);

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limits exceeded, please try again later." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "Payment required, please add funds." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      return new Response(JSON.stringify({ error: "AI gateway error" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || "";

    console.log(`${type} response received, length: ${content.length}`);

    return new Response(JSON.stringify({ result: content }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("bible-ai error:", error);
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
