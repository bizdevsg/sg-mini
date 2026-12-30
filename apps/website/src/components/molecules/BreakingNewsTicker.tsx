import Link from "next/link";

import type { NewsFeedArticle } from "@/lib/news.shared";
import type { AppLocale } from "@/locales";

type BreakingNewsTickerProps = {
  articles: NewsFeedArticle[];
  label: string;
  locale: AppLocale;
};

export function BreakingNewsTicker({
  articles,
  label,
  locale,
}: BreakingNewsTickerProps) {
  if (!articles.length) {
    return null;
  }

  // Daftar diduplikasi agar loop marquee (-50%) terlihat mulus.
  const loopedArticles = [...articles, ...articles];

  return (
    <section
      aria-label={label}
      className="border-y border-yellow-500/20 bg-black/60"
    >
      <div className="mx-auto flex max-w-8xl items-stretch">
        <div className="z-10 flex shrink-0 items-center gap-2 bg-yellow-500 px-4 py-3 text-xs font-bold uppercase tracking-widest text-black">
          <span className="h-2 w-2 animate-pulse rounded-full bg-black" />
          {label}
        </div>

        <div className="relative min-w-0 flex-1 overflow-hidden">
          <div className="flex w-max items-center py-3 [animation:regulator-marquee_60s_linear_infinite] hover:[animation-play-state:paused] motion-reduce:[animation:none]">
            {loopedArticles.map((article, index) => (
              <Link
                key={`${article.id}-${index}`}
                href={`/${locale}/news/${article.slug}`}
                aria-hidden={index >= articles.length ? true : undefined}
                tabIndex={index >= articles.length ? -1 : undefined}
                className="flex items-center whitespace-nowrap px-6 text-sm text-white/85 transition-colors hover:text-yellow-400"
              >
                <span className="mr-6 text-yellow-500/70">◆</span>
                {article.title}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
