import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TrackScout — DJ Tracklist Intelligence",
  description: "Scrape, search, and export DJ tracklists from 1001Tracklists. Find Beatport and SoundCloud links instantly.",
  openGraph: {
    title: "TrackScout",
    description: "DJ Tracklist Intelligence",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body style={{ background: "var(--bg)", color: "var(--text)" }}>
        {children}
      </body>
    </html>
  );
}
