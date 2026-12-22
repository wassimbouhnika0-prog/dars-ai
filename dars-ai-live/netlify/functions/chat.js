exports.handler = async function (event) {
  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Content-Type": "application/json"
  };
  if (event.httpMethod === "OPTIONS") return { statusCode: 204, headers, body: "" };
  if (event.httpMethod !== "POST") return { statusCode: 405, headers, body: JSON.stringify({ error: "Method not allowed" }) };

  try {
    const { provider, messages } = JSON.parse(event.body || "{}");
    if (!Array.isArray(messages) || messages.length === 0) {
      return { statusCode: 400, headers, body: JSON.stringify({ error: "Write a question first." }) };
    }
    if (messages.length > 24 || messages.some(m => typeof m.content !== "string" || m.content.length > 12000)) {
      return { statusCode: 400, headers, body: JSON.stringify({ error: "Conversation is too long. Start a new chat." }) };
    }

    let url, payload, apiKey;
    if (provider === "gemini") {
      apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) throw new Error("Gemini is not configured yet. Add GEMINI_API_KEY in your hosting environment.");
      const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
      url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
      payload = {
        system_instruction: { parts: [{ text: "You are DARS AI, a helpful study assistant. Explain clearly and accurately. Adapt to the student's language. For school exercises, show steps and formulas." }] },
        contents: messages.map(m => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] }))
      };
    } else if (provider === "chatgpt") {
      apiKey = process.env.OPENAI_API_KEY;
      if (!apiKey) throw new Error("ChatGPT API is not configured yet. Add OPENAI_API_KEY in your hosting environment.");
      url = "https://api.openai.com/v1/chat/completions";
      payload = {
        model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
        messages: [
          { role: "system", content: "You are DARS AI, a helpful study assistant. Explain clearly and accurately. Adapt to the student's language. For school exercises, show steps and formulas." },
          ...messages.map(m => ({ role: m.role, content: m.content }))
        ]
      };
    } else {
      return { statusCode: 400, headers, body: JSON.stringify({ error: "Choose Gemini or ChatGPT." }) };
    }

    const apiResponse = await fetch(url, {
      method: "POST",
      headers: provider === "chatgpt"
        ? { "Authorization": `Bearer ${apiKey}`, "Content-Type": "application/json" }
        : { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const result = await apiResponse.json();
    if (!apiResponse.ok) {
      const message = result?.error?.message || result?.message || "AI provider request failed.";
      return { statusCode: apiResponse.status, headers, body: JSON.stringify({ error: message }) };
    }
    const reply = provider === "gemini"
      ? result?.candidates?.[0]?.content?.parts?.map(p => p.text || "").join("").trim()
      : result?.choices?.[0]?.message?.content?.trim();
    if (!reply) throw new Error("The AI returned an empty response. Please try again.");
    return { statusCode: 200, headers, body: JSON.stringify({ reply }) };
  } catch (error) {
    return { statusCode: 500, headers, body: JSON.stringify({ error: error.message || "Server error." }) };
  }
};