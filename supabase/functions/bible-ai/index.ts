import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { z } from 'npm:zod@3';
import { authorizeRequest, reserveRequest, dailyLimitMessage } from './access.ts';
import { apiBookId } from '../_shared/bibleSource.ts';

const shortText = z.string().max(1000).optional();
const requestSchema = z.object({
  type: z.enum(['summary', 'characters', 'character-verses', 'deep-study', 'family-member-story', 'apocryphal-content', 'apocryphal-summary', 'apocryphal-search', 'apocryphal-character', 'synonym-lookup', 'bible-search', 'verse-passage', 'bible-story', 'verse-explanation', 'verse-qa']),
  language: z.enum(['en', 'pt']).default('en'),
  text: z.string().max(200000).optional(), reference: shortText,
  characterName: shortText, searchTerms: shortText, topicTitle: shortText,
  topicSummary: z.string().max(10000).optional(), memberName: shortText,
  relationship: shortText, mainCharacter: shortText, bookId: shortText,
  bookName: shortText, word: shortText, question: z.string().max(10000).optional(),
});

const jsonResponse = (body: unknown, status: number) => new Response(JSON.stringify(body), {
  status, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
});

export const handler = async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const url = Deno.env.get('SUPABASE_URL');
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY');
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    if (!url || !anonKey || !serviceKey) return jsonResponse({ error: 'AI service is temporarily unavailable.' }, 503);
    const auth = createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } });
    const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
    const access = {
      verifyUser: async (token: string) => {
        if (token === anonKey || token === serviceKey) return null;
        const { data, error } = await auth.auth.getUser(token);
        return !error && data.user?.role === 'authenticated' ? data.user.id : null;
      },
      reserve: async (userId: string) => {
        const { data, error } = await admin.rpc('reserve_bible_ai_request', { p_user_id: userId });
        if (error) throw error;
        return data === true;
      },
    };
    const userId = await authorizeRequest(req.headers.get('Authorization'), access);
    if (!userId) return jsonResponse({ error: 'Please sign in to use AI study tools.' }, 401);
    if (req.method !== 'POST') return jsonResponse({ error: 'Use POST for Bible study requests.' }, 405);
    const parsed = requestSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return jsonResponse({ error: 'Invalid Bible study request.', details: parsed.error.flatten().fieldErrors }, 400);
    const { type, text, reference, language, characterName, searchTerms, topicTitle, topicSummary, memberName, relationship, mainCharacter, bookId, bookName, word, question } = parsed.data;
    if (type === 'verse-passage') {
      const passage = z.object({ book: z.string().min(1).max(100), chapter: z.number().int().min(1).max(150), verseStart: z.number().int().min(1).max(176), verseEnd: z.number().int().min(1).max(176).optional() });
      let passageInput: unknown;
      try { passageInput = JSON.parse(text || 'null'); } catch { return jsonResponse({ error: 'Invalid passage reference.' }, 400); }
      if (!passage.safeParse(passageInput).success) return jsonResponse({ error: 'Invalid passage reference.' }, 400);
    }
    if (!await reserveRequest(type, userId, access)) {
      const { data: profile } = await admin.from('profiles').select('preferred_language').eq('id', userId).maybeSingle();
      return jsonResponse({ error: dailyLimitMessage(profile?.preferred_language || language), code: 'DAILY_AI_LIMIT', limit: 20 }, 429);
    }
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    
    if (type !== 'verse-passage' && !LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    // Handle character verses request
    if (type === "character-verses") {
      console.log(`Fetching verses and biography for character: ${characterName}`);
      
      // Generate character biography summary
      const bioSystemPrompt = language === "pt"
        ? `Você é um estudioso bíblico especialista. Forneça uma biografia breve (2 parágrafos) sobre ${characterName} da Bíblia, incluindo origem e importância geral.`
        : `You are an expert Bible scholar. Provide a brief biography (2 paragraphs) about ${characterName} from the Bible, including background and general significance.`;
      
      const bioUserPrompt = language === "pt"
        ? `Escreva uma biografia breve sobre ${characterName} da Bíblia.`
        : `Write a brief biography about ${characterName} from the Bible.`;

      // Generate study topics for deep dive
      const topicsSystemPrompt = language === "pt"
        ? `Você é um estudioso bíblico. Extraia 6-8 tópicos específicos de estudo sobre ${characterName} da Bíblia. Cada tópico deve ser um aspecto importante da vida, ensinamentos ou legado do personagem. Retorne APENAS um array JSON com objetos contendo: "title" (título do tópico), "summary" (resumo de 1-2 frases), "category" (uma de: "life-event", "relationship", "spiritual", "legacy", "challenge", "teaching").`
        : `You are a Bible scholar. Extract 6-8 specific study topics about ${characterName} from the Bible. Each topic should be an important aspect of their life, teachings, or legacy. Return ONLY a JSON array with objects containing: "title" (topic title), "summary" (1-2 sentence summary), "category" (one of: "life-event", "relationship", "spiritual", "legacy", "challenge", "teaching").`;
      
      const topicsUserPrompt = language === "pt"
        ? `Liste tópicos de estudo aprofundado sobre ${characterName}.`
        : `List deep study topics about ${characterName}.`;

      // Generate genealogy data
      const genealogySystemPrompt = language === "pt"
        ? `Você é um estudioso bíblico especialista em genealogias. Extraia a árvore genealógica de ${characterName} da Bíblia. Retorne APENAS um objeto JSON com estas categorias: "parents" (pais), "spouse" (cônjuge/esposas), "children" (filhos), "siblings" (irmãos), "ancestors" (ancestrais notáveis além dos pais), "descendants" (descendentes notáveis além dos filhos). Cada pessoa deve ter: "name" (nome), "relationship" (relação específica como "Pai", "Mãe", "Esposa", etc.), "description" (breve descrição de 1 frase), "isInBible" (boolean se é mencionado na Bíblia).`
        : `You are a Bible scholar expert in genealogies. Extract the family tree of ${characterName} from the Bible. Return ONLY a JSON object with these categories: "parents", "spouse" (wives/husbands), "children", "siblings", "ancestors" (notable ancestors beyond parents), "descendants" (notable descendants beyond children). Each person should have: "name", "relationship" (specific like "Father", "Mother", "Wife", etc.), "description" (brief 1 sentence), "isInBible" (boolean if mentioned in Bible).`;
      
      const genealogyUserPrompt = language === "pt"
        ? `Extraia a árvore genealógica completa de ${characterName} da Bíblia.`
        : `Extract the complete family tree of ${characterName} from the Bible.`;

      // Fetch biography, topics, genealogy, and verses in parallel
      const [bioResponse, topicsResponse, genealogyResponse, versesAiResponse] = await Promise.all([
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
              { role: "system", content: topicsSystemPrompt },
              { role: "user", content: topicsUserPrompt },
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
              { role: "system", content: genealogySystemPrompt },
              { role: "user", content: genealogyUserPrompt },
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

      // Process topics
      let topics = [];
      if (topicsResponse.ok) {
        const topicsData = await topicsResponse.json();
        const topicsContent = topicsData.choices?.[0]?.message?.content || "[]";
        try {
          const cleanTopics = topicsContent.replace(/```json\n?|\n?```/g, '').trim();
          topics = JSON.parse(cleanTopics);
        } catch (e) {
          console.error("Failed to parse topics:", e, topicsContent);
          topics = [];
        }
      } else {
        console.error("Topics response error:", topicsResponse.status);
      }

      // Process genealogy
      let genealogy = { parents: [], spouse: [], children: [], siblings: [], ancestors: [], descendants: [] };
      if (genealogyResponse.ok) {
        const genealogyData = await genealogyResponse.json();
        const genealogyContent = genealogyData.choices?.[0]?.message?.content || "{}";
        try {
          const cleanGenealogy = genealogyContent.replace(/```json\n?|\n?```/g, '').trim();
          genealogy = JSON.parse(cleanGenealogy);
        } catch (e) {
          console.error("Failed to parse genealogy:", e, genealogyContent);
        }
      } else {
        console.error("Genealogy response error:", genealogyResponse.status);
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
          const translation = language === "pt" ? "?translation=blivre" : "?translation=kjv";
          const apiUrl = `${bibleApiBase}/${encodeURIComponent(`${apiBookId(ref.book)} ${ref.chapter}:${ref.verse}`)}${translation}`;
          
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

      console.log(`Fetched ${verses.length} verses, ${topics.length} topics, genealogy and biography for ${characterName}`);

      return new Response(JSON.stringify({ verses, biography, topics, genealogy }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Handle deep study request for a specific topic
    if (type === "deep-study") {
      console.log(`Deep study request for topic: ${topicTitle} about ${characterName}`);

      const deepSystemPrompt = language === "pt"
        ? `Você é um estudioso bíblico especialista. Forneça um estudo aprofundado sobre o tópico "${topicTitle}" relacionado a ${characterName} da Bíblia. Inclua: contexto histórico, significado bíblico, versículos relevantes, lições espirituais e aplicação prática. Use 4-5 parágrafos detalhados.`
        : `You are an expert Bible scholar. Provide an in-depth study about the topic "${topicTitle}" related to ${characterName} from the Bible. Include: historical context, biblical significance, relevant verses, spiritual lessons, and practical application. Use 4-5 detailed paragraphs.`;
      
      const deepUserPrompt = language === "pt"
        ? `Faça um estudo aprofundado sobre: "${topicTitle}" - ${topicSummary}`
        : `Provide a deep study about: "${topicTitle}" - ${topicSummary}`;

      const deepResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-2.5-flash",
          messages: [
            { role: "system", content: deepSystemPrompt },
            { role: "user", content: deepUserPrompt },
          ],
        }),
      });

      if (!deepResponse.ok) {
        console.error("Deep study response error:", deepResponse.status);
        throw new Error("Failed to get deep study content");
      }

      const deepData = await deepResponse.json();
      const content = deepData.choices?.[0]?.message?.content || "";

      return new Response(JSON.stringify({ content }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Handle family member story request
    if (type === "family-member-story") {
      console.log(`Family member story request for: ${memberName} (${relationship} of ${mainCharacter})`);

      const storySystemPrompt = language === "pt"
        ? `Você é um estudioso bíblico especialista. Forneça uma história detalhada sobre ${memberName}, que foi ${relationship} de ${mainCharacter} na Bíblia. Inclua: quem foi esta pessoa, seu papel na história bíblica, sua relação com ${mainCharacter}, eventos importantes em sua vida, e seu significado espiritual. Use 3-4 parágrafos.`
        : `You are an expert Bible scholar. Provide a detailed story about ${memberName}, who was the ${relationship} of ${mainCharacter} in the Bible. Include: who this person was, their role in biblical history, their relationship with ${mainCharacter}, important events in their life, and their spiritual significance. Use 3-4 paragraphs.`;
      
      const storyUserPrompt = language === "pt"
        ? `Conte a história de ${memberName}, ${relationship} de ${mainCharacter} na Bíblia.`
        : `Tell the story of ${memberName}, ${relationship} of ${mainCharacter} in the Bible.`;

      const storyResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-2.5-flash",
          messages: [
            { role: "system", content: storySystemPrompt },
            { role: "user", content: storyUserPrompt },
          ],
        }),
      });

      if (!storyResponse.ok) {
        console.error("Family story response error:", storyResponse.status);
        throw new Error("Failed to get family member story");
      }

      const storyData = await storyResponse.json();
      const story = storyData.choices?.[0]?.message?.content || "";

      return new Response(JSON.stringify({ story }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Handle apocryphal content request
    if (type === "apocryphal-content") {
      console.log(`Apocryphal content request for: ${bookName}`);

      const contentSystemPrompt = language === "pt"
        ? `Você é um estudioso especialista em textos apócrifos e literatura judaico-cristã antiga. Forneça um resumo detalhado do conteúdo do livro apócrifo "${bookName}". Inclua: a narrativa principal ou temas, personagens principais, ensinamentos importantes, e contexto histórico. Use 5-7 parágrafos bem estruturados.`
        : `You are an expert scholar of apocryphal texts and ancient Judeo-Christian literature. Provide a detailed summary of the content of the apocryphal book "${bookName}". Include: the main narrative or themes, key characters, important teachings, and historical context. Use 5-7 well-structured paragraphs.`;
      
      const contentUserPrompt = language === "pt"
        ? `Descreva o conteúdo completo do livro apócrifo "${bookName}".`
        : `Describe the complete content of the apocryphal book "${bookName}".`;

      const contentResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-2.5-flash",
          messages: [
            { role: "system", content: contentSystemPrompt },
            { role: "user", content: contentUserPrompt },
          ],
        }),
      });

      if (!contentResponse.ok) {
        console.error("Apocryphal content response error:", contentResponse.status);
        throw new Error("Failed to get apocryphal content");
      }

      const contentData = await contentResponse.json();
      const content = contentData.choices?.[0]?.message?.content || "";

      return new Response(JSON.stringify({ content }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Handle apocryphal summary request
    if (type === "apocryphal-summary") {
      console.log(`Apocryphal summary request for: ${bookName}`);

      const summarySystemPrompt = language === "pt"
        ? `Você é um estudioso especialista em textos apócrifos. Forneça um resumo conciso (2-3 parágrafos) do livro apócrifo "${bookName}", destacando sua importância e principais ensinamentos.`
        : `You are an expert scholar of apocryphal texts. Provide a concise summary (2-3 paragraphs) of the apocryphal book "${bookName}", highlighting its significance and main teachings.`;
      
      const summaryUserPrompt = language === "pt"
        ? `Resuma o livro apócrifo "${bookName}".`
        : `Summarize the apocryphal book "${bookName}".`;

      const summaryResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-2.5-flash",
          messages: [
            { role: "system", content: summarySystemPrompt },
            { role: "user", content: summaryUserPrompt },
          ],
        }),
      });

      if (!summaryResponse.ok) {
        console.error("Apocryphal summary response error:", summaryResponse.status);
        throw new Error("Failed to get apocryphal summary");
      }

      const summaryData = await summaryResponse.json();
      const summary = summaryData.choices?.[0]?.message?.content || "";

      return new Response(JSON.stringify({ summary }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Handle apocryphal search request
    if (type === "apocryphal-search") {
      const searchQuery = searchTerms || text || "";
      console.log(`Apocryphal search request for: ${searchQuery}`);

      const searchSystemPrompt = language === "pt"
        ? `Você é um estudioso especialista em textos apócrifos e literatura judaico-cristã antiga. Pesquise o termo "${searchQuery}" em todos os livros apócrifos conhecidos (incluindo: Tobias, Judite, Sabedoria de Salomão, Eclesiástico, Baruc, 1 e 2 Macabeus, 1 Enoque, Jubileus, Evangelho de Tomé, Evangelho de Maria, Evangelho de Judas, Evangelho de Pedro, Evangelho de Filipe, Evangelho da Infância de Tomé, Proto-Evangelho de Tiago, e outros textos de Nag Hammadi). Retorne APENAS um array JSON com objetos contendo: "bookId" (id do livro em snake-case), "bookName" (nome do livro em português), "excerpt" (trecho relevante de 2-3 frases mostrando o contexto), "relevance" (breve explicação de 1 frase sobre a relevância). Máximo 8 resultados ordenados por relevância.`
        : `You are an expert scholar of apocryphal texts and ancient Judeo-Christian literature. Search for the term "${searchQuery}" across all known apocryphal books (including: Tobit, Judith, Wisdom of Solomon, Sirach, Baruch, 1 and 2 Maccabees, 1 Enoch, Jubilees, Gospel of Thomas, Gospel of Mary, Gospel of Judas, Gospel of Peter, Gospel of Philip, Infancy Gospel of Thomas, Protevangelium of James, and other Nag Hammadi texts). Return ONLY a JSON array with objects containing: "bookId" (book id in snake-case), "bookName" (book name), "excerpt" (relevant excerpt of 2-3 sentences showing context), "relevance" (brief 1 sentence explanation of relevance). Maximum 8 results ordered by relevance.`;
      
      const searchUserPrompt = language === "pt"
        ? `Pesquise "${searchQuery}" nos textos apócrifos.`
        : `Search for "${searchQuery}" in apocryphal texts.`;

      const searchResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-2.5-flash",
          messages: [
            { role: "system", content: searchSystemPrompt },
            { role: "user", content: searchUserPrompt },
          ],
        }),
      });

      if (!searchResponse.ok) {
        console.error("Apocryphal search response error:", searchResponse.status);
        throw new Error("Failed to search apocryphal texts");
      }

      const searchData = await searchResponse.json();
      const searchContent = searchData.choices?.[0]?.message?.content || "[]";
      
      let results = [];
      try {
        const cleanContent = searchContent.replace(/```json\n?|\n?```/g, '').trim();
        results = JSON.parse(cleanContent);
      } catch (e) {
        console.error("Failed to parse search results:", e, searchContent);
        results = [];
      }

      return new Response(JSON.stringify({ results }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Handle apocryphal character info request
    if (type === "apocryphal-character") {
      console.log(`Apocryphal character info request for: ${characterName}`);

      const apocryphalSystemPrompt = language === "pt"
        ? `Você é um estudioso especialista em textos apócrifos e literatura judaico-cristã antiga. Pesquise o que os livros apócrifos (incluindo evangelhos gnósticos, textos de Nag Hammadi, Enoque, Jubileus, e outros textos antigos) dizem sobre ${characterName}. Se não houver menções significativas, explique isso. Forneça 2-3 parágrafos com informações específicas e referências aos textos.`
        : `You are an expert scholar of apocryphal texts and ancient Judeo-Christian literature. Research what the apocryphal books (including gnostic gospels, Nag Hammadi texts, Enoch, Jubilees, and other ancient texts) say about ${characterName}. If there are no significant mentions, explain that. Provide 2-3 paragraphs with specific information and references to the texts.`;
      
      const apocryphalUserPrompt = language === "pt"
        ? `O que os livros apócrifos dizem sobre ${characterName}?`
        : `What do the apocryphal books say about ${characterName}?`;

      const apocryphalResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-2.5-flash",
          messages: [
            { role: "system", content: apocryphalSystemPrompt },
            { role: "user", content: apocryphalUserPrompt },
          ],
        }),
      });

      if (!apocryphalResponse.ok) {
        console.error("Apocryphal character response error:", apocryphalResponse.status);
        throw new Error("Failed to get apocryphal character info");
      }

      const apocryphalData = await apocryphalResponse.json();
      const apocryphalInfo = apocryphalData.choices?.[0]?.message?.content || "";

      return new Response(JSON.stringify({ apocryphalInfo }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Handle synonym lookup request
    if (type === "synonym-lookup") {
      console.log(`Synonym lookup for: ${word}`);

      const synonymSystemPrompt = language === "pt"
        ? `Você é um especialista em linguística bíblica e vocabulário. Para a palavra "${word}", forneça: 1) Uma definição breve (1 frase), 2) 5-8 sinônimos relevantes, 3) O significado bíblico/espiritual desta palavra no contexto das Escrituras (2-3 frases), 4) 3-5 referências bíblicas relevantes onde esta palavra ou conceito aparece. Retorne APENAS um objeto JSON com "definition" (string), "synonyms" (array de strings), "biblicalMeaning" (string), e "references" (array de objetos com "reference" e "context").`
        : `You are an expert in biblical linguistics and vocabulary. For the word "${word}", provide: 1) A brief definition (1 sentence), 2) 5-8 relevant synonyms, 3) The biblical/spiritual meaning of this word in Scripture context (2-3 sentences), 4) 3-5 relevant Bible references where this word or concept appears. Return ONLY a JSON object with "definition" (string), "synonyms" (array of strings), "biblicalMeaning" (string), and "references" (array of objects with "reference" and "context").`;

      const synonymResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-2.5-flash",
          messages: [
            { role: "system", content: synonymSystemPrompt },
            { role: "user", content: language === "pt" ? `Analise a palavra bíblica: ${word}` : `Analyze the biblical word: ${word}` },
          ],
        }),
      });

      if (!synonymResponse.ok) {
        console.error("Synonym lookup error:", synonymResponse.status);
        throw new Error("Failed to lookup synonyms");
      }

      const synonymData = await synonymResponse.json();
      const synonymContent = synonymData.choices?.[0]?.message?.content || "{}";

      let result = { definition: "", synonyms: [], biblicalMeaning: "", references: [] };
      try {
        const cleanContent = synonymContent.replace(/```json\n?|\n?```/g, '').trim();
        result = JSON.parse(cleanContent);
      } catch (e) {
        console.error("Failed to parse synonym result:", e);
      }

      return new Response(JSON.stringify(result), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Handle Bible search request
    if (type === "bible-search") {
      const searchQuery = searchTerms || text || "";
      console.log(`Bible search request for: ${searchQuery}`);

      const searchSystemPrompt = language === "pt"
        ? `Você é um estudioso bíblico especialista. Pesquise "${searchQuery}" na Bíblia e encontre os 10 versículos mais relevantes. Para cada versículo, forneça: "book" (nome do livro em inglês), "chapter" (número do capítulo), "verse" (número do versículo), "context" (breve descrição do contexto em 1 frase). Retorne APENAS um array JSON sem explicação.`
        : `You are an expert Bible scholar. Search for "${searchQuery}" in the Bible and find the 10 most relevant verses. For each verse, provide: "book" (book name), "chapter" (chapter number), "verse" (verse number), "context" (brief context description in 1 sentence). Return ONLY a JSON array with no explanation.`;
      
      const summarySystemPrompt = language === "pt"
        ? `Você é um estudioso bíblico. Forneça um resumo detalhado (3-4 parágrafos) sobre "${searchQuery}" na Bíblia. Inclua: 1) O contexto histórico e o que estava acontecendo na época, 2) Os eventos ou situações que levaram a este tema/momento, 3) O significado espiritual e as lições, 4) Como isso se conecta com o plano geral de Deus. Seja específico com referências bíblicas.`
        : `You are a Bible scholar. Provide a detailed summary (3-4 paragraphs) about "${searchQuery}" in the Bible. Include: 1) The historical context and what was happening at the time, 2) The events or situations that led to this theme/moment, 3) The spiritual significance and lessons, 4) How this connects to God's overall plan. Be specific with Bible references.`;

      const [versesResponse, summaryResponse] = await Promise.all([
        fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${LOVABLE_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: "google/gemini-2.5-flash",
            messages: [
              { role: "system", content: searchSystemPrompt },
              { role: "user", content: language === "pt" ? `Pesquise "${searchQuery}" na Bíblia.` : `Search for "${searchQuery}" in the Bible.` },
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
              { role: "system", content: summarySystemPrompt },
              { role: "user", content: language === "pt" ? `O que a Bíblia diz sobre "${searchQuery}"?` : `What does the Bible say about "${searchQuery}"?` },
            ],
          }),
        }),
      ]);

      if (!versesResponse.ok) {
        console.error("Bible search verses error:", versesResponse.status);
        throw new Error("Failed to search Bible verses");
      }

      const versesData = await versesResponse.json();
      const versesContent = versesData.choices?.[0]?.message?.content || "[]";
      
      let verseRefs = [];
      try {
        const cleanContent = versesContent.replace(/```json\n?|\n?```/g, '').trim();
        verseRefs = JSON.parse(cleanContent);
      } catch (e) {
        console.error("Failed to parse verse refs:", e, versesContent);
        verseRefs = [];
      }

      // Fetch actual verse text
      const verses = [];
      const bibleApiBase = "https://bible-api.com";
      
      for (const ref of verseRefs.slice(0, 10)) {
        try {
          const verseRef = `${ref.book} ${ref.chapter}:${ref.verse}`;
          const translation = language === "pt" ? "?translation=blivre" : "?translation=kjv";
          const apiUrl = `${bibleApiBase}/${encodeURIComponent(`${apiBookId(ref.book)} ${ref.chapter}:${ref.verse}`)}${translation}`;
          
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
                context: ref.context || ""
              });
            }
          }
        } catch (e) {
          console.error(`Failed to fetch verse:`, e);
        }
      }

      let summary = "";
      if (summaryResponse.ok) {
        const summaryData = await summaryResponse.json();
        summary = summaryData.choices?.[0]?.message?.content || "";
      }

      console.log(`Bible search found ${verses.length} verses for "${searchQuery}"`);

      return new Response(JSON.stringify({ verses, summary }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Handle verse passage request (load surrounding verses)
    if (type === "verse-passage") {
      const { book, chapter, verseStart, verseEnd } = JSON.parse(text || "{}");
      console.log(`Verse passage request for: ${book} ${chapter}:${verseStart}-${verseEnd}`);

      const bibleApiBase = "https://bible-api.com";
      const translation = language === "pt" ? "?translation=blivre" : "?translation=kjv";
      
      // Fetch surrounding verses (5 before and 5 after, or the requested range)
      const startVerse = Math.max(1, (verseStart || 1) - 5);
      const endVerse = (verseEnd || verseStart || 1) + 5;
      
      const verseRef = `${book} ${chapter}:${startVerse}-${endVerse}`;
      const apiUrl = `${bibleApiBase}/${encodeURIComponent(`${apiBookId(book)} ${chapter}:${startVerse}-${endVerse}`)}${translation}`;
      
      try {
        const passageResponse = await fetch(apiUrl);
        if (passageResponse.ok) {
          const passageData = await passageResponse.json();
          
          // Structure the verses for display
          const verses = passageData.verses?.map((v: any) => ({
            verse: v.verse,
            text: v.text?.trim() || "",
            isHighlighted: v.verse >= (verseStart || 1) && v.verse <= (verseEnd || verseStart || 1)
          })) || [];
          
          return new Response(JSON.stringify({ 
            verses,
            reference: `${book} ${chapter}:${startVerse}-${endVerse}`,
            book,
            chapter,
            originalVerse: verseStart
          }), {
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        } else {
          throw new Error("Failed to fetch passage");
        }
      } catch (e) {
        console.error("Verse passage error:", e);
        return new Response(JSON.stringify({ error: language === "pt" ? "Não foi possível carregar o texto bíblico. Tente novamente." : "Unable to load Bible text. Please try again." }), {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    }

    // Handle Bible story request
    if (type === "bible-story") {
      const storyId = searchTerms || text || "";
      console.log(`Bible story request for: ${storyId}`);

      const storySystemPrompt = language === "pt"
        ? `Você é um estudioso bíblico e contador de histórias. Conte a história bíblica "${storyId}" de forma envolvente e detalhada. Inclua: o contexto histórico, os personagens principais, os eventos principais, as lições espirituais e a aplicação prática. Use 5-7 parágrafos bem estruturados. Inclua referências bíblicas específicas.`
        : `You are a Bible scholar and storyteller. Tell the biblical story "${storyId}" in an engaging and detailed way. Include: historical context, main characters, key events, spiritual lessons, and practical application. Use 5-7 well-structured paragraphs. Include specific Bible references.`;
      
      const storyUserPrompt = language === "pt"
        ? `Conte a história bíblica: "${storyId}"`
        : `Tell the biblical story: "${storyId}"`;

      const storyResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-2.5-flash",
          messages: [
            { role: "system", content: storySystemPrompt },
            { role: "user", content: storyUserPrompt },
          ],
        }),
      });

      if (!storyResponse.ok) {
        console.error("Bible story response error:", storyResponse.status);
        throw new Error("Failed to get Bible story");
      }

      const storyData = await storyResponse.json();
      const story = storyData.choices?.[0]?.message?.content || "";

      return new Response(JSON.stringify({ story }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Handle verse explanation request
    if (type === "verse-explanation") {
      const verseText = text;
      const verseRef = reference;
      
      const explainSystemPrompt = language === "pt"
        ? `Você é um estudioso bíblico experiente. Explique de forma clara e concisa o significado deste versículo bíblico. Inclua o contexto histórico relevante, o significado espiritual e como ele pode ser aplicado na vida atual. Mantenha a explicação em 2-3 parágrafos breves.`
        : `You are an experienced Bible scholar. Clearly and concisely explain the meaning of this Bible verse. Include relevant historical context, spiritual significance, and how it can be applied in modern life. Keep the explanation to 2-3 brief paragraphs.`;
      
      const explainUserPrompt = language === "pt"
        ? `Explique o significado deste versículo (${verseRef}):\n\n"${verseText}"`
        : `Explain the meaning of this verse (${verseRef}):\n\n"${verseText}"`;

      console.log(`Processing verse explanation for ${verseRef}`);

      const explainResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-2.5-flash",
          messages: [
            { role: "system", content: explainSystemPrompt },
            { role: "user", content: explainUserPrompt },
          ],
        }),
      });

      if (!explainResponse.ok) {
        if (explainResponse.status === 429) {
          return new Response(JSON.stringify({ error: "Rate limits exceeded, please try again later." }), {
            status: 429,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }
        if (explainResponse.status === 402) {
          return new Response(JSON.stringify({ error: "Payment required, please add funds." }), {
            status: 402,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }
        const errorText = await explainResponse.text();
        console.error("Verse explanation error:", explainResponse.status, errorText);
        throw new Error("Failed to get verse explanation");
      }

      const explainData = await explainResponse.json();
      const explanation = explainData.choices?.[0]?.message?.content || "";

      return new Response(JSON.stringify({ explanation }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Handle verse Q&A request
    if (type === "verse-qa") {
      const versesText = text;
      const verseRef = reference;
      const userQuestion = question || "";
      
      const qaSystemPrompt = language === "pt"
        ? `Você é um estudioso bíblico experiente e compassivo. O usuário está estudando a passagem "${verseRef}" e tem uma pergunta. Responda de forma clara, baseada nas Escrituras, e forneça insights espirituais práticos. Mantenha a resposta concisa (2-3 parágrafos).

Texto da passagem que o usuário está estudando:
${versesText}`
        : `You are an experienced and compassionate Bible scholar. The user is studying the passage "${verseRef}" and has a question. Answer clearly, based on Scripture, and provide practical spiritual insights. Keep the answer concise (2-3 paragraphs).

Text of the passage the user is studying:
${versesText}`;

      console.log(`Processing verse Q&A for ${verseRef}: ${userQuestion}`);

      const qaResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-2.5-flash",
          messages: [
            { role: "system", content: qaSystemPrompt },
            { role: "user", content: userQuestion },
          ],
        }),
      });

      if (!qaResponse.ok) {
        if (qaResponse.status === 429) {
          return new Response(JSON.stringify({ error: "Rate limits exceeded, please try again later." }), {
            status: 429,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }
        if (qaResponse.status === 402) {
          return new Response(JSON.stringify({ error: "Payment required, please add funds." }), {
            status: 402,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }
        const errorText = await qaResponse.text();
        console.error("Verse Q&A error:", qaResponse.status, errorText);
        throw new Error("Failed to get answer");
      }

      const qaData = await qaResponse.json();
      const answer = qaData.choices?.[0]?.message?.content || "";

      return new Response(JSON.stringify({ answer }), {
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
};

if (import.meta.main) serve(handler);

// Helper handler moved inside main serve function - adding synonym lookup type
// This will be inserted before the default handling
