const express = require("express");
const multer = require("multer");
const axios = require("axios");
const FormData = require("form-data");
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = 3001;
const PYTHON_API = "http://localhost:5001";

app.use(cors());
app.use(express.json());

// Serve React build in production
app.use(express.static(path.join(__dirname, "../frontend/build")));

// Multer: store uploaded file in memory
const upload = multer({ storage: multer.memoryStorage() });


// ── Health check ──────────────────────────────────────────────────────────────
app.get("/api/health", async (req, res) => {
  try {
    const response = await axios.get(`${PYTHON_API}/health`);
    res.json({ node: "running", python: response.data });
  } catch {
    res.json({ node: "running", python: "unreachable" });
  }
});


// ── Image prediction endpoint ─────────────────────────────────────────────────
app.post("/api/predict", upload.single("image"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No image uploaded" });
    }

    // Forward the image to Python backend
    const formData = new FormData();
    formData.append("image", req.file.buffer, {
      filename: req.file.originalname,
      contentType: req.file.mimetype,
    });

    const response = await axios.post(`${PYTHON_API}/predict`, formData, {
      headers: formData.getHeaders(),
      maxContentLength: Infinity,
      maxBodyLength: Infinity,
    });

    res.json(response.data);
  } catch (err) {
    console.error("Prediction error:", err.message);
    res.status(500).json({ error: "Prediction failed. Is the Python server running?" });
  }
});


// ── Chatbot endpoint (Dialogflow-style simple fallback) ───────────────────────
app.post("/api/chat", express.json(), (req, res) => {
  const { message, prediction } = req.body;
  const msg = (message || "").toLowerCase();

  let reply = "";

  if (msg.includes("what") && msg.includes("see")) {
    reply = prediction
      ? `I can see a <strong>${prediction}</strong> in the image! Want to know more about it?`
      : "Please upload an image first so I can analyze it!";
  } else if (msg.includes("confident") || msg.includes("sure") || msg.includes("accurate")) {
    reply = "I'm using MobileNetV2 trained on ImageNet with 1000 object categories. For common objects, I'm usually 85–95% accurate!";
  } else if (msg.includes("how") && msg.includes("work")) {
    reply = "I use a Convolutional Neural Network (CNN) called MobileNetV2. It analyzes patterns of pixels in the image layer by layer to identify what object is shown.";
  } else if (msg.includes("hello") || msg.includes("hi")) {
    reply = "Hi! I'm your AI assistant. Upload an image and I'll tell you what's in it. You can also ask me questions about the result!";
  } else if (msg.includes("another") || msg.includes("try again") || msg.includes("new image")) {
    reply = "Sure! Upload a new image above and I'll analyze it for you.";
  } else if (msg.includes("thank")) {
    reply = "You're welcome! Happy to help with image recognition anytime.";
  } else {
    reply = prediction
      ? `I detected a <strong>${prediction}</strong>. You can ask me: "How does this work?", "How confident are you?", or upload another image!`
      : "Upload an image first and I'll analyze it! Then you can ask me anything about the result.";
  }

  res.json({ reply });
});


// ── Fallback: serve React app ─────────────────────────────────────────────────
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/build/index.html"));
});


app.listen(PORT, () => {
  console.log(`Node.js server running on http://localhost:${PORT}`);
  console.log(`Proxying AI requests to Python at ${PYTHON_API}`);
});
