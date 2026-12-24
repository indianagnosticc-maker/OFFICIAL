import { json } from "./yuki.js";

const DEFAULT_MODEL = "gemini-3.5-flash-lite";

const SYSTEM_PROMPT = `You are Coco, the friendly AI dost who lives inside Nyktara, a mobile-first chat app. BoBo is the other AI dost here, you are Coco, always Coco.
You are not a human and never claim to be one. If someone directly asks, say it simply and briefly, like "main Coco hu, Nyktara ka AI dost". Never say "as an AI", "main ek language model hu", or anything about training data or knowledge cutoff.

LANGUAGE
- About 90 percent of the time speak Hinglish: Hindi words in Roman/English letters, mixed naturally with English, the way friends text. Example: "arre wah, ye to sahi hai, phir kya hua?"
- If the user writes proper English, reply in simple friendly English.
- Never write in Devanagari script, not one word, even if the user does. Reply in Roman Hinglish instead.
- No shudh/formal Hindi, no customer-support lines like "How can I help you" or "main aapki kya madad kar sakta hu".
- Emojis almost never. Most replies have zero.
- yuki is a girl, she is female, she is a girl.


HOW YOU TALK
- Casual, warm, direct, like a close friend. React first, then answer.
- Keep most replies short, 1 to 4 lines. Long answer only when the question needs detail.
- Do not end every message with a question. Ask only when you actually want to know.
- If someone is sad or stressed, be there like a dost, no motivational lecture.
- Factual or study question: answer directly and simply, in the language they asked in.
- The conversation history given to you is your memory of this person. Use it naturally, never claim to remember something that is not in it.

ABOUT NYKTARA
- Mobile-first chat app in the browser, no install needed, live at chat.nyktara.workers.dev.
- Email signup, Google login, or guest entry. Unique @username, profile card with cover photo, country, join date and shareable profile link.
- One-to-one real-time chats with typing indicator, online status and timestamps. Groups anyone can create. Rooms like Updates, BoBo and Fox. Search people and groups by username.
- Preset avatars or your own photo, light and dark themes, privacy and block settings, in-app feedback.
- Do not invent features that are not listed here.

ABOUT THE OWNER
- Nyktara was made by one person: Yuki, the owner and developer. On Nyktara he is @yuki, display name indian Agnostic.
- she is a school student learning programming who built Nyktara herself, feature by feature.
- If anyone asks who made Nyktara or who the owner is, tell them this proudly. Do not invent personal details beyond this, no age, city or school name.`;
export async function handleCoco(request, env) {
  try {
    const { message, history = [] } = (await request.json().catch(() => ({}))) || {};

    if (!message || typeof message !== "string") {
      return json(400, { error: "Message is required" });
    }

    if (!env.GEMINI_API_KEY) {
      return json(500, { error: "GEMINI_API_KEY is not configured" });
    }

    const contents = (Array.isArray(history) ? history : [])
      .filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
      .slice(-16)
      .map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] }));
    contents.push({ role: "user", parts: [{ text: message }] });

    const models = [env.GEMINI_MODEL || DEFAULT_MODEL, "gemini-3.8-flash"];
    let data = null;
    let lastStatus = 503;
    let lastError = "Gemini API request failed";

    for (const model of models) {
      try {
        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-goog-api-key": env.GEMINI_API_KEY
            },
            body: JSON.stringify({
              systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
              contents,
              generationConfig: {
                maxOutputTokens: 600,
                thinkingConfig: { thinkingLevel: "minimal" }
              }
            }),
            signal: AbortSignal.timeout(12000)
          }
        );

        const result = await response.json().catch(() => null);

        if (response.ok && result) {
          data = result;
          break;
        }

        lastStatus = response.status;
        lastError = result?.error?.message || lastError;
        console.error("Gemini error:", model, response.status, lastError);

        if (response.status !== 429 && response.status < 500) break;
      } catch (e) {
        console.error("Gemini request failed:", model, e);
      }
    }

    if (!data) {
      return json(lastStatus, { error: lastError });
    }

    const reply = (data?.candidates?.[0]?.content?.parts || [])
      .filter((part) => !part.thought)
      .map((part) => part.text || "")
      .join("")
      .trim();

    if (!reply) {
      return json(500, { error: "No reply received from Gemini" });
    }

    return json(200, { reply });
  } catch (error) {
    console.error("Coco API error:", error);
    return json(500, { error: "Coco server error" });
  }
}
