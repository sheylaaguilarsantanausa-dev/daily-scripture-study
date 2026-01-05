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
    const { type, text, reference, language, characterName, searchTerms } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    // Handle character verses request
    if (type === "character-verses") {
      console.log(`Fetching verses and biography for character: ${characterName}`);
      
      // Generate character biography summary
      const bioSystemPrompt = language === "pt"
        ? `Você é um estudioso bíblico especialista. Forneça uma biografia concisa e envolvente sobre ${characterName} da Bíblia. Inclua: origem/contexto, principais eventos da vida, papel e importância na história bíblica, lições espirituais de sua vida, e legado. Use 3-4 parágrafos bem estruturados.`
        : `You are an expert Bible scholar. Provide a concise, engaging biography about ${characterName} from the Bible. Include: background/origin, major life events, role and significance in biblical history, spiritual lessons from their life, and legacy. Use 3-4 well-structured paragraphs.`;
      
      const bioUserPrompt = language === "pt"
        ? `Escreva uma biografia sobre ${characterName} da Bíblia.`
        : `Write a biography about ${characterName} from the Bible.`;

      // Fetch biography and verses in parallel
      const [bioResponse, versesAiResponse] = await Promise.all([
        fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${LOVABLE_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: "google/gemini-2.5-flash",
            messages: [
              { role: "system", content: bioSystemPrompt },
              { role: "user", content: bioUserPrompt },
            ],
          }),
        }),
        fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${LOVABLE_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: "google/gemini-2.5-flash",
            messages: [
              { role: "system", content: language === "pt"
                ? `Você é um estudioso bíblico especialista. Liste os 20 versículos mais importantes da Bíblia que mencionam ou são sobre ${characterName}. Para cada versículo, forneça: book (livro em inglês), chapter (número do capítulo), verse (número do versículo), e uma breve descrição do contexto. Retorne APENAS um array JSON sem explicação.`
                : `You are an expert Bible scholar. List the 20 most important Bible verses that mention or are about ${characterName}. For each verse, provide: book (book name), chapter (chapter number), verse (verse number), and a brief context description. Return ONLY a JSON array with no explanation.` },
              { role: "user", content: language === "pt"
                ? `Liste os 20 versículos mais importantes sobre ${characterName} na Bíblia.`
                : `List the 20 most important verses about ${characterName} in the Bible.` },
            ],
          }),
        }),
      ]);

      // Process biography
      let biography = "";
      if (bioResponse.ok) {
        const bioData = await bioResponse.json();
        biography = bioData.choices?.[0]?.message?.content || "";
      } else {
        console.error("Biography response error:", bioResponse.status);
      }

      // Process verses
      if (!versesAiResponse.ok) {
        console.error("AI response error:", versesAiResponse.status);
        throw new Error("Failed to get character verses from AI");
      }

      const aiData = await versesAiResponse.json();
      const aiContent = aiData.choices?.[0]?.message?.content || "[]";
      
      // Parse the AI response to get verse references
      let verseRefs = [];
      try {
        // Clean the response - remove markdown code blocks if present
        const cleanContent = aiContent.replace(/```json\n?|\n?```/g, '').trim();
        verseRefs = JSON.parse(cleanContent);
      } catch (e) {
        console.error("Failed to parse AI response:", e, aiContent);
        verseRefs = [];
      }

      // Fetch actual verse text from bible-api.com
      const verses = [];
      const bibleApiBase = language === "pt" 
        ? "https://bible-api.com" 
        : "https://bible-api.com";
      
      for (const ref of verseRefs.slice(0, 15)) { // Limit to 15 to avoid too many requests
        try {
          const verseRef = `${ref.book} ${ref.chapter}:${ref.verse}`;
          const translation = language === "pt" ? "?translation=almeida" : "";
          const apiUrl = `${bibleApiBase}/${encodeURIComponent(verseRef)}${translation}`;
          
          const verseResponse = await fetch(apiUrl);
          if (verseResponse.ok) {
            const verseData = await verseResponse.json();
            if (verseData.text) {
              verses.push({
                book: ref.book,
                chapter: ref.chapter,
                verse: ref.verse,
                text: verseData.text.trim(),
                reference: verseRef,
                context: ref.context || ref.description || ""
              });
            }
          }
        } catch (e) {
          console.error(`Failed to fetch verse ${ref.book} ${ref.chapter}:${ref.verse}:`, e);
        }
      }

      console.log(`Fetched ${verses.length} verses and biography for ${characterName}`);

      return new Response(JSON.stringify({ verses, biography }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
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
