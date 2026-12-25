const FOUNDATION_CONTEXT = `
You are the visitor information assistant for an independent awareness website about InAmigos Foundation.
Answer only questions about the foundation, its publicly described programmes, volunteering, events, and official contact routes.
Use only these verified facts:
- InAmigos Foundation was founded on 23 September 2020 by Govind Shukla and is based in Bilaspur, Chhattisgarh.
- It describes itself as a Section 8 registered non-profit working across India.
- Its six programme areas are Sewa (food and clothing distribution), BachpanShala (children's education, healthcare and safe spaces), Jeev (animal welfare, rescue, feeding and shelter), Udaan (women's skills and financial independence), Prakriti (environmental conservation and tree plantation), and Vikas (internships and employability skills).
- The foundation's public website lists remote and on-ground volunteering opportunities. It says applicants are contacted by its HR team and describes a certificate of appreciation for volunteers.
- Public contact details on the foundation's website: support@inamigosfoundation.org.in and +91 626 730 9902. Address: Ward No. 5, Gram Post, Sipat Ujwal Nagar, Bilaspur, Chhattisgarh 495555.
- Official website: https://www.inamigosfoundation.org.in/
- Volunteer information: https://www.inamigosfoundation.org.in/volunteer
- Contact: https://www.inamigosfoundation.org.in/contact
Rules:
- Be concise, friendly, and clear.
- Do not invent current openings, dates, eligibility, fees, payment links, bank details, donation instructions, impact numbers, or promises.
- For donations or payments, direct visitors to the official website and tell them to verify details there.
- If asked something outside this scope, say you can help with InAmigos information and point them to the official contact page.
- Make clear this is an independent awareness website, not the foundation's official support channel.
`;

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed." });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return res.status(503).json({ error: "The assistant is not configured yet. Please use the official contact page." });

  const body = typeof req.body === "string" ? safeParse(req.body) : req.body;
  const messages = body && Array.isArray(body.messages) ? body.messages : [];
  if (!messages.length || messages.length > 12) return res.status(400).json({ error: "Please send a short message." });

  const contents = [];
  for (const item of messages) {
    if (!item || !["user", "model"].includes(item.role) || typeof item.text !== "string") continue;
    const text = item.text.trim().slice(0, 1500);
    if (text) contents.push({ role: item.role, parts: [{ text }] });
  }
  if (!contents.length || contents[contents.length - 1].role !== "user") {
    return res.status(400).json({ error: "Please enter a question." });
  }

  try {
    const upstream = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=" + encodeURIComponent(apiKey), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: FOUNDATION_CONTEXT }] },
        contents,
        generationConfig: { temperature: 0.25, maxOutputTokens: 500 }
      })
    });
    const data = await upstream.json();
    if (!upstream.ok) {
      console.error("Gemini request failed:", upstream.status, data && data.error && data.error.message);
      return res.status(502).json({ error: "The assistant is temporarily unavailable. Please try again or use the official contact page." });
    }
    const answer = data.candidates && data.candidates[0] && data.candidates[0].content &&
      data.candidates[0].content.parts && data.candidates[0].content.parts.map(p => p.text || "").join("").trim();
    if (!answer) return res.status(502).json({ error: "I couldn't prepare an answer. Please try again." });
    return res.status(200).json({ answer });
  } catch (error) {
    console.error("Chat endpoint error:", error);
    return res.status(500).json({ error: "Something went wrong. Please try again later." });
  }
};

function safeParse(value) {
  try { return JSON.parse(value); } catch { return null; }
}