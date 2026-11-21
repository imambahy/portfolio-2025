// Medium articles, read from the public RSS feed (latest 10 posts) on the server and cached.
// No dependencies: the feed's shape is small and stable, so it is parsed with a few regexes.

export const MEDIUM_PROFILE = "https://medium.com/@imambahyp";
const FEED_URL = "https://medium.com/feed/@imambahyp";
const REVALIDATE_SECONDS = 60 * 60; // refresh the feed at most once an hour

export type Article = {
  slug: string;
  title: string;
  url: string; // canonical Medium URL
  publishedAt: string; // ISO date
  tags: string[];
  excerpt: string;
  readingMinutes: number;
  html: string; // sanitized article body
};

/** What list views need (no body), so the home page doesn't ship every article's HTML to the browser. */
export type ArticleSummary = Omit<Article, "html">;
export const toSummary = (a: Article): ArticleSummary => ({
  slug: a.slug,
  title: a.title,
  url: a.url,
  publishedAt: a.publishedAt,
  tags: a.tags,
  excerpt: a.excerpt,
  readingMinutes: a.readingMinutes,
});

const cdata = (s: string) => s.replace(/^<!\[CDATA\[/, "").replace(/\]\]>$/, "").trim();
const pick = (item: string, tag: string) => {
  const m = item.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`));
  return m ? cdata(m[1]) : "";
};
const decode = (s: string) =>
  s
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;/g, "'")
    .replace(/&nbsp;/g, " ");

// Only the tags Medium's feed actually uses; everything else (and every attribute except an
// https image src/alt or link href) is dropped. Medium's 1px tracking image is removed too.
const ALLOWED = new Set(["p", "br", "em", "strong", "blockquote", "ul", "ol", "li", "figure", "figcaption", "img", "h3", "h4", "a", "hr", "code", "pre"]);
function sanitize(html: string) {
  return html
    .replace(/<(script|style|iframe|object|embed)[\s\S]*?<\/\1>/gi, "")
    .replace(/<img[^>]+medium\.com\/_\/stat[^>]*>/gi, "")
    .replace(/<(\/?)([a-z0-9]+)([^>]*)>/gi, (_, close: string, name: string, attrs: string) => {
      const tag = name.toLowerCase();
      if (!ALLOWED.has(tag)) return "";
      if (close) return `</${tag}>`;
      const attr = (n: string) => attrs.match(new RegExp(`\\s${n}="([^"]*)"`, "i"))?.[1];
      if (tag === "img") {
        const src = attr("src");
        if (!src?.startsWith("https://")) return "";
        return `<img src="${src}" alt="${(attr("alt") ?? "").replace(/"/g, "&quot;")}" loading="lazy" decoding="async">`;
      }
      if (tag === "a") {
        const href = attr("href");
        return href?.startsWith("https://") ? `<a href="${href}" target="_blank" rel="noopener noreferrer">` : "<a>";
      }
      return `<${tag}>`;
    });
}

function parseItem(item: string): Article | null {
  const url = pick(item, "link").split("?")[0];
  const slug = url.split("/").pop();
  if (!slug) return null;
  const html = sanitize(pick(item, "content:encoded"));
  const text = decode(html.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
  const words = text.split(" ").filter(Boolean).length;
  return {
    slug,
    title: decode(pick(item, "title")),
    url,
    publishedAt: new Date(pick(item, "pubDate")).toISOString(),
    tags: [...item.matchAll(/<category>([\s\S]*?)<\/category>/g)].map((m) => cdata(m[1])),
    excerpt: text.length > 170 ? `${text.slice(0, 167).replace(/\s+\S*$/, "")}…` : text,
    readingMinutes: Math.max(1, Math.round(words / 200)),
    html,
  };
}

/** Latest articles, newest first. Returns [] if Medium can't be reached, so the page still renders. */
export async function getArticles(): Promise<Article[]> {
  try {
    const res = await fetch(FEED_URL, { next: { revalidate: REVALIDATE_SECONDS } });
    if (!res.ok) return [];
    const xml = await res.text();
    return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)]
      .map((m) => parseItem(m[1]))
      .filter((a): a is Article => a !== null);
  } catch {
    return [];
  }
}

/** One article, with image sizes filled in so the reader page doesn't shift as images load. */
export async function getArticle(slug: string): Promise<Article | undefined> {
  const article = (await getArticles()).find((a) => a.slug === slug);
  return article && { ...article, html: await withImageSizes(article.html) };
}

// Reads an image's pixel size from the first bytes of the file (JPEG, PNG, GIF, WebP).
function imageSize(b: Uint8Array): { w: number; h: number } | null {
  const u16be = (i: number) => (b[i] << 8) | b[i + 1];
  const u16le = (i: number) => b[i] | (b[i + 1] << 8);
  const u24le = (i: number) => b[i] | (b[i + 1] << 8) | (b[i + 2] << 16);
  if (b[0] === 0x89 && b[1] === 0x50) return { w: (b[16] << 24) | (b[17] << 16) | u16be(18), h: (b[20] << 24) | (b[21] << 16) | u16be(22) }; // PNG IHDR
  if (b[0] === 0x47 && b[1] === 0x49) return { w: u16le(6), h: u16le(8) }; // GIF
  if (b[0] === 0x52 && b[8] === 0x57) {
    const kind = String.fromCharCode(b[12], b[13], b[14], b[15]); // WebP
    if (kind === "VP8 ") return { w: u16le(26) & 0x3fff, h: u16le(28) & 0x3fff };
    if (kind === "VP8L") return { w: 1 + (u16le(21) & 0x3fff), h: 1 + (((b[22] >> 6) | (b[23] << 2) | ((b[24] & 0xf) << 10)) & 0x3fff) };
    if (kind === "VP8X") return { w: 1 + u24le(24), h: 1 + u24le(27) };
  }
  if (b[0] === 0xff && b[1] === 0xd8) {
    // JPEG: walk the segments to the start-of-frame marker
    let i = 2;
    while (i + 9 < b.length) {
      if (b[i] !== 0xff) return null;
      const marker = b[i + 1];
      if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) return { w: u16be(i + 7), h: u16be(i + 5) };
      i += 2 + u16be(i + 2);
    }
  }
  return null;
}

async function probe(src: string) {
  try {
    const res = await fetch(src, { headers: { Range: "bytes=0-65535" }, next: { revalidate: 60 * 60 * 24 } });
    return res.ok ? imageSize(new Uint8Array(await res.arrayBuffer())) : null;
  } catch {
    return null;
  }
}

// Adds width/height to each image (reserves its space: no layout shift) and loads the first one
// eagerly with high priority (it's usually the largest thing on screen), the rest lazily.
async function withImageSizes(html: string) {
  const srcs = [...html.matchAll(/<img src="([^"]+)"/g)].map((m) => m[1]);
  const sizes = await Promise.all(srcs.map(probe));
  let n = 0;
  return html.replace(/<img src="([^"]+)" alt="([^"]*)" loading="lazy" decoding="async">/g, (tag, src, alt) => {
    const size = sizes[n];
    const first = n++ === 0;
    const dims = size ? ` width="${size.w}" height="${size.h}"` : "";
    const load = first ? ` fetchpriority="high"` : ` loading="lazy"`;
    return `<img src="${src}" alt="${alt}"${dims}${load} decoding="async">`;
  });
}

export const formatDate = (iso: string) =>
  // UTC so server and browser render the same day (no hydration mismatch)
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
