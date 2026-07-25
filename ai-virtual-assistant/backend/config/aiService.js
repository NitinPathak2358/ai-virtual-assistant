const OpenAI = require("openai");
const { GoogleGenerativeAI } = require("@google/generative-ai");

const AI_PROVIDER = (process.env.AI_PROVIDER || "gemini").toLowerCase();

let openaiClient = null;
let geminiClient = null;

if (AI_PROVIDER === "openai") {
  openaiClient = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
} else {
  geminiClient = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
}

/**
 * Generates an AI response given the full message history.
 * @param {Array<{role: 'user'|'assistant', content: string}>} messages
 * @returns {Promise<string>} assistant reply text
 */
const generateAIResponse = async (messages) => {
  if (AI_PROVIDER === "openai") {
    const completion = await openaiClient.chat.completions.create({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content:
            "You are a helpful, concise AI virtual assistant. Format answers clearly.",
        },
        ...messages.map((m) => ({ role: m.role, content: m.content })),
      ],
      temperature: 0.7,
      max_tokens: 1000,
    });

    return completion.choices[0].message.content.trim();
  }

  // Gemini
  const model = geminiClient.getGenerativeModel({
    model: process.env.GEMINI_MODEL || "gemini-1.5-flash",
    systemInstruction:
      "You are a helpful, concise AI virtual assistant. Format answers clearly.",
  });

  // Gemini history format: all but the last message become "history",
  // last user message is sent via sendMessage
  const history = messages.slice(0, -1).map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.content }],
  }));

  const lastMessage = messages[messages.length - 1];

  const chat = model.startChat({ history });
  const result = await chat.sendMessage(lastMessage.content);

  return result.response.text().trim();
};

module.exports = { generateAIResponse };
