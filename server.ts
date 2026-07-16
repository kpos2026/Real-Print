import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

// Parse JSON payloads
app.use(express.json());

// Initialize Gemini Client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// Endpoint to generate professional HTML documents using Gemini
app.post("/api/generate-document", async (req, res) => {
  try {
    const { docType, prompt } = req.body;

    if (!docType) {
      res.status(400).json({ error: "docType is required" });
      return;
    }

    const systemInstruction = `
You are a professional Document Design Engine.
Your task is to generate high-fidelity, clean, and print-optimized HTML and CSS for a document.
The output MUST be raw HTML (enclosed in <html></html>) with embedded <style> CSS.
It must fit perfectly on an A4 page (or a specific standard size for shipping labels).
Do NOT include any external javascript, fonts, or images. Use clean inline vector styling, CSS gradients, or standard system fonts (Helvetica, Arial, Times New Roman, Courier New).
Make sure to optimize for printing:
- Use @media print { @page { margin: 15mm; } }
- Ensure no cutoffs of important tables or layout elements.
- Keep the background transparent or white for print ink economy.
- Use high contrast text colors (near black on pure white).
- Avoid low-contrast elements.
- Ensure the layout is beautiful, with professional typography and alignments.

If the requested document type is a:
- 'invoice': Include a clean invoice layout with header, company metadata, customer details, a styled table of items, taxes, totals, and payment terms.
- 'label': Create a shipping or product label, with a clear barcode mockup (made using styled CSS divs/bars, e.g. tall vertical black bars of varying widths), sender/recipient boxes, and shipping courier details.
- 'prescription': Render a medical prescription (ricetta medica) with a clinic header, patient details, RX symbol, table of medicines with dosage instructions, and a signature line.
- 'custom': Generate a custom document based on the user's custom instructions.

The user's specific guidelines or content to include: ${prompt || "Standard layout with default dummy content"}

Return ONLY the raw HTML. Do not wrap it in markdown code blocks (\`\`\`html) or any other conversational text. Return just the HTML starting with <!DOCTYPE html> or <html>.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Generate a print-ready document of type: ${docType}. Custom specifications: ${prompt || "None"}`,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.7,
      }
    });

    let htmlContent = response.text || "";

    // Clean up markdown block wraps if the model accidentally added them
    if (htmlContent.includes("```html")) {
      htmlContent = htmlContent.split("```html")[1].split("```")[0];
    } else if (htmlContent.includes("```")) {
      htmlContent = htmlContent.split("```")[1].split("```")[0];
    }

    res.json({ html: htmlContent.trim() });
  } catch (error: any) {
    console.error("Gemini Document Generation Error:", error);
    res.status(500).json({ error: error.message || "Failed to generate document" });
  }
});

// Vite Middleware & Static files routing
async function initServer() {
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
    console.log(`[Real Print Hub] Server running on port ${PORT}`);
  });
}

initServer().catch((err) => {
  console.error("Server startup error:", err);
});
