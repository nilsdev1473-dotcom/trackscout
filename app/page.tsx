"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Loader2, AlertCircle, Disc3, ArrowRight, X } from "lucide-react";
import { Track } from "@/types/track";
import { TrackTable } from "@/components/TrackTable";

export default function Home() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tracks, setTracks] = useState<Track[] | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!url.trim()) return;

    setLoading(true);
    setError(null);
    setTracks(null);
    setSearchQuery("");

    try {
      const res = await fetch("/api/scrape", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: url.trim() }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Something went wrong");
        return;
      }

      if (data.tracks.length === 0) {
        setError(
          "No tracks found. This page may require JavaScript or have a different structure. Try a direct set URL (e.g. /tracklist/...)."
        );
        return;
      }

      setTracks(data.tracks);
      setSourceUrl(url.trim());
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function reset() {
    setTracks(null);
    setError(null);
    setUrl("");
    setSearchQuery("");
    setSourceUrl("");
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "var(--bg)",
        padding: "0 24px",
      }}
    >
      {/* Header */}
      <motion.header
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "20px 0",
          borderBottom: "1px solid var(--border)",
          maxWidth: 1200,
          margin: "0 auto",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: "8px",
              background: "var(--accent)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Disc3 size={16} color="#fff" />
          </div>
          <span
            style={{
              fontFamily: "'Plus Jakarta Sans', sans-serif",
              fontWeight: 700,
              fontSize: "18px",
              letterSpacing: "-0.02em",
              color: "var(--text)",
            }}
          >
            TrackScout
          </span>
          <span
            style={{
              background: "var(--accent-dim)",
              color: "var(--accent)",
              border: "1px solid rgba(99,102,241,0.2)",
              borderRadius: "4px",
              padding: "2px 8px",
              fontSize: "11px",
              fontWeight: 600,
              letterSpacing: "0.05em",
            }}
          >
            BETA
          </span>
        </div>
        {tracks && (
          <button
            onClick={reset}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              background: "transparent",
              border: "1px solid var(--border)",
              borderRadius: "6px",
              padding: "6px 12px",
              color: "var(--muted)",
              fontFamily: "'Plus Jakarta Sans', sans-serif",
              fontSize: "12px",
              cursor: "pointer",
              transition: "all 0.15s",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = "var(--text)";
              e.currentTarget.style.borderColor = "var(--border-2)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = "var(--muted)";
              e.currentTarget.style.borderColor = "var(--border)";
            }}
          >
            <X size={12} /> New Search
          </button>
        )}
      </motion.header>

      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        {/* Hero / Search */}
        <AnimatePresence mode="wait">
          {!tracks ? (
            <motion.div
              key="hero"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.4, delay: 0.1 }}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                minHeight: "60vh",
                textAlign: "center",
                gap: 32,
              }}
            >
              <div style={{ maxWidth: 560 }}>
                <h1
                  style={{
                    fontFamily: "'Plus Jakarta Sans', sans-serif",
                    fontWeight: 700,
                    fontSize: "clamp(28px, 5vw, 42px)",
                    lineHeight: 1.15,
                    letterSpacing: "-0.03em",
                    color: "var(--text)",
                    marginBottom: 12,
                  }}
                >
                  DJ Tracklist{" "}
                  <span style={{ color: "var(--accent)" }}>Intelligence</span>
                </h1>
                <p
                  style={{
                    fontFamily: "'Plus Jakarta Sans', sans-serif",
                    fontSize: "15px",
                    color: "var(--muted)",
                    lineHeight: 1.6,
                  }}
                >
                  Paste a 1001Tracklists URL. Get every track with Beatport &amp;
                  SoundCloud links, status badges, and export tools.
                </p>
              </div>

              <form
                onSubmit={handleSubmit}
                style={{
                  width: "100%",
                  maxWidth: 600,
                  display: "flex",
                  gap: 8,
                }}
              >
                <div style={{ flex: 1, position: "relative" }}>
                  <input
                    type="url"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://www.1001tracklists.com/tracklist/..."
                    disabled={loading}
                    style={{
                      width: "100%",
                      padding: "12px 16px 12px 44px",
                      background: "var(--surface)",
                      border: "1px solid var(--border)",
                      borderRadius: "8px",
                      color: "var(--text)",
                      fontFamily: "'JetBrains Mono', monospace",
                      fontSize: "13px",
                      outline: "none",
                      transition: "border-color 0.15s",
                    }}
                    onFocus={(e) => {
                      e.currentTarget.style.borderColor = "var(--accent)";
                    }}
                    onBlur={(e) => {
                      e.currentTarget.style.borderColor = "var(--border)";
                    }}
                  />
                  <Search
                    size={15}
                    style={{
                      position: "absolute",
                      left: 14,
                      top: "50%",
                      transform: "translateY(-50%)",
                      color: "var(--muted)",
                      pointerEvents: "none",
                    }}
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading || !url.trim()}
                  style={{
                    padding: "12px 20px",
                    background:
                      loading || !url.trim() ? "var(--surface-2)" : "var(--accent)",
                    border: "1px solid var(--border)",
                    borderRadius: "8px",
                    color: loading || !url.trim() ? "var(--muted)" : "#fff",
                    fontFamily: "'Plus Jakarta Sans', sans-serif",
                    fontSize: "13px",
                    fontWeight: 600,
                    cursor: loading || !url.trim() ? "not-allowed" : "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    transition: "all 0.15s",
                    whiteSpace: "nowrap",
                  }}
                >
                  {loading ? (
                    <>
                      <Loader2 size={14} style={{ animation: "spin 1s linear infinite" }} />
                      Scraping...
                    </>
                  ) : (
                    <>
                      Scout
                      <ArrowRight size={14} />
                    </>
                  )}
                </button>
              </form>

              <AnimatePresence>
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      gap: 10,
                      padding: "12px 16px",
                      background: "rgba(239,68,68,0.08)",
                      border: "1px solid rgba(239,68,68,0.2)",
                      borderRadius: "8px",
                      maxWidth: 600,
                      width: "100%",
                    }}
                  >
                    <AlertCircle size={15} style={{ color: "var(--red)", flexShrink: 0, marginTop: 1 }} />
                    <span
                      style={{
                        fontFamily: "'Plus Jakarta Sans', sans-serif",
                        fontSize: "13px",
                        color: "var(--red)",
                        lineHeight: 1.5,
                      }}
                    >
                      {error}
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Example URLs */}
              <div style={{ color: "var(--muted)", fontSize: "12px", fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                <span>Try: </span>
                <span
                  className="mono"
                  style={{ fontSize: "11px", color: "var(--border-2)" }}
                >
                  1001tracklists.com/tracklist/[id]/[set-name].html
                </span>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="results"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              style={{ paddingTop: 24, paddingBottom: 48 }}
            >
              {/* Results header */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: 20,
                  flexWrap: "wrap",
                  gap: 12,
                }}
              >
                <div>
                  <h2
                    style={{
                      fontFamily: "'Plus Jakarta Sans', sans-serif",
                      fontWeight: 700,
                      fontSize: "20px",
                      letterSpacing: "-0.02em",
                      marginBottom: 4,
                    }}
                  >
                    {tracks.length} tracks found
                  </h2>
                  <p
                    className="mono"
                    style={{
                      fontSize: "11px",
                      color: "var(--muted)",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                      maxWidth: 500,
                    }}
                    title={sourceUrl}
                  >
                    {sourceUrl}
                  </p>
                </div>

                {/* Search */}
                <div style={{ position: "relative" }}>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search artist or title..."
                    style={{
                      padding: "8px 14px 8px 36px",
                      background: "var(--surface)",
                      border: "1px solid var(--border)",
                      borderRadius: "6px",
                      color: "var(--text)",
                      fontFamily: "'JetBrains Mono', monospace",
                      fontSize: "12px",
                      outline: "none",
                      width: 260,
                      transition: "border-color 0.15s",
                    }}
                    onFocus={(e) => {
                      e.currentTarget.style.borderColor = "var(--accent)";
                    }}
                    onBlur={(e) => {
                      e.currentTarget.style.borderColor = "var(--border)";
                    }}
                  />
                  <Search
                    size={13}
                    style={{
                      position: "absolute",
                      left: 11,
                      top: "50%",
                      transform: "translateY(-50%)",
                      color: "var(--muted)",
                      pointerEvents: "none",
                    }}
                  />
                </div>
              </div>

              <TrackTable tracks={tracks} searchQuery={searchQuery} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </main>
  );
}
