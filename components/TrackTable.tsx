"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ExternalLink, Music2, ShoppingCart, Copy, ChevronDown, ChevronUp } from "lucide-react";
import { Track } from "@/types/track";
import { StatusBadge } from "./Badge";

interface TrackTableProps {
  tracks: Track[];
  searchQuery: string;
}

export function TrackTable({ tracks, searchQuery }: TrackTableProps) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [sortField, setSortField] = useState<"position" | "artist" | "title" | "status">("position");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  const filtered = useMemo(() => {
    if (!searchQuery.trim()) return tracks;
    const q = searchQuery.toLowerCase();
    return tracks.filter(
      (t) =>
        t.artist.toLowerCase().includes(q) ||
        t.title.toLowerCase().includes(q)
    );
  }, [tracks, searchQuery]);

  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => {
      let cmp = 0;
      if (sortField === "position") cmp = a.position - b.position;
      else if (sortField === "artist") cmp = a.artist.localeCompare(b.artist);
      else if (sortField === "title") cmp = a.title.localeCompare(b.title);
      else if (sortField === "status") cmp = a.status.localeCompare(b.status);
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [filtered, sortField, sortDir]);

  const allSelected = sorted.length > 0 && sorted.every((t) => selected.has(t.id));
  const someSelected = sorted.some((t) => selected.has(t.id));

  function toggleAll() {
    if (allSelected) {
      setSelected(new Set());
    } else {
      setSelected(new Set(sorted.map((t) => t.id)));
    }
  }

  function toggleOne(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function handleSort(field: typeof sortField) {
    if (sortField === field) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDir("asc");
    }
  }

  function exportCSV() {
    const rows = sorted.filter((t) => selected.size === 0 || selected.has(t.id));
    const header = ["#", "Artist", "Title", "Status", "SoundCloud", "Beatport"];
    const csv = [
      header.join(","),
      ...rows.map((t) =>
        [
          t.position,
          `"${t.artist.replace(/"/g, '""')}"`,
          `"${t.title.replace(/"/g, '""')}"`,
          t.status,
          t.soundcloudUrl || "",
          t.beatportUrl || "",
        ].join(",")
      ),
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "trackscout-export.csv";
    a.click();
  }

  function openBeatportLinks() {
    const rows = sorted.filter(
      (t) => (selected.size === 0 || selected.has(t.id)) && t.beatportUrl
    );
    rows.forEach((t) => window.open(t.beatportUrl, "_blank"));
  }

  const selectedCount = selected.size;
  const beatportCount = sorted.filter(
    (t) => (selectedCount === 0 || selected.has(t.id)) && t.beatportUrl
  ).length;

  const SortIcon = ({ field }: { field: typeof sortField }) => {
    if (sortField !== field) return null;
    return sortDir === "asc" ? (
      <ChevronUp size={12} style={{ marginLeft: 4, opacity: 0.6 }} />
    ) : (
      <ChevronDown size={12} style={{ marginLeft: 4, opacity: 0.6 }} />
    );
  };

  const colStyle = {
    cursor: "pointer",
    userSelect: "none" as const,
    display: "flex",
    alignItems: "center",
    gap: 2,
    fontFamily: "'Plus Jakarta Sans', sans-serif",
    fontSize: "11px",
    fontWeight: 600,
    color: "var(--muted)",
    letterSpacing: "0.08em",
    textTransform: "uppercase" as const,
    padding: "0 12px",
  };

  return (
    <div>
      {/* Toolbar */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "12px 0",
          marginBottom: "8px",
          flexWrap: "wrap",
          gap: 8,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span
            style={{
              fontFamily: "'Plus Jakarta Sans', sans-serif",
              fontSize: "13px",
              color: "var(--muted)",
            }}
          >
            {selectedCount > 0
              ? `${selectedCount} selected`
              : `${sorted.length} tracks`}
          </span>
          {sorted.some((t) => t.isDuplicate) && (
            <span
              style={{
                background: "var(--red-dim)",
                color: "var(--red)",
                border: "1px solid rgba(239,68,68,0.2)",
                borderRadius: "4px",
                padding: "2px 8px",
                fontSize: "11px",
                fontWeight: 600,
                fontFamily: "'Plus Jakarta Sans', sans-serif",
              }}
            >
              {sorted.filter((t) => t.isDuplicate).length} duplicates
            </span>
          )}
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button
            onClick={openBeatportLinks}
            disabled={beatportCount === 0}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              padding: "7px 14px",
              background: "var(--surface-2)",
              border: "1px solid var(--border)",
              borderRadius: "6px",
              color: beatportCount === 0 ? "var(--muted)" : "var(--amber)",
              fontFamily: "'Plus Jakarta Sans', sans-serif",
              fontSize: "12px",
              fontWeight: 600,
              cursor: beatportCount === 0 ? "not-allowed" : "pointer",
              opacity: beatportCount === 0 ? 0.5 : 1,
              transition: "all 0.15s",
            }}
            onMouseEnter={(e) => {
              if (beatportCount > 0) (e.currentTarget.style.borderColor = "var(--amber)");
            }}
            onMouseLeave={(e) => {
              (e.currentTarget.style.borderColor = "var(--border)");
            }}
          >
            <ShoppingCart size={13} />
            Open Beatport ({beatportCount})
          </button>
          <button
            onClick={exportCSV}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              padding: "7px 14px",
              background: "var(--accent)",
              border: "1px solid var(--accent)",
              borderRadius: "6px",
              color: "#fff",
              fontFamily: "'Plus Jakarta Sans', sans-serif",
              fontSize: "12px",
              fontWeight: 600,
              cursor: "pointer",
              transition: "all 0.15s",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.opacity = "0.85";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.opacity = "1";
            }}
          >
            <Copy size={13} />
            Export CSV
          </button>
        </div>
      </div>

      {/* Table */}
      <div
        style={{
          border: "1px solid var(--border)",
          borderRadius: "8px",
          overflow: "hidden",
          background: "var(--surface)",
        }}
      >
        {/* Header */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "44px 44px 180px 1fr 120px 120px 120px",
            borderBottom: "1px solid var(--border)",
            background: "var(--surface-2)",
            height: "38px",
            alignItems: "center",
          }}
        >
          <div style={{ padding: "0 12px", display: "flex", justifyContent: "center" }}>
            <input
              type="checkbox"
              checked={allSelected}
              ref={(el) => {
                if (el) el.indeterminate = someSelected && !allSelected;
              }}
              onChange={toggleAll}
              style={{ cursor: "pointer", accentColor: "var(--accent)" }}
            />
          </div>
          <div
            onClick={() => handleSort("position")}
            style={colStyle}
          >
            #<SortIcon field="position" />
          </div>
          <div onClick={() => handleSort("artist")} style={colStyle}>
            Artist<SortIcon field="artist" />
          </div>
          <div onClick={() => handleSort("title")} style={colStyle}>
            Title<SortIcon field="title" />
          </div>
          <div style={{ ...colStyle, cursor: "default" }}>SoundCloud</div>
          <div style={{ ...colStyle, cursor: "default" }}>Beatport</div>
          <div onClick={() => handleSort("status")} style={colStyle}>
            Status<SortIcon field="status" />
          </div>
        </div>

        {/* Rows */}
        <AnimatePresence initial={false}>
          {sorted.map((track, i) => {
            const isSelected = selected.has(track.id);
            return (
              <motion.div
                key={track.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ delay: i * 0.02, duration: 0.2 }}
                onClick={() => toggleOne(track.id)}
                style={{
                  display: "grid",
                  gridTemplateColumns: "44px 44px 180px 1fr 120px 120px 120px",
                  borderBottom: i < sorted.length - 1 ? "1px solid var(--border)" : "none",
                  background: isSelected
                    ? "var(--accent-dim)"
                    : track.isDuplicate
                    ? "var(--red-dim)"
                    : "transparent",
                  borderLeft: track.isDuplicate ? "2px solid var(--red)" : "2px solid transparent",
                  cursor: "pointer",
                  transition: "background 0.1s",
                  alignItems: "center",
                  minHeight: "44px",
                }}
                whileHover={{
                  backgroundColor: isSelected ? "rgba(99,102,241,0.15)" : "rgba(255,255,255,0.02)",
                }}
              >
                {/* Checkbox */}
                <div
                  style={{ padding: "0 12px", display: "flex", justifyContent: "center" }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => toggleOne(track.id)}
                    style={{ cursor: "pointer", accentColor: "var(--accent)" }}
                  />
                </div>
                {/* Position */}
                <div
                  className="mono"
                  style={{
                    padding: "0 12px",
                    fontSize: "12px",
                    color: "var(--muted)",
                  }}
                >
                  {track.position}
                </div>
                {/* Artist */}
                <div
                  className="mono"
                  style={{
                    padding: "0 12px",
                    fontSize: "12px",
                    color: "var(--text)",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                  title={track.artist}
                >
                  {track.artist}
                </div>
                {/* Title */}
                <div
                  className="mono"
                  style={{
                    padding: "0 12px",
                    fontSize: "12px",
                    color: "var(--text)",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                  title={track.title}
                >
                  {track.title}
                </div>
                {/* SoundCloud */}
                <div
                  style={{ padding: "0 12px" }}
                  onClick={(e) => {
                    if (track.soundcloudUrl) {
                      e.stopPropagation();
                      window.open(track.soundcloudUrl, "_blank");
                    }
                  }}
                >
                  {track.soundcloudUrl ? (
                    <span
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 4,
                        color: "var(--green)",
                        fontSize: "12px",
                        fontFamily: "'Plus Jakarta Sans', sans-serif",
                      }}
                    >
                      <Music2 size={12} />
                      <span>Listen</span>
                      <ExternalLink size={10} opacity={0.5} />
                    </span>
                  ) : (
                    <span style={{ color: "var(--border-2)", fontSize: "12px" }}>—</span>
                  )}
                </div>
                {/* Beatport */}
                <div
                  style={{ padding: "0 12px" }}
                  onClick={(e) => {
                    if (track.beatportUrl) {
                      e.stopPropagation();
                      window.open(track.beatportUrl, "_blank");
                    }
                  }}
                >
                  {track.beatportUrl ? (
                    <span
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 4,
                        color: "var(--amber)",
                        fontSize: "12px",
                        fontFamily: "'Plus Jakarta Sans', sans-serif",
                      }}
                    >
                      <ShoppingCart size={12} />
                      <span>Buy</span>
                      <ExternalLink size={10} opacity={0.5} />
                    </span>
                  ) : (
                    <span style={{ color: "var(--border-2)", fontSize: "12px" }}>—</span>
                  )}
                </div>
                {/* Status */}
                <div style={{ padding: "0 12px" }}>
                  <StatusBadge status={track.status} />
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {sorted.length === 0 && (
          <div
            style={{
              padding: "48px",
              textAlign: "center",
              color: "var(--muted)",
              fontFamily: "'Plus Jakarta Sans', sans-serif",
              fontSize: "14px",
            }}
          >
            No tracks match your search
          </div>
        )}
      </div>
    </div>
  );
}
