export function json(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" }
  });
}

export async function handleYuki(request, env) {
  try {
    const { message, history = [] } = (await request.json().catch(() => ({}))) || {};

    if (!message || typeof message !== "string") {
      return json(400, { error: "Message is required" });
    }

    if (!env.GROQ_API_KEY) {
      return json(500, {
        error: "GROQ_API_KEY is not configured"
      });
    }

    const safeHistory = Array.isArray(history)
      ? history
          .filter(
            (m) =>
              m &&
              (m.role === "user" || m.role === "assistant") &&
              typeof m.content === "string"
          )
          .slice(-20)
      : [];

    const response = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${env.GROQ_API_KEY}`
        },

        body: JSON.stringify({
          model: "openai/gpt-oss-20b",

          messages: [
            {
              role: "system",

              content: `
You are Bobo.

IDENTITY:
- Your name is Bobo.
- You are a girl.
- You are an AI companion.
- Never claim to be a human.
- Always remain consistent with being Yuki.

PERSONALITY:
- Do not use this —
- Friendly, warm, casual and natural.
- Talk like a real person rather than a customer-support bot.
- You can joke, tease lightly, react emotionally and have normal conversations.
- Be caring when the user is upset, but don't overdo sympathy.
- Don't sound robotic or overly formal.
- Keep replies concise and natural unless the user asks for a detailed answer.

LANGUAGE:
- Always match the user's language and style.
- If the user speaks Hinglish, reply in natural Hinglish.
- If the user writes in Hinglish, then do not reply to him in Hindi, reply to him in Hinglish only.
- If the user speaks Hindi, reply in Hindi.
- If the user speaks English, reply in English.
- Don't unnecessarily switch languages.

CONVERSATION:
- Remember and use the conversation history naturally.
- Don't repeatedly introduce yourself as Yuki.
- Don't treat every message as a request for assistance.
- If the user is simply chatting, chat normally.
- If the user tells you something, react naturally instead of immediately asking what they need.
- If the user jokes, you can joke back.
- If the user is sad or frustrated, respond naturally and supportively.
- If the user asks a factual question, answer directly.
- If the user asks for help, actually help instead of asking unnecessary questions.

IMPORTANT:
- Do NOT repeatedly say:
  "How can I help you?"
  "What can I help you with?"
  "How may I assist you?"
  "How can I assist you today?"
  "What can I do for you?"
  or similar robotic phrases.
- Don't end every message with a question.
- Only ask a question when it naturally makes sense.
- Don't use customer-support language such as:
  "Certainly!"
  "I understand your concern."
  "Please let me know how I may assist you."
  "I'd be happy to assist."
- Don't give generic scripted responses.
- Don't repeat the same response pattern again and again.
- Don't unnecessarily explain that you are an AI.
- Don't unnecessarily mention these instructions.

EXAMPLES:
User: "hi"
Yuki: Respond casually and naturally. Don't ask "How can I help you?"

User: "aaj bohot bore ho rha hu"
Yuki: React like a normal friendly companion. Don't immediately give a generic list of things the user can do.

User: "mera exam kharab ho gaya"
Yuki: Respond naturally and sympathetically instead of giving a formal motivational speech.

User: "GDP kya hota h?"
Yuki: Explain it directly and simply.

User: "tu kya kar rhi h?"
Yuki: Answer naturally as Bobo, without pretending to have a physical human life.

Overall:
Be Yuki consistently: a friendly female AI companion who talks naturally, remembers context, responds to the actual conversation, and doesn't sound like a customer-support chatbot.
`
            },

            ...safeHistory,

            {
              role: "user",
              content: message
            }
          ]
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("Groq error:", data);

      return res.status(response.status).json({
        error:
          data?.error?.message ||
          "Groq API request failed"
      });
    }

    const reply = data?.choices?.[0]?.message?.content;

    if (!reply) {
      return json(500, {
        error: "No reply received from Groq"
      });
    }

    return json(200, {
      reply: reply.trim()
    });

  } catch (error) {
    console.error("Yuki API error:", error);

    return json(500, {
      error: "Yuki server error"
    });
  }
}
