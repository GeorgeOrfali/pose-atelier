import { InferenceClient } from "@huggingface/inference";
import {
  EDITORIAL_SKETCHES,
  POSE_ILLUSTRATIONS,
  pickArchetypeByKeywords,
  sanitizeSvg,
} from "@/lib/svg-sketches";
import type { GeneratedPoseSuggestion, Language } from "@/lib/types";

export interface PoseGenerationRequest {
  shootType: string;
  subjectCount: string;
  setting: string;
  vibe: string;
  visualStyle: "faceless_illustration" | "editorial_photo" | "sketch";
  language: Language;
  count: number;
  skipLiveImages?: boolean;
}

interface RawAiPoseItem {
  title?: string;
  clientCue?: string;
  photographerNote?: string;
  framing?: string;
  lighting?: string;
  tags?: string[];
  imagePrompt?: string;
  sketchArchetype?: string;
  svgSketch?: string;
}

const FACELESS_STYLE_PREFIX =
  "minimalist faceless flat Adobe Illustrator vector portrait illustration, Etsy faceless portrait style, lineless clean digital vector art, completely blank smooth empty featureless skin face like a smooth blank mannequin oval with subtle chin and neck shadow only, crisp layered flat vector hair strands, clean tailored neutral clothing with crisp flat shaded fabric folds, realistic slender hands, centered editorial posing guide composition filling the frame, isolated on pure solid white #FFFFFF background";

/**
 * FLUX's T5 encoder activates facial features whenever words like "eyes", "smile",
 * "mouth", "nose", "eyebrows", "beard", or "gaze" appear—even in negative prompts.
 * Strip them so every generated portrait stays cleanly faceless.
 */
