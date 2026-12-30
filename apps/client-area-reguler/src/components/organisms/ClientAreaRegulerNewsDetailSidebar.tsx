import { ClientAreaRegulerNewsDetailSidebarSection } from "@/components/molecules/ClientAreaRegulerNewsDetailSidebarSection";
import type { NewsFeedArticle } from "@/lib/news.shared";
import type { AppLocale } from "@/locales";
import { ClientAreaRegulerScrollReveal } from "../molecules/ClientAreaRegulerScrollReveal";

type ClientAreaRegulerNewsDetailSidebarProps = {
  hrefBasePath?: string;
  locale: AppLocale;
  relatedArticles: NewsFeedArticle[];
  labels: {
    relatedNews: string;
  };
};

export function ClientAreaRegulerNewsDetailSidebar({
  hrefBasePath,
  locale,
  relatedArticles,
  labels,
}: ClientAreaRegulerNewsDetailSidebarProps) {
  return (
    <ClientAreaRegulerScrollReveal effect="fade-left">
      <aside className="space-y-4">
        <ClientAreaRegulerNewsDetailSidebarSection
          title={labels.relatedNews}
          articles={relatedArticles}
          hrefBasePath={hrefBasePath}
          locale={locale}
        />
      </aside>
    </ClientAreaRegulerScrollReveal>
  );
}
