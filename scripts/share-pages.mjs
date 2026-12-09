// Link-preview (Open Graph / Twitter) settings for every page on the site.
//
// When a link is shared in iMessage, Facebook, Instagram DMs, Slack, etc., the
// preview shows the title, description and image listed here for that page.
//
// - Offering pages take their title and description from the CMS copy in
//   src/content/offerings/<slug>.json (title + cardDesc), so edits there flow
//   into previews on the next deploy.
// - `photo` is the picture used on the share card. Offering pages use the
//   CMS `image` when one is set, otherwise the photo listed here.
// - After changing a photo or a card's words, regenerate the cards with
//   `node scripts/make-share-images.mjs` and commit public/share/*.jpg.

import { readFileSync, readdirSync } from "node:fs";

export const SITE_URL = "https://divineemergence.org";

const offering = (slug) =>
  JSON.parse(readFileSync(new URL(`../src/content/offerings/${slug}.json`, import.meta.url), "utf8"));

/** One entry per shareable page. `paths` are every URL that shows it; the first is canonical. */
const offeringPage = (slug, { photo, paths, eyebrow, tagline }) => {
  const c = offering(slug);
  return {
    key: slug,
    paths: paths ?? [`/offerings/${slug}`],
    title: c.title,
    description: c.cardDesc || c.intro || "",
    eyebrow: eyebrow ?? c.eyebrow ?? "",
    tagline,
    photo: typeof c.image === "string" && c.image ? c.image : photo,
  };
};

/** One preview per published event page (/events/<id>), using the events card. */
const eventPages = () => {
  const dir = new URL("../src/content/events/", import.meta.url);
  let names = [];
  try {
    names = readdirSync(dir).filter((n) => n.endsWith(".json"));
  } catch {
    return [];
  }
  return names
    .map((n) => ({ id: n.replace(/\.json$/, ""), e: JSON.parse(readFileSync(new URL(n, dir), "utf8")) }))
    .filter(({ e }) => e.published !== false && e.title && e.date)
    .map(({ id, e }) => ({
      key: `event-${id}`,
      paths: [`/events/${id}`],
      title: e.title,
      description: [e.cost, e.location, e.description].filter(Boolean).join(" · ").slice(0, 200),
      image: e.image && e.image.startsWith("/") ? e.image : "/share/events.jpg",
    }));
};