function sanitizeForFacelessFlux(raw: string): string {
  return raw
    .replace(
      /\b(closed\s+eyes|open\s+eyes|eyes|eyelashes|eyebrows|brows|nose|mouth|lips|smile|smiling|laugh|laughing|gaze|gazing|staring|looking\s+into\s+each\s+other'?s\s+eyes|facial\s+expression|expression|beard|stubble|mustache|whiskers)\b/gi,
      ""
    )
    .replace(/\s{2,}/g, " ")
    .replace(/,\s*,/g, ",")
    .trim();
}

async function discoverGeminiImageModels(apiKey: string): Promise<string[]> {
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`,
      { signal: AbortSignal.timeout(6000) }
    );
    if (!res.ok) return [];
    const data = (await res.json()) as {
      models?: { name?: string; supportedGenerationMethods?: string[] }[];
    };
    return (data.models ?? [])
      .filter(
        (m) =>
          m.name &&
          /image/i.test(m.name) &&
          Array.isArray(m.supportedGenerationMethods) &&
          m.supportedGenerationMethods.includes("generateContent")
      )
      .map((m) => m.name!.replace(/^models\//, ""))
      .sort()
      .reverse()
      .slice(0, 3);
  } catch {
    return [];
  }
}

export async function generateLivePoseImage(
  prompt: string,
  style: "faceless_illustration" | "editorial_photo"
): Promise<{ dataUrl: string | null; engine?: "cloudflare" | "huggingface" | "gemini"; error?: string }> {
  const cleanPose = style === "faceless_illustration" ? sanitizeForFacelessFlux(prompt) : prompt;
  const fullPrompt =
    style === "faceless_illustration"
      ? `${FACELESS_STYLE_PREFIX}, depicting: ${cleanPose}, waist-up or three-quarter vertical portrait framing, soft muted beige ivory sage charcoal palette, flat vector graphic illustration`
      : `${prompt}, editorial photography pose reference, natural lighting, warm gallery aesthetic, clean vertical 3:4 composition`;

  const errors: string[] = [];

  // 1. Cloudflare Workers AI Free Tier (10,000 Neurons/day FREE forever, no credit card!)
  const cfAccountId = process.env.CLOUDFLARE_ACCOUNT_ID?.trim();
  const cfToken = process.env.CLOUDFLARE_API_TOKEN?.trim();
  if (cfAccountId && cfToken) {
    try {
      const res = await fetch(
        `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(cfAccountId)}/ai/run/@cf/black-forest-labs/flux-1-schnell`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${cfToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            prompt: fullPrompt,
            steps: 4,
          }),
          signal: AbortSignal.timeout(24000),
        }
      );

      if (!res.ok) {
        const msg = await res.text().catch(() => "");
        const entry = `Cloudflare AI HTTP ${res.status}: ${msg.slice(0, 160)}`;
        console.error(entry);
        errors.push(entry);
      } else {
        const contentType = res.headers.get("content-type") || "";
        if (contentType.startsWith("image/")) {
          const buf = Buffer.from(await res.arrayBuffer());
          return {
            dataUrl: `data:${contentType};base64,${buf.toString("base64")}`,
            engine: "cloudflare",
          };
        }
        const json = (await res.json()) as {
          success?: boolean;
          result?: { image?: string };
          errors?: { message?: string }[];
        };
        if (json.result?.image) {
          return {
            dataUrl: `data:image/jpeg;base64,${json.result.image}`,
            engine: "cloudflare",
          };
        }
        const errMsg = json.errors?.[0]?.message || "Unexpected Cloudflare AI response";
        errors.push(`Cloudflare AI: ${errMsg}`);
      }
    } catch (err) {
      const entry = `Cloudflare AI: ${err instanceof Error ? err.message : "request failed"}`;
      console.error(entry);
      errors.push(entry);
    }
  }

  // 2. Hugging Face Inference Providers (if user has HF credits/PRO)
  const hfToken = process.env.HUGGINGFACE_API_KEY?.trim();
  if (hfToken && !(cfAccountId && cfToken)) {
    const hf = new InferenceClient(hfToken);
    const hfModels = [
      "black-forest-labs/FLUX.1-schnell",
      "black-forest-labs/FLUX.1-dev",
      "stabilityai/stable-diffusion-xl-base-1.0",
    ];
    for (const model of hfModels) {
      try {
        const dataUrl = await hf.textToImage(
          {
            model,
            inputs: fullPrompt,
            provider: "auto",
            parameters: {
              width: 768,
              height: 1024,
              num_inference_steps: model.includes("schnell") ? 4 : 20,
            },
          },
          { outputType: "dataUrl", signal: AbortSignal.timeout(24000) }
        );
        if (typeof dataUrl === "string" && dataUrl.startsWith("data:image/")) {
          return { dataUrl, engine: "huggingface" };
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : "request failed";
        const entry = `Hugging Face (${model}): ${msg.slice(0, 140)}`;
        console.error(entry);
        errors.push(entry);
      }
    }
  }

  // 2. Gemini Native Image Generation (auto-discovered on GEMINI_API_KEY)
  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  if (geminiKey && !hfToken) {
    const imageModels = await discoverGeminiImageModels(geminiKey);
    for (const model of imageModels) {
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(geminiKey)}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [{ parts: [{ text: `Create a vertical 3:4 image. ${fullPrompt}` }] }],
              generationConfig: { responseModalities: ["IMAGE", "TEXT"] },
            }),
            signal: AbortSignal.timeout(16000),
          }
        );
        if (!res.ok) {
          const msg = await res.text().catch(() => "");
          errors.push(`${model} HTTP ${res.status}: ${msg.slice(0, 120)}`);
          continue;
        }
        const json = (await res.json()) as {
          candidates?: {
            content?: {
              parts?: { inlineData?: { mimeType?: string; data?: string } }[];
            };
          }[];
        };
        const parts = json.candidates?.[0]?.content?.parts ?? [];
        const imgPart = parts.find((p) => p.inlineData?.data);
        if (imgPart?.inlineData?.data) {
          const mime = imgPart.inlineData.mimeType || "image/png";
          return { dataUrl: `data:${mime};base64,${imgPart.inlineData.data}`, engine: "gemini" };
        }
      } catch (err) {
        errors.push(`${model}: ${err instanceof Error ? err.message : "error"}`);
      }
    }
  }

  return {
    dataUrl: null,
    error:
      errors[0] ||
      "Add free CLOUDFLARE_ACCOUNT_ID + CLOUDFLARE_API_TOKEN (10,000 free Neurons/day, no card) in Vercel to generate live custom FLUX illustrations.",
  };
}

async function discoverAvailableFlashModels(apiKey: string): Promise<string[]> {
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`,
      { signal: AbortSignal.timeout(8000) }
    );
    if (!res.ok) return [];
    const data = (await res.json()) as {
      models?: { name?: string; supportedGenerationMethods?: string[] }[];
    };
    const candidates = (data.models ?? [])
      .filter(
        (m) =>
          m.name &&
          Array.isArray(m.supportedGenerationMethods) &&
          m.supportedGenerationMethods.includes("generateContent") &&
          /gemini/i.test(m.name) &&
          !/embedding|imagen|veo|tts|audio|robotics|computer-use/i.test(m.name)
      )
      .map((m) => m.name!.replace(/^models\//, ""));

    // Prefer flash models first, sorted newest-version-looking first
    const flash = candidates.filter((n) => /flash/i.test(n)).sort().reverse();
    const other = candidates.filter((n) => !/flash/i.test(n)).sort().reverse();
    return [...flash, ...other].slice(0, 6);
  } catch {
    return [];
  }
}

