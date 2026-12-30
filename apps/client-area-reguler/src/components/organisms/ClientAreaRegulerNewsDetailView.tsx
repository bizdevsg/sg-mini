"use client";

import type { NewsArticleDetail, NewsFeedArticle } from "@/lib/news.shared";
import { ClientAreaRegulerNewsDetailPanel } from "@/components/organisms/ClientAreaRegulerNewsDetailPanel";
import { ClientAreaRegulerShell } from "@/components/organisms/ClientAreaRegulerShell";
import type { BreakingNewsItem } from "@/components/organisms/client-area.types";
import type { AppLocale } from "@/locales";

type ClientAreaRegulerNewsDetailViewProps = {
  article: NewsArticleDetail;
  breakingNews?: BreakingNewsItem[];
  latestArticles: NewsFeedArticle[];
  locale: AppLocale;
  relatedArticles: NewsFeedArticle[];
};

export function ClientAreaRegulerNewsDetailView({
  article,
  breakingNews,
  latestArticles,
  locale,
  relatedArticles,
}: ClientAreaRegulerNewsDetailViewProps) {
  return (
    <ClientAreaRegulerShell activeTab="news" breakingNews={breakingNews} locale={locale}>
      <ClientAreaRegulerNewsDetailPanel
        article={article}
        latestArticles={latestArticles}
        locale={locale}
        relatedArticles={relatedArticles}
      />
    </ClientAreaRegulerShell>
  );
}
