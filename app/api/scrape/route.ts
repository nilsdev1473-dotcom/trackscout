import { NextRequest, NextResponse } from "next/server";
import * as cheerio from "cheerio";
import { Track, TrackStatus } from "@/types/track";

export async function POST(req: NextRequest) {
  try {
    const { url } = await req.json();

    if (!url || !url.includes("1001tracklists")) {
      return NextResponse.json(
        { error: "Please provide a valid 1001Tracklists URL" },
        { status: 400 }
      );
    }

    const response = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.5",
        "Cache-Control": "no-cache",
      },
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: `Failed to fetch page: ${response.status}` },
        { status: 502 }
      );
    }

    const html = await response.text();
    const $ = cheerio.load(html);

    const tracks: Track[] = [];

    // 1001Tracklists track selectors
    $(".tlpItem, .tlpTrack, [class*='track']").each((i, el) => {
      const $el = $(el);

      // Try multiple selectors for artist and title
      let artist = $el.find(".trackArtists, .tlp-artists, [class*='artist']").first().text().trim();
      let title = $el.find(".trackValue, .tlp-title, [class*='title']").first().text().trim();

      // Fallback: parse from combined text
      if (!artist && !title) {
        const combined = $el.find(".trackFormat, .tl-track").first().text().trim();
        if (combined.includes(" - ")) {
          const parts = combined.split(" - ");
          artist = parts[0].trim();
          title = parts.slice(1).join(" - ").trim();
        }
      }

      if (!artist && !title) return;

      // Extract links
      let soundcloudUrl: string | undefined;
      let beatportUrl: string | undefined;

      $el.find("a[href]").each((_, link) => {
        const href = $(link).attr("href") || "";
        if (href.includes("soundcloud.com") && !soundcloudUrl) {
          soundcloudUrl = href;
        }
        if (href.includes("beatport.com") && !beatportUrl) {
          beatportUrl = href;
        }
      });

      // Determine status
      let status: TrackStatus = "not_found";
      const text = $el.text().toLowerCase();
      if (text.includes("free download") || text.includes("free dl") || soundcloudUrl) {
        status = "free";
      } else if (beatportUrl) {
        status = "beatport";
      }

      tracks.push({
        id: `track-${i}`,
        position: i + 1,
        artist: artist || "Unknown Artist",
        title: title || "Unknown Track",
        soundcloudUrl,
        beatportUrl,
        status,
      });
    });

    // If no tracks found with primary selectors, try broader parse
    if (tracks.length === 0) {
      // Try data attributes or script tags for JSON data
      const scriptContent = $("script[type='application/ld+json']").text();
      if (scriptContent) {
        try {
          const jsonData = JSON.parse(scriptContent);
          const trackList = jsonData.track || jsonData.tracks || [];
          trackList.forEach((t: { name?: string; byArtist?: { name?: string } }, i: number) => {
            if (t.name) {
              tracks.push({
                id: `track-${i}`,
                position: i + 1,
                artist: t.byArtist?.name || "Unknown Artist",
                title: t.name,
                status: "not_found",
              });
            }
          });
        } catch {
          // ignore JSON parse errors
        }
      }
    }

    // Fallback: try to find any track-like structure
    if (tracks.length === 0) {
      let fallbackIdx = 0;
      $("[class*='track'], [class*='Track']").each((_, el) => {
        const $el = $(el);
        const text = $el.text().trim();
        if (text.length > 3 && text.length < 200 && text.includes(" - ")) {
          const parts = text.split(" - ");
          tracks.push({
            id: `track-${fallbackIdx}`,
            position: fallbackIdx + 1,
            artist: parts[0].trim(),
            title: parts.slice(1).join(" - ").trim(),
            status: "not_found",
          });
          fallbackIdx++;
        }
      });
    }

    // Deduplicate and mark duplicates
    const seen = new Map<string, number>();
    tracks.forEach((track) => {
      const key = `${track.artist.toLowerCase()}|${track.title.toLowerCase()}`;
      seen.set(key, (seen.get(key) || 0) + 1);
    });
    tracks.forEach((track) => {
      const key = `${track.artist.toLowerCase()}|${track.title.toLowerCase()}`;
      track.isDuplicate = (seen.get(key) || 0) > 1;
    });

    return NextResponse.json({ tracks, total: tracks.length, url });
  } catch (error) {
    console.error("Scrape error:", error);
    return NextResponse.json(
      { error: "Failed to scrape tracklist. Please check the URL and try again." },
      { status: 500 }
    );
  }
}