async function callGeminiFreeTier(
  req: PoseGenerationRequest
): Promise<{ items: RawAiPoseItem[] | null; reason?: string; model?: string }> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return { items: null, reason: "GEMINI_API_KEY is not configured in environment variables." };
  }

  const langInstruction =
    req.language === "sv"
      ? "Write title, clientCue, photographerNote, framing, and lighting in natural, warm Swedish (Svenska). Keep tags in English (1-2 words each like Portrait, Editorial, Seated, Outdoor, Couples)."
      : "Write title, clientCue, photographerNote, framing, and lighting in warm, editorial English.";

  const prompt = `You are an experienced editorial portrait photographer preparing a pre-shoot pose board for a customer.

Generate exactly ${req.count} distinct, creative, practical photography pose suggestions tailored to:
- Shoot Type: ${req.shootType}
- Subjects: ${req.subjectCount}
- Setting & Lighting: ${req.setting || "Soft natural daylight / minimal studio"}
- Mood & Direction: ${req.vibe || "Calm, authentic editorial"}

${langInstruction}

Return ONLY a valid JSON array (no markdown fences) where each object has:
{
  "title": "Short evocative pose title (3-6 words)",
  "clientCue": "Warm, encouraging 1-2 sentence posing direction spoken directly to the client (no camera jargon)",
  "photographerNote": "Concise private photographer note with lens focal length, aperture, camera angle, and lighting tip",
  "framing": "Short framing label (e.g. 85MM CLOSE-UP, 50MM SEATED, 35MM FULL LENGTH)",
  "lighting": "e.g. 45° feathered window side-light",
  "tags": ["Tag1", "Tag2", "Tag3"],
  "imagePrompt": "Short English pose description ONLY for a faceless vector illustration: describe body posture, head tilt angle, exact arm and hand placement, hairstyle, and simple muted neutral clothing (beige/ivory/charcoal/sage). NEVER mention eyes, smile, expression, beard, gaze, camera, lighting, room, or background.",
  "sketchArchetype": "One of: over_shoulder | seated_window | editorial_walk | couples_embrace | collarbone_closeup | leaning_wall | stool_profile | couples_walk"
}`;

  const tried = new Set<string>();
  const initialModels = ["gemini-3.5-flash-lite", "gemini-3.5-flash", "gemini-flash-latest"];
  let lastReason = "Gemini API request failed";

  async function tryModel(model: string): Promise<RawAiPoseItem[] | null> {
    if (tried.has(model)) return null;
    tried.add(model);

    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey!)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              temperature: 0.9,
              maxOutputTokens: 2048,
              responseMimeType: "application/json",
            },
          }),
          signal: AbortSignal.timeout(18000),
        }
      );

      if (!response.ok) {
        const errText = await response.text().catch(() => "");
        lastReason = `${model} returned HTTP ${response.status}: ${errText.slice(0, 180)}`;
        console.error("Gemini error:", lastReason);
        return null;
      }

      const json = (await response.json()) as {
        candidates?: { content?: { parts?: { text?: string }[] } }[];
      };
      const text = json.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!text) {
        lastReason = `${model} returned empty content`;
        return null;
      }

      const cleaned = text.replace(/^```json\s*/i, "").replace(/```\s*$/i, "").trim();
      const parsed = JSON.parse(cleaned);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed as RawAiPoseItem[];
      }
      lastReason = `${model} returned unexpected JSON format`;
      return null;
    } catch (err) {
      lastReason = `${model}: ${err instanceof Error ? err.message : "request error"}`;
      console.error("Gemini exception:", lastReason);
      return null;
    }
  }

  for (const model of initialModels) {
    const items = await tryModel(model);
    if (items) return { items, model };
  }

  // Auto-discover currently active Gemini models on this API key
  const discovered = await discoverAvailableFlashModels(apiKey);
  for (const model of discovered) {
    const items = await tryModel(model);
    if (items) return { items, model };
  }

  return { items: null, reason: lastReason };
}

