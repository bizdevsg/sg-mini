"use client";

import { ClientAreaRegulerShell } from "@/components/organisms/ClientAreaRegulerShell";
import { ClientAreaRegulerNewsBrowser } from "@/components/organisms/ClientAreaRegulerNewsBrowser";
import type { BreakingNewsItem } from "@/components/organisms/client-area.types";
import type { NewsFeedArticle } from "@/lib/news.shared";
import { getMessages, type AppLocale } from "@/locales";

type ClientAreaRegulerNewsViewProps = {
  articles: NewsFeedArticle[];
  breakingNews?: BreakingNewsItem[];
  locale: AppLocale;
};

/**
 * Same news list as the public website (ClientAreaRegulerNewsBrowser: category sidebar, search,
 * sort/period filter, featured first card), rendered inside the client-area
 * shell. Article links stay inside the client area.
 */
export function ClientAreaRegulerNewsView({
  articles,
  breakingNews,
  locale,
}: ClientAreaRegulerNewsViewProps) {
  const labels = getMessages(locale).newsPage;

  return (
    <ClientAreaRegulerShell activeTab="news" breakingNews={breakingNews} locale={locale}>
      <ClientAreaRegulerNewsBrowser
        articles={articles}
        hrefBasePath="/client-area/news"
        labels={labels}
        locale={locale}
      />
    </ClientAreaRegulerShell>
  );
}
