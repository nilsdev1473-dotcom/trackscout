"use client";
import { TrackStatus } from "@/types/track";

const statusConfig: Record<TrackStatus, { label: string; color: string; bg: string }> = {
  free: { label: "Free DL", color: "var(--green)", bg: "var(--green-dim)" },
  beatport: { label: "Beatport", color: "var(--amber)", bg: "var(--amber-dim)" },
  not_found: { label: "Not Found", color: "var(--muted)", bg: "rgba(107,107,122,0.1)" },
};

export function StatusBadge({ status }: { status: TrackStatus }) {
  const config = statusConfig[status];
  return (
    <span
      style={{
        color: config.color,
        background: config.bg,
        border: `1px solid ${config.color}30`,
        borderRadius: "4px",
        padding: "2px 8px",
        fontSize: "11px",
        fontWeight: 600,
        letterSpacing: "0.05em",
        fontFamily: "'Plus Jakarta Sans', sans-serif",
        textTransform: "uppercase",
        whiteSpace: "nowrap",
      }}
    >
      {config.label}
    </span>
  );
}