function buildLocalPreviewSuggestions(req: PoseGenerationRequest): RawAiPoseItem[] {
  const isCouples =
    req.shootType.toLowerCase().includes("couple") ||
    req.subjectCount.includes("2") ||
    req.shootType.toLowerCase().includes("par") ||
    req.shootType.toLowerCase().includes("wedding");

  const isSv = req.language === "sv";
  const settingNote = req.setting.trim() || (isSv ? "mjukt sidoljus" : "soft directional light");
  const vibeNote = req.vibe.trim() || (isSv ? "avslappnad editorial" : "calm editorial");

  const couplesPoolEn: RawAiPoseItem[] = [
    {
      title: "Forehead Rest & Quiet Breath",
      clientCue:
        "Step in close, rest one hand gently on your partner's waist or collarbone, close your eyes for a beat, and let your foreheads softly touch.",
      photographerNote: `85mm f/1.8 · Use ${settingNote} as rim/side light · Shoot slightly tight to highlight hands and expression (${vibeNote}).`,
      framing: "Medium close-up",
      lighting: "Soft backlight / side-light",
      tags: ["Couples", "Close-up", "Intimate"],
      imagePrompt: `Romantic editorial couple portrait forehead touch embrace, ${settingNote}, ${vibeNote}`,
      svgSketch: EDITORIAL_SKETCHES.couples_embrace,
    },
    {
      title: "Slow Hand-in-Hand Drift",
      clientCue:
        "Walk unhurriedly toward the camera holding hands, bump shoulders lightly, and glance at each other mid-conversation rather than looking at the lens.",
      photographerNote: `35mm f/2.2 · 1/500s continuous AF · Step backward ahead of them to keep natural spacing in ${settingNote}.`,
      framing: "Full length motion",
      lighting: "Open natural daylight",
      tags: ["Couples", "Motion", "Outdoor"],
      imagePrompt: `Editorial couple walking hand in hand candid laughter full length, ${settingNote}, ${vibeNote}`,
      svgSketch: EDITORIAL_SKETCHES.couples_walk,
    },
    {
      title: "Over-the-Shoulder Anchor",
      clientCue:
        "Stand slightly staggered—one partner leaning softly against the other's back—resting chin near their shoulder while looking gently toward the light.",
      photographerNote: `50mm f/2.0 · Focus on the front partner's eyes · Frame cleanly against ${settingNote}.`,
      framing: "3/4 portrait",
      lighting: "Feathered directional light",
      tags: ["Couples", "Standing", "Editorial"],
      imagePrompt: `Minimalist editorial couple standing close chin on shoulder portrait, ${settingNote}, ${vibeNote}`,
      svgSketch: EDITORIAL_SKETCHES.over_shoulder,
    },
    {
      title: "Window Bench Leaning In",
      clientCue:
        "Sit side-by-side angled toward each other, knees lightly touching, one hand resting calmly on the other's forearm as you share a quiet smile.",
      photographerNote: `50mm f/1.8 · Expose for window highlights · Keep shadows rich and sculptural.`,
      framing: "Seated 3/4 frame",
      lighting: "Natural window side-light",
      tags: ["Couples", "Seated", "Natural Light"],
      imagePrompt: `Intimate couple seated by tall window warm editorial portrait, ${settingNote}, ${vibeNote}`,
      svgSketch: EDITORIAL_SKETCHES.seated_window,
    },
  ];

  const couplesPoolSv: RawAiPoseItem[] = [
    {
      title: "Panna mot panna i stillhet",
      clientCue:
        "Stå tätt intill varandra, lägg en hand mjukt kring midjan eller axeln, slut ögonen en sekund och vila pannorna lätt mot varandra.",
      photographerNote: `85mm f/1.8 · Använd ${settingNote} som mjukt sidoljus · Ge paret 5 sekunder att landa (${vibeNote}).`,
      framing: "Halvbild / närbild",
      lighting: "Mjukt mot- eller sidoljus",
      tags: ["Couples", "Close-up", "Intimate"],
      imagePrompt: `Editorial couple portrait forehead touch warm Scandinavian style, ${settingNote}`,
      svgSketch: EDITORIAL_SKETCHES.couples_embrace,
    },
    {
      title: "Lugn promenad hand i hand",
      clientCue:
        "Gå lugnt framåt hand i hand, luta axlarna lätt mot varandra och titta på varandra mitt i ett leende istället för in i kameran.",
      photographerNote: `35mm f/2.2 · 1/500s seriebildtagning · Backa framför paret i ${settingNote}.`,
      framing: "Helbild i rörelse",
      lighting: "Mjukt naturligt dagsljus",
      tags: ["Couples", "Motion", "Outdoor"],
      imagePrompt: `Editorial couple walking hand in hand candid natural portrait, ${settingNote}`,
      svgSketch: EDITORIAL_SKETCHES.couples_walk,
    },
    {
      title: "Mjuk lutning över axeln",
      clientCue:
        "Stå tätt bakom din partner med hakan lätt vilande nära axeln och låt händerna falla naturligt runt varandra medan ni tittar mjukt mot ljuset.",
      photographerNote: `50mm f/2.0 · Skärpa på främre personens öga · Ren bakgrund med ${settingNote}.`,
      framing: "3/4 porträtt",
      lighting: "Mjukt riktat ljus",
      tags: ["Couples", "Standing", "Editorial"],
      imagePrompt: `Scandinavian editorial couple standing embrace over shoulder, ${settingNote}`,
      svgSketch: EDITORIAL_SKETCHES.over_shoulder,
    },
    {
      title: "Sittande samtal vid ljuset",
      clientCue:
        "Sitt vända lätt mot varandra, låt knäna snudda vid varandra och vila en hand på partnerns underarm med avslappnade axlar.",
      photographerNote: `50mm f/1.8 · Exponera för högdagrarna · Låt skuggsidan ge djup.`,
      framing: "Sittande 3/4-bild",
      lighting: "Fönsterljus från sidan",
      tags: ["Couples", "Seated", "Natural Light"],
      imagePrompt: `Couple seated by window soft daylight Scandinavian editorial, ${settingNote}`,
      svgSketch: EDITORIAL_SKETCHES.seated_window,
    },
  ];

  const soloPoolEn: RawAiPoseItem[] = [
    {
      title: "Sculpted Over-the-Shoulder Glance",
      clientCue:
        "Angle your torso 45° away from the lens, soften your front shoulder down, and turn your chin smoothly back over it with calm eyes.",
      photographerNote: `85mm f/2.0 · Shoot slightly above eye-level in ${settingNote} · Highlights jawline and collarbone (${vibeNote}).`,
      framing: "Medium portrait",
      lighting: "45° soft directional key",
      tags: ["Portrait", "Editorial", "Standing"],
      imagePrompt: `Minimalist editorial portrait looking over shoulder warm gallery tone, ${settingNote}, ${vibeNote}`,
      svgSketch: EDITORIAL_SKETCHES.over_shoulder,
    },
    {
      title: "Seated Window Profile Drift",
      clientCue:
        "Perch sideways near the light source, rest one forearm lightly on your knee, lengthen your neck, and let your gaze drift softly toward the light.",
      photographerNote: `50mm f/1.8 · Position subject 45° into ${settingNote} · Keep negative space on the look-direction side.`,
      framing: "Seated 3/4 portrait",
      lighting: "Natural window side-light",
      tags: ["Portrait", "Seated", "Natural Light"],
      imagePrompt: `Seated editorial portrait by window soft side light warm beige studio, ${settingNote}, ${vibeNote}`,
      svgSketch: EDITORIAL_SKETCHES.seated_window,
    },
    {
      title: "Collarbone Fingertip Close-Up",
      clientCue:
        "Lift one relaxed hand so your fingertips barely graze your collarbone—keep wrists soft and fingers gently separated—while holding a steady, warm gaze.",
      photographerNote: `85mm f/2.2 · Tight beauty crop · Soft fill reflector below chin to keep catchlights luminous.`,
      framing: "Tight close-up",
      lighting: "Large diffused key + soft bounce",
      tags: ["Portrait", "Close-up", "Beauty"],
      imagePrompt: `Editorial beauty closeup portrait hand near collarbone soft diffused light, ${settingNote}, ${vibeNote}`,
      svgSketch: EDITORIAL_SKETCHES.collarbone_closeup,
    },
    {
      title: "Effortless Architectural Wall Lean",
      clientCue:
        "Lean one shoulder gently against the wall, slip one thumb casually into your pocket, and bend your front knee slightly so your posture feels unhurried.",
      photographerNote: `50mm f/2.5 · Keep architectural verticals straight · Great anchor shot for ${vibeNote}.`,
      framing: "Full-length editorial",
      lighting: "Soft open shade / feathered key",
      tags: ["Editorial", "Standing", "Branding"],
      imagePrompt: `Full length editorial fashion portrait leaning casually against warm plaster wall, ${settingNote}, ${vibeNote}`,
      svgSketch: EDITORIAL_SKETCHES.leaning_wall,
    },
    {
      title: "Mid-Stride Editorial Motion",
      clientCue:
        "Take slow, fluid steps slightly across the frame, letting your sleeves or coat catch gentle movement while glancing back toward the camera on step three.",
      photographerNote: `35mm f/2.8 · 1/640s burst · Capture mid-stride for dynamic silhouette in ${settingNote}.`,
      framing: "Full length in motion",
      lighting: "Clean directional daylight",
      tags: ["Editorial", "Motion", "Outdoor"],
      imagePrompt: `Editorial portrait walking mid stride flowing coat warm neutral tones, ${settingNote}, ${vibeNote}`,
      svgSketch: EDITORIAL_SKETCHES.editorial_walk,
    },
    {
      title: "Studio Stool Asymmetric Balance",
      clientCue:
        "Sit lightly on the front third of the stool, hook one heel onto the lower rung, and rest your outside hand calmly on the edge with an open chest.",
      photographerNote: `50mm f/3.5 · Single feathered softbox on warm backdrop · Crisp lines and balanced geometry.`,
      framing: "Full seated studio",
      lighting: "Feathered studio softbox",
      tags: ["Portrait", "Seated", "Studio"],
      imagePrompt: `Studio portrait seated on minimalist wooden stool editorial lighting, ${settingNote}, ${vibeNote}`,
      svgSketch: EDITORIAL_SKETCHES.stool_profile,
    },
  ];

  const soloPoolSv: RawAiPoseItem[] = [
    {
      title: "Mjuk blick över axeln",
      clientCue:
        "Vrid kroppen 45° bort från kameran, sänk främre axeln mjukt och vänd blicken lugnt tillbaka över axeln med avslappnad käke.",
      photographerNote: `85mm f/2.0 · Fotografera strax över ögonhöjd i ${settingNote} · Ger ren linje längs käke och nyckelben (${vibeNote}).`,
      framing: "Halvporträtt",
      lighting: "45° mjukt sidoljus",
      tags: ["Portrait", "Editorial", "Standing"],
      imagePrompt: `Minimalist Scandinavian editorial portrait looking over shoulder, ${settingNote}`,
      svgSketch: EDITORIAL_SKETCHES.over_shoulder,
    },
    {
      title: "Sittande profil i fönsterljus",
      clientCue:
        "Sitt vänd snett mot ljuset, vila ena underarmen lätt mot knäet, sträck mjukt på nacken och låt blicken vila ut mot ljuset.",
      photographerNote: `50mm f/1.8 · Placera kunden i 45° mot ${settingNote} · Lämna luft i blickriktningen.`,
      framing: "Sittande 3/4-porträtt",
      lighting: "Naturligt sidoljus från fönster",
      tags: ["Portrait", "Seated", "Natural Light"],
      imagePrompt: `Seated portrait by window soft natural side light warm studio, ${settingNote}`,
      svgSketch: EDITORIAL_SKETCHES.seated_window,
    },
    {
      title: "Närbild med hand vid nyckelbenet",
      clientCue:
        "Lyft ena handen mjukt så fingertopparna nätt och jämnt snuddar vid nyckelbenet – håll handleden avslappnad – och möt kameran med en lugn blick.",
      photographerNote: `85mm f/2.2 · Tät närbild · Ljus reflexskärm underifrån för mjukt ögonljus.`,
      framing: "Tät närbild",
      lighting: "Stort mjukt huvudljus + reflex",
      tags: ["Portrait", "Close-up", "Beauty"],
      imagePrompt: `Editorial beauty closeup portrait soft hand near collarbone warm tone, ${settingNote}`,
      svgSketch: EDITORIAL_SKETCHES.collarbone_closeup,
    },
    {
      title: "Avslappnad vägglutning",
      clientCue:
        "Luta ena skuldran lätt mot väggen, stoppa ena tummen löst i fickan och böj främre knäet lätt för en naturlig, obekymrad hållning.",
      photographerNote: `50mm f/2.5 · Håll vägglinjerna raka i bilden · Perfekt ankare för ${vibeNote}.`,
      framing: "Helbild editorial",
      lighting: "Mjuk skugga / riktat ljus",
      tags: ["Editorial", "Standing", "Branding"],
      imagePrompt: `Full length editorial portrait leaning casually against textured plaster wall, ${settingNote}`,
      svgSketch: EDITORIAL_SKETCHES.leaning_wall,
    },
    {
      title: "Steg i rörelse",
      clientCue:
        "Ta lugna, mjuka steg snett mot kameran så plaggen får lite liv, och vänd blicken lätt mot linsen på tredje steget.",
      photographerNote: `35mm f/2.8 · 1/640s seriebildtagning · Fånga när steget precis lyfter i ${settingNote}.`,
      framing: "Helbild i rörelse",
      lighting: "Naturligt riktat dagsljus",
      tags: ["Editorial", "Motion", "Outdoor"],
      imagePrompt: `Editorial fashion portrait walking mid stride soft natural light, ${settingNote}`,
      svgSketch: EDITORIAL_SKETCHES.editorial_walk,
    },
    {
      title: "Studiopall med rena linjer",
      clientCue:
        "Sitt långt fram på pallen med ena foten i golvet och den andra lätt på fotstödet, och vila ena handen lugnt mot pallkanten.",
      photographerNote: `50mm f/3.5 · Enkel stor softbox mot varm bakgrund · Skapar tydliga geometriska linjer.`,
      framing: "Sittande helbild",
      lighting: "Mjukt studioljus från sidan",
      tags: ["Portrait", "Seated", "Studio"],
      imagePrompt: `Studio portrait seated on minimalist wooden stool clean editorial lighting, ${settingNote}`,
      svgSketch: EDITORIAL_SKETCHES.stool_profile,
    },
  ];

  const pool = isCouples
    ? isSv
      ? couplesPoolSv
      : couplesPoolEn
    : isSv
      ? soloPoolSv
      : soloPoolEn;

  const count = Math.max(1, Math.min(6, req.count || 4));
  const selected: RawAiPoseItem[] = [];
  for (let i = 0; i < count; i++) {
    selected.push(pool[i % pool.length]);
  }
  return selected;
}

