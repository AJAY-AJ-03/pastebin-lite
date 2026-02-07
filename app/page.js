"use client";

import { useState } from "react";

export default function Home() {
  const [content, setContent] = useState("");
  const [ttl, setTtl] = useState("");
  const [maxViews, setMaxViews] = useState("");
  const [error, setError] = useState("");
  const [url, setUrl] = useState("");
  const [copied, setCopied] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setUrl("");

    try {
      const body = {
        content,
      };

      if (ttl) body.ttl_seconds = Number(ttl);
      if (maxViews) body.max_views = Number(maxViews);

      const res = await fetch("/api/pastes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Something went wrong");
        return;
      }

      setUrl(data.url);
      setContent("");
      setTtl("");
      setMaxViews("");
    } catch (err) {
      setError("Network error");
    }
  }

  return (
    <main style={{ maxWidth: 700, margin: "40px auto", fontFamily: "sans-serif" }}>
      <h1>Pastebin Lite</h1>

      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: 15 }}>
          <label>Paste Content</label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={10}
            style={{ width: "100%", padding: 10, marginTop: 5 }}
            required
          />
        </div>

        <div style={{ marginBottom: 15 }}>
          <label>TTL (seconds) — optional</label>
          <input
            type="number"
            value={ttl}
            onChange={(e) => setTtl(e.target.value)}
            style={{ width: "100%", padding: 8, marginTop: 5 }}
            min="1"
          />
        </div>

        <div style={{ marginBottom: 15 }}>
          <label>Max Views — optional</label>
          <input
            type="number"
            value={maxViews}
            onChange={(e) => setMaxViews(e.target.value)}
            style={{ width: "100%", padding: 8, marginTop: 5 }}
            min="1"
          />
        </div>

        <button
          type="submit"
          style={{
            padding: "10px 20px",
            background: "black",
            color: "white",
            border: "none",
            cursor: "pointer",
          }}
        >
          Create Paste
        </button>
      </form>

      {error && (
        <p style={{ color: "red", marginTop: 20 }}>
          {error}
        </p>
      )}

      {url && (
  <div style={{ marginTop: 20 }}>
    <p>Paste created:</p>

    <div
      style={{
        display: "flex",
        gap: 10,
        alignItems: "center",
        background: "#f5f5f5",
        padding: 10,
        borderRadius: 6,
      }}
    >
      <input
        type="text"
        value={url}
        readOnly
        style={{
          flex: 1,
          padding: 8,
          border: "1px solid #ccc",
          borderRadius: 4,
        }}
      />

      <button
        onClick={() => {
          navigator.clipboard.writeText(url);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        }}
        style={{
          padding: "8px 12px",
          background: copied ? "green" : "black",
          color: "white",
          border: "none",
          cursor: "pointer",
          borderRadius: 4,
        }}
      >
        {copied ? "Copied" : "Copy"}
      </button>

      <a
        href={url}
        target="_blank"
        style={{
          padding: "8px 12px",
          background: "#ddd",
          color: "black",
          textDecoration: "none",
          borderRadius: 4,
        }}
      >
        Open
      </a>
    </div>
  </div>
)}


    </main>
  );
}
