import { marked } from "marked";
import DOMPurify from "dompurify";
import { embedUrl } from "@/lib/media";

// Turns blog text written in the CMS (Markdown: **bold**, *italic*, ## headings,
// - lists, [links](https://...)) into safe HTML. Anything risky, like scripts
// or inline event handlers, is stripped out.
//
// Videos: a line written by the editor's Video button ({% video LINK %}), or a
// YouTube, Vimeo, Spotify or Apple Podcasts link on a line by itself, becomes
// a player. A link to an .mp4/.webm/.mov file becomes a plain video player.

const VIDEO_FILE = /^(https:\/\/\S+|\/uploads\/\S+)\.(mp4|webm|mov)(\?\S*)?$/i;
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

/** The player HTML for a link, or null if it isn't something we can play. */
function player(link: string): string | null {
  const url = link.trim().replace(/^<|>$/g, "");
  if (VIDEO_FILE.test(url)) {
    return `<div class="de-video de-video--file"><video controls playsinline preload="metadata" src="${esc(url)}"></video></div>`;
  }
  const src = embedUrl(url);
  if (!src) return null;
  const audio = /spotify\.com|podcasts\.apple\.com/.test(src);
  return `<div class="de-video${audio ? " de-video--audio" : ""}"><iframe src="${esc(src)}" title="Embedded media" loading="lazy" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" allowfullscreen sandbox="allow-scripts allow-same-origin allow-popups allow-forms allow-presentation allow-popups-to-escape-sandbox"></iframe></div>`;
}

export function renderMarkdown(md: string): string {
  const players: string[] = [];
  // Swap video lines for placeholders that survive Markdown + sanitizing.
  const prepared = (md ?? "")
    .split("\n")
    .map((line) => {
      const t = line.trim();
      const link = t.match(/^\{%\s*video\s+(\S+)\s*%\}$/i)?.[1] ?? (/^<?https?:\/\/\S+>?$|^\/uploads\/\S+$/.test(t) ? t : null);
      const html = link ? player(link) : null;
      if (!html) return line;
      players.push(html);
      return `\nDEVIDEO${players.length - 1}X\n`;
    })
    .join("\n");
  const html = marked.parse(prepared, { async: false, gfm: true, breaks: true }) as string;
  let clean = DOMPurify.sanitize(html, { USE_PROFILES: { html: true } });
  // Open outside links in a new tab.
  clean = clean.replace(/<a href="(https?:\/\/[^"]+)"/g, '<a href="$1" target="_blank" rel="noopener noreferrer"');
  // Put the players back (built by us from checked links, so they skip the sanitizer).
  return clean.replace(/<p>DEVIDEO(\d+)X<\/p>/g, (_, i) => players[Number(i)] ?? "");
}

/** Plain-text preview of a post, for listings and link previews. */
export function excerpt(md: string, max = 180): string {
  const text = (md ?? "")
    .replace(/\{%\s*video\s+\S+\s*%\}/gi, "")
    .replace(/^\s*(<?https?:\/\/\S+>?|\/uploads\/\S+)\s*$/gm, "")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[#>*_`~-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return text.length > max ? `${text.slice(0, max).replace(/\s+\S*$/, "")}…` : text;
}
