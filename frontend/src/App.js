import React, { useState, useRef } from "react";
import "./App.css";

const NODE_API = "http://localhost:3001/api";

function App() {
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [predictions, setPredictions] = useState([]);
  const [topLabel, setTopLabel] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [messages, setMessages] = useState([
    { from: "bot", text: "Hi! Upload an image and I'll identify what's in it. Then ask me anything!" }
  ]);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const fileRef = useRef();
  const chatEndRef = useRef();

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImage(file);
    setPreview(URL.createObjectURL(file));
    setPredictions([]);
    setTopLabel("");
    setError("");
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (!file) return;
    setImage(file);
    setPreview(URL.createObjectURL(file));
    setPredictions([]);
    setTopLabel("");
    setError("");
  };

  const handlePredict = async () => {
    if (!image) return;
    setLoading(true);
    setError("");
    try {
      const formData = new FormData();
      formData.append("image", image);
      const res = await fetch(`${NODE_API}/predict`, { method: "POST", body: formData });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setPredictions(data.predictions);
      setTopLabel(data.top_label);
      setMessages(prev => [...prev, {
        from: "bot",
        text: `I analyzed your image! I'm <strong>${data.top_confidence}% confident</strong> this is a <strong>${data.top_label}</strong>. Ask me anything about it!`
      }]);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleChat = async () => {
    const msg = chatInput.trim();
    if (!msg) return;
    setMessages(prev => [...prev, { from: "user", text: msg }]);
    setChatInput("");
    setChatLoading(true);
    try {
      const res = await fetch(`${NODE_API}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: msg, prediction: topLabel })
      });
      const data = await res.json();
      setMessages(prev => [...prev, { from: "bot", text: data.reply }]);
    } catch {
      setMessages(prev => [...prev, { from: "bot", text: "Sorry, I couldn't process that. Try again!" }]);
    } finally {
      setChatLoading(false);
      setTimeout(() => chatEndRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
    }
  };

  const getBarColor = (index) => {
    const colors = ["#6366f1", "#8b5cf6", "#a78bfa", "#c4b5fd", "#ddd6fe"];
    return colors[index] || "#ddd6fe";
  };

  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <div className="header-inner">
          <div className="logo">
            <span className="logo-icon">🧠</span>
            <div>
              <h1>Image Recognition AI</h1>
              <p>MobileNetV2 · TensorFlow · Node.js · React</p>
            </div>
          </div>
          <span className="badge">1000 Object Classes</span>
        </div>
      </header>

      <main className="main">
        <div className="grid">

          {/* LEFT: Upload + Results */}
          <div className="left-panel">

            {/* Upload Zone */}
            <div className="card">
              <h2>Upload Image</h2>
              <div
                className={`drop-zone ${preview ? "has-image" : ""}`}
                onDrop={handleDrop}
                onDragOver={e => e.preventDefault()}
                onClick={() => fileRef.current.click()}
              >
                {preview ? (
                  <img src={preview} alt="preview" className="preview-img" />
                ) : (
                  <div className="drop-placeholder">
                    <span className="drop-icon">📁</span>
                    <p>Drag & drop an image here</p>
                    <p className="drop-sub">or click to browse</p>
                    <p className="drop-hint">JPG, PNG, WEBP supported</p>
                  </div>
                )}
              </div>
              <input ref={fileRef} type="file" accept="image/*" onChange={handleImageChange} hidden />

              <button
                className={`btn-predict ${loading ? "loading" : ""}`}
                onClick={handlePredict}
                disabled={!image || loading}
              >
                {loading ? (
                  <><span className="spinner"></span> Analyzing...</>
                ) : (
                  <><span>🔍</span> Analyze Image</>
                )}
              </button>
              {error && <p className="error">⚠ {error}</p>}
            </div>

            {/* Results */}
            {predictions.length > 0 && (
              <div className="card results-card">
                <h2>Prediction Results</h2>
                <div className="top-result">
                  <span className="top-label">{topLabel}</span>
                  <span className="top-conf">{predictions[0].confidence}%</span>
                </div>
                <p className="results-sub">Top 5 predictions from ImageNet</p>
                <div className="bars">
                  {predictions.map((p, i) => (
                    <div key={i} className="bar-row">
                      <span className="bar-label">{p.label}</span>
                      <div className="bar-track">
                        <div
                          className="bar-fill"
                          style={{ width: `${p.confidence}%`, background: getBarColor(i) }}
                        ></div>
                      </div>
                      <span className="bar-pct">{p.confidence}%</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* RIGHT: Chatbot */}
          <div className="right-panel">
            <div className="card chat-card">
              <h2>💬 AI Chatbot</h2>
              <p className="chat-sub">Ask me about the image or how the AI works</p>

              <div className="chat-messages">
                {messages.map((m, i) => (
                  <div key={i} className={`message ${m.from}`}>
                    <div
                      className="bubble"
                      dangerouslySetInnerHTML={{ __html: m.text }}
                    />
                  </div>
                ))}
                {chatLoading && (
                  <div className="message bot">
                    <div className="bubble typing">
                      <span></span><span></span><span></span>
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              <div className="chat-input-row">
                <input
                  className="chat-input"
                  type="text"
                  placeholder="Ask me anything..."
                  value={chatInput}
                  onChange={e => setChatInput(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && handleChat()}
                />
                <button className="btn-send" onClick={handleChat} disabled={chatLoading}>
                  ➤
                </button>
              </div>

              <div className="suggestions">
                {["What do you see?", "How does this work?", "How confident are you?"].map(s => (
                  <button key={s} className="suggestion-chip" onClick={() => { setChatInput(s); }}>
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Architecture card */}
            <div className="card arch-card">
              <h2>🏗 System Architecture</h2>
              <div className="arch-flow">
                {[
                  { icon: "🖼", label: "Image Upload", sub: "React.js Frontend" },
                  { icon: "→", label: "", sub: "" },
                  { icon: "⚙", label: "API Gateway", sub: "Node.js + Express" },
                  { icon: "→", label: "", sub: "" },
                  { icon: "🧠", label: "AI Model", sub: "Python + TensorFlow" },
                ].map((item, i) => (
                  item.icon === "→" ? (
                    <span key={i} className="arch-arrow">→</span>
                  ) : (
                    <div key={i} className="arch-box">
                      <span className="arch-icon">{item.icon}</span>
                      <span className="arch-name">{item.label}</span>
                      <span className="arch-sub">{item.sub}</span>
                    </div>
                  )
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
