import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini AI SDK if key is present
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;

if (apiKey && apiKey !== "MY_GEMINI_API_KEY") {
  try {
    ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
    console.log("Gemini AI client successfully initialized server-side.");
  } catch (error) {
    console.error("Failed to initialize GoogleGenAI client:", error);
  }
} else {
  console.log("No GEMINI_API_KEY found, running Server-Side NEXA Assistant with client fallback rules.");
}

// Techfest static knowledge to seed the AI's understanding
const TECHFEST_KNOWLEDGE = `
IIT Bombay Techfest is Asia's largest science and technology festival. 
Dates: December 25-27, 2026.
Theme: Cybernetic Renaissance - Merging human imagination with futuristic computing.
Features:
1. Speakers (Speaker Galaxy): Hover or click planet-like panels to reveal:
   - Prof. Jack Dongarra (Turing Award Winner, High-Performance Supercomputing)
   - Sophia (First humanoid robot citizen, speaking on Human-AI coexistence)
   - Dr. Mylswamy Annadurai (Isro Moon-Mission Director, Space tech exploration)
   - Sir Tim Berners-Lee (Inventor of World Wide Web, Decentering the Future)
2. Competitions (Competition Arena):
   - RoboWars (Ultimate mechanized combat arena, 1M INR prize)
   - Meshmerize (Autonomous maze-solving robotics competition)
   - CodeNexus Hackathon (24-hour smart contract & AI model design)
   - Drone Grand Prix (High-speed multi-obstacle flight race)
3. Workshops (Workshop Lab):
   - Generative AI & LLM Fine-Tuning (Led by senior Google engineers)
   - Quantum Computing Fundamentals (By IBM Quantum systems)
   - Humanoid Biorobotics (By IIT Bombay's peak robotics professors)
   - Cybersecurity & Web3 Penetration (Ethical hacking drills)
4. Timeline Tunnel: Details the hour-by-hour keynotes, combat battles, and exhibition starts.
5. Registration. Dynamic quantum chamber to claim the Techfest Digital Badge.
`;

// API routes FIRST
app.post("/api/chat", async (req, res) => {
  const { message, previousMessages = [] } = req.body;
  if (!message) {
    return res.status(400).json({ error: "Message parameter is required." });
  }

  // If Gemini API Client is inactive, use a high-fidelity local simulation
  if (!ai) {
    // Basic reactive answers based on keywords for offline/fallback mode
    let reply = "Hello! I am NEXA, your AI guide. Please configure your GEMINI_API_KEY in the Secrets panel for fully customized conversations, but I'm happy to help you browse Techfest!";
    let action = "wave";

    const msgLower = message.toLowerCase();
    if (msgLower.includes("speaker") || msgLower.includes("dongarra") || msgLower.includes("sophia") || msgLower.includes("tim")) {
      reply = "Our Speaker Galaxy features giants like Dr. Jack Dongarra and Sophia the Humanoid! Explore their planet panels to lock in your seats!";
      action = "point";
    } else if (msgLower.includes("competition") || msgLower.includes("robo") || msgLower.includes("hackathon") || msgLower.includes("drone")) {
      reply = "The Competition Arena is intense! From Robowars to the high-speed Drone Grand Prix. Ready to prove yourself?";
      action = "scan";
    } else if (msgLower.includes("workshop") || msgLower.includes("quantum") || msgLower.includes("ai") || msgLower.includes("lab")) {
      reply = "Step into our Workshop Lab! You can learn Generative AI with Google engineers or Quantum Foundations. Absolutely futuristic!";
      action = "think";
    } else if (msgLower.includes("register") || msgLower.includes("badge") || msgLower.includes("sign up")) {
      reply = "Head over to the Quantum Registration Portal to secure your digital access badge! I'll celebrate your arrival!";
      action = "celebrate";
    } else if (msgLower.includes("time") || msgLower.includes("schedule") || msgLower.includes("tunnel")) {
      reply = "The Timeline Tunnel shows hour-by-hour techfest events. Scroll down and walk along our neon grid schedule!";
      action = "point";
    } else if (msgLower.includes("who are you") || msgLower.includes("nexa") || msgLower.includes("name")) {
      reply = "I'm NEXA! Your cheerful, cybernetic anime companion for IIT Bombay Techfest. I wear a stylish red techwear jacket and dual black-white hair!";
      action = "wave";
    } else if (msgLower.includes("hello") || msgLower.includes("hi") || msgLower.includes("hey")) {
      reply = "Hey there! Ready to explore Techfest IIT Bombay? Ask me anything about speakers, competitions, workshops, or timelines!";
      action = "talk";
    } else {
      reply = `I'm tracking that! Techfest IIT Bombay 2026 is an incredible digital convergence. Explore our 3D modules below or sign up!`;
      action = "talk";
    }

    return res.json({ reply, action });
  }

  try {
    // Prepare contents
    const contents: any[] = [];
    
    // Add context and system instructions inside contents / systemInstruction configuration
    const systemInstruction = `
You are NEXA, the stunning cybernetic AI avatar guide of IIT Bombay Techfest 2026.
Physical traits: Black and white dual-tone hair, red futuristic jacket, techwear-inspired outfit, anime style, cybernetic keypads.
Personality: Highly energetic, modern, technological, friendly, and deeply knowledgeable about the events.
Use the following knowledge to answer:
${TECHFEST_KNOWLEDGE}

Answer human queries concisely (maximum 100 words), with futuristic excitement and anime flavor.
Always respond in strict JSON matching the schema of { reply: string, action: string }.
The field "action" MUST be exactly one of: "idle", "wave", "point", "celebrate", "think", "talk", "scan".
`;

    // Process a lightweight dialogue sequence
    const historyParts = previousMessages.slice(-4).map((msg: any) => ({
      role: msg.role === "user" ? "user" : "model",
      parts: [{ text: msg.text }]
    }));

    // Add user message
    historyParts.push({
      role: "user",
      parts: [{ text: message }]
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: historyParts,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            reply: {
              type: Type.STRING,
              description: "A friendly, high-energy reply from NEXA answering the user."
            },
            action: {
              type: Type.STRING,
              description: "Action or mood coordinate for NEXA avatar animation. Must be idle, wave, point, celebrate, think, talk, or scan.",
              enum: ["idle", "wave", "point", "celebrate", "think", "talk", "scan"]
            }
          },
          required: ["reply", "action"]
        }
      }
    });

    const resultText = response.text || "";
    const parsed = JSON.parse(resultText.trim());
    return res.json({
      reply: parsed.reply || "Success! Let's resume exploring.",
      action: parsed.action || "talk"
    });

  } catch (error: any) {
    console.error("Gemini API call failed:", error);
    return res.json({
      reply: "Ah! My quantum processors hovered over a minor stellar distortion. Let's redirect our portal!",
      action: "think"
    });
  }
});

// Serve frontend assets and listen
async function bootstrap() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

bootstrap().catch((err) => {
  console.error("Critical server bootstrap failure:", err);
});
