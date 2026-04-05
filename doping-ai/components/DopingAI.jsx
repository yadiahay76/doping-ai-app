import { useState, useRef, useEffect } from "react";

const TOPICS = [
  { icon: "⚗", label: "Zat Terlarang", prompt: "Jelaskan jenis-jenis zat doping yang dilarang WADA beserta kategori utamanya." },
  { icon: "🧬", label: "Mekanisme Tubuh", prompt: "Bagaimana mekanisme kerja doping di dalam tubuh atlet secara fisiologis?" },
  { icon: "💀", label: "Risiko Kesehatan", prompt: "Apa risiko kesehatan jangka pendek dan panjang akibat penggunaan doping?" },
  { icon: "🔬", label: "Metode Deteksi", prompt: "Bagaimana metode ilmiah modern untuk mendeteksi doping pada atlet?" },
  { icon: "⚖️", label: "Regulasi WADA", prompt: "Jelaskan regulasi internasional doping, peran WADA, dan sanksi pelanggar." },
  { icon: "📰", label: "Kasus Terkenal", prompt: "Sebutkan kasus doping paling terkenal dalam sejarah olahraga dunia." },
];

const CATEGORIES = [
  { code: "S1", name: "Agen Anabolik", desc: "Steroid anabolik androgenik (AAS), SARMs, dan agen anabolik lainnya yang meningkatkan massa otot.", count: "80+", color: "#E24B4A" },
  { code: "S2", name: "Hormon Peptida & Faktor Pertumbuhan", desc: "Eritropoietin (EPO), hormon pertumbuhan (GH), IGF-1, dan analognya.", count: "40+", color: "#EF9F27" },
  { code: "S3", name: "Beta-2 Agonis", desc: "Bronkodilator seperti salbutamol, salmeterol. Beberapa diizinkan dengan TUE.", count: "20+", color: "#1D9E75" },
  { code: "S4", name: "Hormon & Modulator Metabolisme", desc: "Aromatase inhibitor, modulator estrogen, AICAR, dan aktivator AMPK.", count: "25+", color: "#378ADD" },
  { code: "S5", name: "Diuretik & Agen Masking", desc: "Diuretik loop, thiazid, dan zat yang menyembunyikan penggunaan doping.", count: "30+", color: "#7F77DD" },
  { code: "S6", name: "Stimulan", desc: "Amfetamin, kokain, MDMA, epinefrin dan stimulan sistem saraf pusat lainnya.", count: "65+", color: "#D4537E" },
  { code: "M1-M3", name: "Metode Terlarang", desc: "Manipulasi darah, doping gen/sel, dan manipulasi fisika/kimia sampel urin.", count: "3 metode", color: "#888780" },
];

function Message({ msg, isStreaming }) {
  const isUser = msg.role === "user";
  return (
    <div className={`message ${isUser ? "user" : "ai"}`}>
      <div className="avatar">{isUser ? "👤" : "⚗"}</div>
      <div className="bubble-wrap">
        <span className="sender-label">{isUser ? "Anda" : "DopingAI"}</span>
        <div className={`bubble ${isUser ? "bubble-user" : "bubble-ai"}`}>
          <span style={{ whiteSpace: "pre-wrap", wordBreak: "break-word" }}>{msg.content}</span>
          {isStreaming && <span className="cursor" />}
        </div>
      </div>
    </div>
  );
}

