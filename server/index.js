const express = require("express");
const http = require("http");
const cors = require("cors");
const { Server } = require("socket.io");
const axios = require("axios");

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});


// 🔑 PUT YOUR GEMINI API KEY HERE
const GEMINI_API_KEY = "AQ.Ab8RN6KIPzJH29Pf012pS_omsEoJQHH1tIlTD1ItsFy9zWHFVw";


// 🤖 REAL AI FUNCTION (GEMINI)
async function getAIResponse(message) {
  try {
    const response = await axios.post(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`,
      {
        contents: [
          {
            parts: [
              {
                text: `
You are a professional AI chatbot inside a messaging app.

IMPORTANT RULES:
- Give SHORT and CLEAR responses
- Use bullet points if needed
- Do NOT write long paragraphs
- Do NOT use markdown symbols like ###, ***, or ###
- Keep responses clean and chat-style
- Make it easy to read on mobile chat UI

Format your response like:


- Point 1
- Point 2
- Point 3

User message: ${message}
                `
              }
            ]
          }
        ]
      }
    );

    return response.data.candidates[0].content.parts[0].text;

  } catch (error) {
    console.log("AI Error:", error.response?.data || error.message);
    return "Sorry, AI is not responding right now.";
  }
}


// 🔌 SOCKET CONNECTION
io.on("connection", (socket) => {
  console.log("✅ User connected:", socket.id);

  socket.on("userMessage", async (msg) => {
    console.log("📩 User:", msg);

    // Get AI reply
    const aiReply = await getAIResponse(msg);

    console.log("🤖 AI Reply:", aiReply);

    // Send back to frontend
    socket.emit("aiMessage", {
      sender: "AI",
      text: aiReply
    });
  });

  socket.on("disconnect", () => {
    console.log("❌ User disconnected:", socket.id);
  });
});


// 🚀 START SERVER
const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log("Server running on port", PORT);
});