/** One preview per published blog post (/blog/<id>). */
const blogPages = () => {
  const dir = new URL("../src/content/blog/", import.meta.url);
  let names = [];
  try {
    names = readdirSync(dir).filter((n) => n.endsWith(".json"));
  } catch {
    return [];
  }
  const plain = (md = "") => md.replace(/\{%\s*video\s+\S+\s*%\}/gi, "").replace(/^\s*<?https?:\/\/\S+>?\s*$/gm, "").replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/[#>*_`~-]+/g, " ").replace(/\s+/g, " ").trim();
  return names
    .map((n) => ({ id: n.replace(/\.json$/, ""), p: JSON.parse(readFileSync(new URL(n, dir), "utf8")) }))
    .filter(({ p }) => p.published !== false && p.title && p.body)
    .map(({ id, p }) => ({
      key: `blog-${id}`,
      paths: [`/blog/${id}`],
      title: p.title,
      description: (p.summary?.trim() || plain(p.body)).slice(0, 200),
      image: p.image && p.image.startsWith("/") ? p.image : "/share/blog.jpg",
    }));
};

export function sharePages() {
  return [
    ...eventPages(),
    ...blogPages(),
    {
      key: "blog",
      paths: ["/blog"],
      title: "The Journal",
      description: "Stories, experiences, and lessons from Laura's path: breath, medicine, integration, and coming home to yourself.",
      eyebrow: "Reflections from Laura",
      tagline: "Breath, medicine, and coming home to yourself",
      photo: "public/site/about-laura.webp",
    },
    {
      key: "podcasts",
      paths: ["/podcasts"],
      title: "Podcasts & Conversations",
      description: "Podcast conversations with Laura about breathwork, ancestral medicine, healing, and integration.",
      eyebrow: "As Heard On",
      tagline: "Conversations on breath, medicine, and healing",
      photo: "public/offerings/coaching-1.webp",
    },
    {
      key: "home",
      paths: ["/"],
      // The homepage keeps the original brand card (public/og-image.png).
      image: "/og-image.png",
      title: "Divine Emergence | Breathwork, Psychedelic Therapy & Retreats",
      fullTitle: true,
      description:
        "Reconnect to your wholeness through breathwork, psychedelic therapies, and integration. Guiding people beyond survival into clarity, personal power, and true freedom.",
    },
    offeringPage("breathwork", {
      photo: "public/offerings/breathwork-1.webp",
      tagline: "Regulate your nervous system with the breath",
    }),
    offeringPage("bufo-alvarius", {
      photo: "public/offerings/bufo-alvarius-1.webp",
      tagline: "Sacred medicine held with safety and reverence",
    }),
    offeringPage("kambo", {
      photo: "src/assets/waterfall.jpg",
      tagline: "A traditional Amazonian cleanse",
    }),
    offeringPage("reverence-retreat", {
      photo: "public/offerings/reverence-retreat-hero.webp",
      paths: ["/reverence-retreat", "/offerings/reverence-retreat"],
      eyebrow: "Immersive Retreat",
      tagline: "Five days in the jungle outside Tulum, Mexico",
    }),
    offeringPage("workshops-events", {
      photo: "src/assets/de-circle.webp",
      tagline: "Breathwork circles and community gatherings",
    }),
    offeringPage("coaching", {
      photo: "public/offerings/coaching-1.webp",
      tagline: "Breathwork-focused 1:1 coaching",
    }),
    offeringPage("training", {
      photo: "public/offerings/training-4.webp",
      tagline: "Become a certified breathwork practitioner",
    }),
    offeringPage("regulation-is-power", {
      photo: "public/offerings/regulation-is-power-12.webp",
      tagline: "A 6-week nervous system reset",
    }),
    {
      key: "events",
      paths: ["/events"],
      title: "Upcoming Workshops & Events",
      description:
        "Breathwork circles, sound journeys, and community gatherings. Come breathe in person, regulate your nervous system, and find your people.",
      eyebrow: "In Person, South Florida",
      tagline: "Breathwork circles, sound journeys, community",
      photo: "src/assets/de-circle.webp",
    },
    {
      key: "ebook",
      paths: ["/ebook"],
      title: "Bufo Alvarius: Free Ebook",
      description:
        "A free ebook on Bufo Alvarius: dive into 5-MeO, processing, and integration. Read it right in your browser.",
      eyebrow: "Free Ebook",
      tagline: "5-MeO, processing, and integration",
      photo: "public/ebook/page-1.webp",
      photoFit: "contain",
    },
    {
      key: "coaching-call",
      paths: ["/coaching-call"],
      title: "Your Free Clarity Call",
      description: "Watch this short video before we meet, so you can get the most out of our time together.",
      eyebrow: "Before We Meet",
      tagline: "A short video to help you prepare",
      photo: "public/offerings/coaching-1.webp",
    },
    {
      key: "prep-kambufo",
      paths: ["/prep/kambufo"],
      title: "Kambo & Bufo Preparation Guide",
      description: "Your Kambo & Bufo preparation guide from Divine Emergence. Please read it in full, then sign to confirm.",
      eyebrow: "Read & Sign",
      tagline: "How to prepare your body, mind, and spirit",
      photo: "src/assets/waterfall.jpg",
      noindex: true,
    },
    {
      key: "prep-microdose",
      paths: ["/prep/microdose"],
      title: "Bufo Microdose Preparation Guide",
      description: "Your Bufo microdose preparation guide from Divine Emergence. Please read it in full, then sign to confirm.",
      eyebrow: "Read & Sign",
      tagline: "Preparing your mind, body, and environment",
      photo: "public/offerings/bufo-alvarius-1.webp",
      noindex: true,
    },
    {
      key: "integration-guide",
      paths: ["/integration"],
      title: "Bufo Integration Guide",
      description: "Your Bufo integration guide from Divine Emergence: support for the days and weeks after your ceremony.",
      eyebrow: "After Your Ceremony",
      tagline: "Bringing what came forward into daily life",
      photo: "public/offerings/breathwork-1.webp",
      noindex: true,
    },
    {
      key: "bwintegration",
      paths: ["/bwintegration"],
      title: "Breathwork Integration Guide",
      description: "Your breathwork integration guide from Divine Emergence: gentle support for the days after your session.",
      eyebrow: "After Your Session",
      tagline: "Bringing what came up into daily life",
      photo: "public/offerings/breathwork-2.webp",
      noindex: true,
    },
    {
      key: "intake",
      paths: ["/intake"],
      title: "Ceremony Intake Form",
      description:
        "Your confidential intake form and waiver for ceremony with Divine Emergence. Your answers are private and used only to keep you safe.",
      eyebrow: "Confidential",
      tagline: "Intake form and waiver for ceremony",
      photo: null,
      noindex: true,
    },
  ];
}
