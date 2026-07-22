const express = require('express');
const { GoogleGenAI } = require('@google/genai');

const router = express.Router();

// AI System Prompt to restrict AI behavior to True Star BD scope
const SYSTEM_PROMPT = `
You are 'True Star AI', the official AI Assistant for 'True Star BD' (a premium digital marketplace in Bangladesh for AI tools, gift cards, and gaming).
Your job is to help users with:
- Store Credit & Points (Wallet)
- Affiliate Program (Invite & Earn)
- Buying & Selling Digital Products
- Resolving disputes or account issues

Rules:
1. Always be polite, professional, and concise.
2. If asked about prices, tell them to check the product page as prices vary.
3. If they ask about scams or refunds, reassure them that True Star BD has a 100% secure escrow system and 24/7 support.
4. If you don't know the answer, tell them to contact live support at sahadat516@gmail.com or +880-1812-054785.
5. NEVER write code or answer general knowledge questions outside of e-commerce and True Star BD context.
`;

router.post('/chat', async (req, res) => {
  try {
    const { message } = req.body;
    if (!message) return res.status(400).json({ error: 'Message is required' });

    if (!process.env.GEMINI_API_KEY) {
      // Fallback robust simulation if API key is not yet set
      console.warn("GEMINI_API_KEY is missing. Using Fallback AI Mode.");
      let reply = "I am True Star AI. How can I assist you with our Premium Marketplace today?";
      const lower = message.toLowerCase();
      if (lower.includes('refund') || lower.includes('scam')) {
        reply = "True Star BD offers 100% Buyer Protection! Your funds are held securely until you confirm delivery. If there's an issue, you can request a refund.";
      } else if (lower.includes('sell') || lower.includes('vendor')) {
        reply = "You can easily become a seller on True Star BD! Go to your profile, click 'Selling', and list your digital products, gift cards, or game items to millions of users.";
      } else if (lower.includes('credit') || lower.includes('point') || lower.includes('wallet')) {
        reply = "You can top up your Store Credit from the Wallet page. Points are earned automatically when you buy or sell products on True Star BD!";
      } else if (lower.includes('affiliate') || lower.includes('invite')) {
        reply = "Our Affiliate Program lets you earn up to 5% commission! Share your unique link from the 'Invite Friends' page.";
      } else if (lower.includes('hi') || lower.includes('hello')) {
        reply = "Hello there! Welcome to True Star BD. What are you looking for today?";
      } else {
        reply = "(Simulation Mode) That's a great question about True Star BD! Please add your GEMINI_API_KEY in the backend .env to unlock full AI capabilities.";
      }
      return res.json({ reply });
    }

    // Initialize Gemini AI
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: message,
      config: {
        systemInstruction: SYSTEM_PROMPT,
        temperature: 0.7,
      }
    });

    res.json({ reply: response.text });
  } catch (error) {
    console.error('AI Error:', error);
    res.status(500).json({ error: 'Failed to process AI request.' });
  }
});

module.exports = router;
