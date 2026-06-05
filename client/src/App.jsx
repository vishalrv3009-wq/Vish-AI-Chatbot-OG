import { useEffect, useState } from "react";
import { socket } from "./socket";
import "./App.css";

function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);

  useEffect(() => {
    socket.on("aiMessage", (data) => {
      setTyping(false);
      setMessages((prev) => [...prev, data]);
    });

    return () => socket.off("aiMessage");
  }, []);

  const sendMessage = () => {
    if (!input.trim()) return;
  
    socket.emit("userMessage", input);
  
    setMessages((prev) => [
      ...prev,
      { sender: "You", text: input }
    ]);
  
    setInput("");
  
    // 🔥 SHOW TYPING INDICATOR
    setTyping(true);
  };

  return (
    <div className="app">

      {/* LEFT SIDEBAR */}
      <div className="sidebar">
        <div className="profile">
           Vish-AI Chattiee
        </div>

        <div className="chat-list">
          <div className="chat-item active">
            AI Assistant
          </div>
        </div>
      </div>

      {/* RIGHT CHAT AREA */}
      <div className="chat-area">

        <div className="header">
          <div className="title">AI Assistant</div>
          <div className="status">● Online</div>
        </div>

        <div className="messages">

  {messages.map((msg, i) => (
    <div
      key={i}
      className={`msg ${msg.sender === "You" ? "you" : "ai"}`}
    >
      {msg.text}
    </div>
  ))}

  {/* 🔥 TYPING INDICATOR */}
  {typing && (
    <div className="typing">
      AI is typing...
    </div>
  )}

</div>

        <div className="input-box">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type a message..."
          />

          <button onClick={sendMessage}>
            ➤
          </button>
        </div>

      </div>
    </div>
  );
}

export default App;