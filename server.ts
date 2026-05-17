import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import multer from "multer";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Setup Multer for image uploads (in-memory)
const upload = multer({ storage: multer.memoryStorage() });

// Initialize Gemini
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "",
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

app.use(express.json({ limit: '50mb' }));

// API: Process Image with Pose & Camera Angle
app.post("/api/generate-pose", upload.single("image"), async (req, res) => {
  try {
    const { rotation, tilt, zoom, prompt } = req.body;
    const file = req.file;

    if (!file) {
      return res.status(400).json({ error: "No image provided" });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(403).json({ error: "Gemini API key is missing. Please check Settings > Secrets." });
    }

    const base64Image = file.buffer.toString("base64");

    // Construct the prompt for Gemini
    // We use gemini-3.1-flash-image-preview for high-quality pose manipulation
    const modelName = "gemini-3.1-flash-image-preview";
    
    const imagePart = {
      inlineData: {
        data: base64Image,
        mimeType: file.mimetype,
      },
    };

    const textPart = {
      text: `Task: Adjust the person's pose and the camera angle based on the user's requirements.
User Instructions: ${prompt || "Maintain the same person and background but adjust the perspective."}
Camera Parameters:
- Rotation: ${rotation}°
- Vertical Tilt: ${tilt}°
- Distance/Zoom: ${zoom}
Requirement: Generate a high-detail, realistic image where the subject's pose and camera angle match the requested parameters. Maintain identity and environmental consistency.`,
    };

    const response = await ai.models.generateContent({
      model: modelName,
      contents: { parts: [imagePart, textPart] },
      config: {
        imageConfig: {
          aspectRatio: "1:1",
          imageSize: "1K"
        }
      }
    });

    let generatedImageUrl = null;
    let message = "";

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        generatedImageUrl = `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      } else if (part.text) {
        message = part.text;
      }
    }

    if (!generatedImageUrl) {
      // Fallback if no image was generated (maybe model refusal or text-only response)
      return res.status(500).json({ 
        error: "Failed to generate image. The AI might have returned text instead.",
        textResponse: message 
      });
    }

    res.json({ imageUrl: generatedImageUrl, message });
  } catch (error: any) {
    console.error("Gemini Error:", error);
    res.status(500).json({ error: error.message || "Internal Server Error" });
  }
});

// Vite middleware setup
async function startServer() {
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
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
