# TrackScout Design System

## Vision
"Rekordbox meets Linear — dark, precise, minimal, functional."
Data-density of professional DJ software. Clarity of modern SaaS. Zero decoration for decoration's sake.

## Fonts
- **Plus Jakarta Sans** — UI chrome: nav, headings, labels, buttons
- **JetBrains Mono** — ALL track data: artist names, track titles, links, timestamps

## Colors (CSS variables)
- `--bg`: #0A0A0C
- `--surface`: #111116
- `--surface-2`: #17171E
- `--border`: #1E1E26
- `--border-2`: #2A2A36
- `--text`: #F0F0F4
- `--muted`: #6B6B7A
- `--accent`: #6366F1
- `--accent-dim`: #6366F120
- `--green`: #22C55E
- `--amber`: #F59E0B
- `--red`: #EF4444

## Status Badges
- Free download: green pill — `--green`
- Beatport only: amber pill — `--amber`
- Not found: gray pill — `--muted`
- Duplicate: subtle red left border on row

## Animations
- Page load: fade + slide up (y: 20 → 0)
- Table rows: stagger 0.03s per row
- Spring: `{ type: "spring", stiffness: 300, damping: 30 }`
- Hover: subtle bg shift on rows