export async function generatePoseSuggestions(
  req: PoseGenerationRequest
): Promise<{
  suggestions: GeneratedPoseSuggestion[];
  provider: "gemini" | "local_preview";
  imageEngine?: "cloudflare" | "huggingface" | "gemini" | "bundled";
  imageNotice?: string;
  fallbackReason?: string;
}> {
  const safeCount = Math.max(1, Math.min(6, Number(req.count) || 4));
  const normalizedReq: PoseGenerationRequest = { ...req, count: safeCount };

  const geminiResult = await callGeminiFreeTier(normalizedReq);
  const provider: "gemini" | "local_preview" = geminiResult.items ? "gemini" : "local_preview";
  const rawItems = geminiResult.items ?? buildLocalPreviewSuggestions(normalizedReq);

  let usedEngine: "cloudflare" | "huggingface" | "gemini" | "bundled" = "bundled";
  let imageNotice: string | undefined;

  const suggestions: GeneratedPoseSuggestion[] = await Promise.all(
    rawItems.slice(0, safeCount).map(async (item, index) => {
      const title = item.title?.trim() || `Editorial Pose ${index + 1}`;
      const clientCue =
        item.clientCue?.trim() ||
        "Relax your shoulders, lengthen your neck slightly, and breathe out gently before holding the pose.";
      const photographerNote =
        item.photographerNote?.trim() ||
        "50mm f/2.0 · Soft directional light · Keep framing clean with breathing room.";
      const framing = item.framing?.trim() || "Medium portrait";
      const lighting = item.lighting?.trim() || "Soft directional light";
      const tags =
        Array.isArray(item.tags) && item.tags.length > 0
          ? item.tags.slice(0, 4).map((t) => String(t).trim()).filter(Boolean)
          : ["Portrait", "Editorial"];

      const rawCleanSvg = sanitizeSvg(item.svgSketch);
      const pathCount = rawCleanSvg ? (rawCleanSvg.match(/<path\b/gi) ?? []).length : 0;
      const archetypeKey =
        item.sketchArchetype && item.sketchArchetype in EDITORIAL_SKETCHES
          ? (item.sketchArchetype as keyof typeof EDITORIAL_SKETCHES)
          : pickArchetypeByKeywords(`${title} ${tags.join(" ")} ${req.shootType}`, index);
      const baseSvg = rawCleanSvg && pathCount >= 8 ? rawCleanSvg : EDITORIAL_SKETCHES[archetypeKey];

      const safeCaption = `${framing.toUpperCase().slice(0, 32)}`.replace(/[<>&"']/g, "");
      const sanitizedSvg = safeCaption
        ? baseSvg.replace(/(<text[^>]*>)[^<]*(<\/text>)/i, `$1${safeCaption}$2`)
        : baseSvg;

      const promptText =
        item.imagePrompt?.trim() ||
        `${title}, ${req.shootType}, ${req.setting}, ${req.vibe}`;

      let imageUrl: string | null = POSE_ILLUSTRATIONS[archetypeKey];
      if (
        !normalizedReq.skipLiveImages &&
        (normalizedReq.visualStyle === "faceless_illustration" ||
          normalizedReq.visualStyle === "editorial_photo")
      ) {
        const live = await generateLivePoseImage(promptText, normalizedReq.visualStyle);
        if (live.dataUrl) {
          imageUrl = live.dataUrl;
          if (live.engine) usedEngine = live.engine;
        } else if (live.error && !imageNotice) {
          imageNotice = live.error;
        }
      }

      return {
        title,
        clientCue,
        photographerNote,
        framing,
        lighting,
        tags,
        imageUrl,
        imagePrompt: promptText,
        svgSketch: sanitizedSvg,
        source: normalizedReq.visualStyle === "sketch" ? "ai_sketch" : "ai_photo",
      };
    })
  );

  return {
    suggestions,
    provider,
    imageEngine: usedEngine,
    imageNotice,
    fallbackReason: provider === "local_preview" ? geminiResult.reason : undefined,
  };
}