export default function DopingAI() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [streamingIdx, setStreamingIdx] = useState(-1);
  const [activeTab, setActiveTab] = useState("chat");
  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (text) => {
    if (!text.trim() || streaming) return;
    const userMsg = { role: "user", content: text };
    const history = [...messages, userMsg];
    setMessages([...history, { role: "assistant", content: "" }]);
    setInput("");
    setStreaming(true);
    setStreamingIdx(history.length);
    setActiveTab("chat");

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history }),
      });

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let fullText = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop();

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const data = line.slice(6).trim();
          if (data === "[DONE]") continue;
          try {
            const parsed = JSON.parse(data);
            if (parsed.type === "content_block_delta" && parsed.delta?.text) {
              fullText += parsed.delta.text;
              const ft = fullText;
              setMessages((prev) => {
                const updated = [...prev];
                updated[history.length] = { role: "assistant", content: ft };
                return updated;
              });
            }
            if (parsed.error) {
              setMessages((prev) => {
                const updated = [...prev];
                updated[updated.length - 1] = { role: "assistant", content: "Terjadi kesalahan: " + parsed.error };
                return updated;
              });
            }
          } catch {}
        }
      }
    } catch {
      setMessages((prev) => {
        const updated = [...prev];
        updated[updated.length - 1] = { role: "assistant", content: "Terjadi kesalahan koneksi. Coba lagi." };
        return updated;
      });
    } finally {
      setStreaming(false);
      setStreamingIdx(-1);
    }
  };

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  return (
    <div className="container">
      {/* Header */}
      <header className="header">
        <div className="header-left">
          <div className="logo-wrap">
            <div className="logo-icon">⚗</div>
            <div className="online-dot" />
          </div>
          <div>
            <h1 className="logo-title">Doping<span className="accent">AI</span></h1>
            <p className="logo-sub">Sport Integrity Intelligence</p>
          </div>
        </div>
        <div className="header-right">
          <span className="powered-label">Powered by</span>
          <span className="powered-value">Claude AI · Streaming</span>
        </div>
      </header>

      {/* Stats */}
      <div className="stats-grid">
        {[["300+", "Zat Terlarang"], ["180+", "Negara WADA"], ["99.9%", "Akurasi Tes"], ["2026", "Kode WADA"]].map(([val, label]) => (
          <div key={label} className="stat-card">
            <div className="stat-val">{val}</div>
            <div className="stat-label">{label}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="tabs">
        {[["chat", "💬 Chat AI"], ["kategori", "📋 Kategori Doping"], ["info", "ℹ️ Tentang"]].map(([id, label]) => (
          <button key={id} onClick={() => setActiveTab(id)} className={`tab-btn ${activeTab === id ? "tab-active" : ""}`}>
            {label}
          </button>
        ))}
      </div>

      {/* CHAT */}
      {activeTab === "chat" && (
        <div className="chat-box">
          <div className="chat-messages">
            {messages.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">🔬</div>
                <p className="empty-title">Selamat datang di DopingAI</p>
                <p className="empty-sub">Tanyakan apa saja tentang doping dalam olahraga — zat terlarang, efek tubuh, regulasi, hingga kasus nyata.</p>
              </div>
            ) : (
              messages.map((msg, i) => (
                <Message key={i} msg={msg} isStreaming={i === streamingIdx && streaming} />
              ))
            )}
            <div ref={chatEndRef} />
          </div>

          {messages.length === 0 && (
            <div className="topics-wrap">
              <p className="topics-label">Mulai dengan topik ini</p>
              <div className="topics-grid">
                {TOPICS.map((t) => (
                  <button key={t.label} className="topic-card" onClick={() => sendMessage(t.prompt)}>
                    <span className="topic-icon">{t.icon}</span>
                    {t.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="chat-input-row">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKey}
              placeholder="Tanyakan tentang doping dalam olahraga… (Enter untuk kirim)"
              rows={1}
              className="chat-input"
            />
            <button className="send-btn" onClick={() => sendMessage(input)} disabled={streaming || !input.trim()}>
              {streaming ? "⏳" : "Kirim →"}
            </button>
          </div>
        </div>
      )}

      {/* KATEGORI */}
      {activeTab === "kategori" && (
        <div className="kategori-wrap">
          <p className="kategori-desc">Daftar Prohibited List WADA diperbarui setiap tahun. Berikut kategori utama zat dan metode yang dilarang dalam kompetisi maupun di luar kompetisi.</p>
          {CATEGORIES.map((cat) => (
            <div key={cat.code} className="cat-card" style={{ borderLeftColor: cat.color }}>
              <div className="cat-code-wrap">
                <span className="cat-code" style={{ color: cat.color }}>{cat.code}</span>
                <span className="cat-count">{cat.count}</span>
              </div>
              <div className="cat-body">
                <div className="cat-name">{cat.name}</div>
                <div className="cat-desc">{cat.desc}</div>
              </div>
              <button className="ask-ai-btn" onClick={() => { setActiveTab("chat"); sendMessage(`Jelaskan secara detail tentang kategori ${cat.code} - ${cat.name} dalam daftar terlarang WADA.`); }}>
                Tanya AI →
              </button>
            </div>
          ))}
        </div>
      )}

      {/* INFO */}
      {activeTab === "info" && (
        <div className="info-wrap">
          {[
            { title: "Apa itu DopingAI?", icon: "🤖", body: "DopingAI adalah asisten kecerdasan buatan yang dirancang khusus untuk memberikan informasi komprehensif dan ilmiah tentang doping dalam olahraga. Menggunakan model Claude dari Anthropic, DopingAI mampu menjawab pertanyaan kompleks secara real-time dengan streaming respons." },
            { title: "Tujuan & Misi", icon: "🎯", body: "Platform ini hadir untuk tujuan edukasi dan pencegahan doping. Kami percaya bahwa akses terhadap informasi yang akurat adalah kunci untuk menjaga integritas olahraga. DopingAI tidak pernah mendorong atau memfasilitasi penggunaan zat terlarang." },
            { title: "Sumber Informasi", icon: "📚", body: "Informasi yang diberikan DopingAI mengacu pada panduan WADA, IOC, literatur ilmiah farmakologi, dan publikasi medis terkini tentang pengujian anti-doping." },
            { title: "Teknologi Streaming", icon: "⚡", body: "DopingAI menggunakan Next.js API Routes sebagai backend aman + Anthropic Streaming API, sehingga respons muncul kata per kata secara real-time tanpa menunggu seluruh jawaban selesai diproses." },
          ].map((item) => (
            <div key={item.title} className="info-card">
              <div className="info-card-header">
                <span className="info-icon">{item.icon}</span>
                <span className="info-title">{item.title}</span>
              </div>
              <p className="info-body">{item.body}</p>
            </div>
          ))}
          <div className="disclaimer">
            ⚠️ Informasi yang disajikan bersifat edukatif. Selalu konsultasikan dengan dokter atau otoritas anti-doping resmi untuk keputusan medis dan keolahragaan.
          </div>
        </div>
      )}

      <footer className="footer">DopingAI · Edukasi &amp; Pencegahan Doping · Powered by Anthropic Claude</footer>
    </div>
  );
}
