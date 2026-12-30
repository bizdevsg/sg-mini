import { ClientAreaRegulerNewsSidebarArticleCard } from "@/components/molecules/ClientAreaRegulerNewsSidebarArticleCard";
import { ClientAreaRegulerSectionHeader } from "@/components/molecules/ClientAreaRegulerSectionHeader";
import type { NewsFeedArticle } from "@/lib/news.shared";
import type { AppLocale } from "@/locales";

type ClientAreaRegulerNewsDetailSidebarSectionProps = {
  hrefBasePath?: string;
  title: string;
  articles: NewsFeedArticle[];
  locale: AppLocale;
};

export function ClientAreaRegulerNewsDetailSidebarSection({
  title,
  articles,
  hrefBasePath,
  locale,
}: ClientAreaRegulerNewsDetailSidebarSectionProps) {
  return (
    <div>
      <ClientAreaRegulerSectionHeader title={title} />
      <div className="mt-4 space-y-4">
        {articles.length ? (
          articles.map((article) => (
            <ClientAreaRegulerNewsSidebarArticleCard
              key={article.slug}
              article={article}
              hrefBasePath={hrefBasePath}
              locale={locale}
            />
          ))
        ) : (
          <p className="text-sm text-zinc-300">-</p>
        )}
      </div>
    </div>
  );
}
