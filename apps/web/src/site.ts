import type { Locale } from "./types";
import { getContent } from "./content-i18n";
import { SITE_ORIGIN } from "./site-config";

export type SitePath = "/" | "/writing-checker" | "/writing-practice" | "/exam-practice" | "/about" | "/contact" | "/privacy" | "/admin" | "/404";

export const pageMetadata: Record<SitePath, { title: string; description: string; indexable: boolean }> = {
  "/": {
    title: "AI Writing - Daily Lexis — English Writing Practice and Feedback",
    description: "Practice English writing with CEFR-aligned feedback, guided topics, and IELTS or TOEIC writing exam practice.",
    indexable: true
  },
  "/writing-checker": { title: "Writing Checker — AI Writing - Daily Lexis", description: "Get CEFR-aligned feedback on your English writing draft.", indexable: true },
  "/writing-practice": { title: "Writing Practice — AI Writing - Daily Lexis", description: "Practice English writing with guided general and IELTS-style topics.", indexable: true },
  "/exam-practice": { title: "Exam Practice — AI Writing - Daily Lexis", description: "Complete IELTS and TOEIC writing practice tasks with timed sessions.", indexable: true },
  "/about": {
    title: "About AI Writing - Daily Lexis — English Writing Practice",
    description: "Learn how AI Writing - Daily Lexis helps English learners practice writing and receive structured, AI-assisted feedback.",
    indexable: true
  },
  "/contact": {
    title: "Contact AI Writing - Daily Lexis — Support and Feedback",
    description: "Contact AI Writing - Daily Lexis about product feedback, bug reports, feature suggestions, partnerships, or general inquiries.",
    indexable: true
  },
  "/privacy": {
    title: "Privacy Policy — AI Writing - Daily Lexis",
    description: "Read how AI Writing - Daily Lexis handles account information, writing submissions, AI processing, cookies, and stored evaluation data.",
    indexable: true
  },
  "/admin": {
    title: "Administration — AI Writing - Daily Lexis",
    description: "Private AI Writing - Daily Lexis administration area.",
    indexable: false
  },
  "/404": {
    title: "Page Not Found — AI Writing - Daily Lexis",
    description: "The requested AI Writing - Daily Lexis page could not be found.",
    indexable: false
  }
};

const localizedHomeMetadata: Record<Locale, { title: string; description: string }> = {
  en: pageMetadata["/"],
  vi: { title: "AI Writing - Daily Lexis — Luyện viết tiếng Anh và nhận phản hồi", description: "Luyện viết tiếng Anh với phản hồi theo CEFR, chủ đề hướng dẫn và bài luyện viết IELTS hoặc TOEIC." },
  zh: { title: "AI Writing - Daily Lexis — 英语写作练习与反馈", description: "通过 CEFR 写作反馈、引导主题以及 IELTS 或 TOEIC 写作模拟练习提升英语写作。" },
  ja: { title: "AI Writing - Daily Lexis — 英語ライティング練習とフィードバック", description: "CEFRに沿ったフィードバック、練習トピック、IELTS・TOEIC形式の課題で英語ライティングを練習できます。" }
};

export const resolveSitePath = (pathname: string): SitePath => {
  const normalized = pathname.length > 1 ? pathname.replace(/\/+$/u, "") : pathname;
  if (normalized === "/" || normalized === "/writing-checker" || normalized === "/writing-practice" || normalized === "/exam-practice" || normalized === "/about" || normalized === "/contact" || normalized === "/privacy") return normalized;
  if (normalized.startsWith("/admin")) return "/admin";
  return "/404";
};

const upsertMeta = (selector: string, attribute: "name" | "property", key: string, content: string) => {
  let element = document.head.querySelector<HTMLMetaElement>(selector);
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attribute, key);
    document.head.append(element);
  }
  element.content = content;
};

export const applyPageMetadata = (path: SitePath, locale: Locale) => {
  const copy = getContent(locale);
  const localized = path === "/" ? localizedHomeMetadata[locale]
    : path === "/about" ? { title: `${copy.about.eyebrow} — AI Writing - Daily Lexis`, description: copy.about.intro }
      : path === "/contact" ? { title: `${copy.contact.title} — AI Writing - Daily Lexis`, description: copy.contact.intro }
        : path === "/privacy" ? { title: `${copy.privacy.eyebrow} — AI Writing - Daily Lexis`, description: copy.privacy.intro }
          : path === "/404" ? { title: `${copy.notFound.title} — AI Writing - Daily Lexis`, description: copy.notFound.description }
            : null;
  const metadata = localized ? { ...pageMetadata[path], ...localized } : pageMetadata[path];
  document.title = metadata.title;
  upsertMeta('meta[name="description"]', "name", "description", metadata.description);
  upsertMeta('meta[name="robots"]', "name", "robots", metadata.indexable ? "index, follow" : "noindex, nofollow");
  upsertMeta('meta[property="og:title"]', "property", "og:title", metadata.title);
  upsertMeta('meta[property="og:description"]', "property", "og:description", metadata.description);
  upsertMeta('meta[property="og:type"]', "property", "og:type", "website");

  const canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  const openGraphUrl = document.head.querySelector<HTMLMetaElement>('meta[property="og:url"]');
  if (metadata.indexable) {
    const canonicalUrl = `${SITE_ORIGIN}${path === "/" ? "/" : path}`;
    const canonicalElement = canonical ?? document.createElement("link");
    canonicalElement.rel = "canonical";
    canonicalElement.href = canonicalUrl;
    if (!canonical) document.head.append(canonicalElement);
    upsertMeta('meta[property="og:url"]', "property", "og:url", canonicalUrl);
  } else {
    canonical?.remove();
    openGraphUrl?.remove();
  }

  const existingSchema = document.getElementById("website-structured-data");
  if (path === "/") {
    const schema = existingSchema ?? document.createElement("script");
    schema.id = "website-structured-data";
    schema.setAttribute("type", "application/ld+json");
    schema.textContent = JSON.stringify({ "@context": "https://schema.org", "@type": "WebSite", name: "AI Writing - Daily Lexis", url: `${SITE_ORIGIN}/`, description: metadata.description });
    if (!existingSchema) document.head.append(schema);
  } else {
    existingSchema?.remove();
  }
};
