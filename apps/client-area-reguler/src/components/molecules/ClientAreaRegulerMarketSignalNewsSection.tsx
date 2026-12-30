import { ClientAreaRegulerArticleCard } from "@/components/molecules/ClientAreaRegulerArticleCard";
import type { ArticleItem } from "@/components/organisms/client-area.shared";
import type { AppLocale } from "@/locales";

type ClientAreaRegulerMarketSignalNewsSectionProps = {
  items: ArticleItem[];
  locale: AppLocale;
};

export function ClientAreaRegulerMarketSignalNewsSection({
  items,
  locale,
}: ClientAreaRegulerMarketSignalNewsSectionProps) {
  return (
    <div className="mt-6">
      <div className="grid gap-3">
        {items.map((article) => (
          <ClientAreaRegulerArticleCard
            key={article.id ?? article.title}
            article={article}
            href={
              article.slug
                ? `/${locale}/client-area/news/${article.slug}`
                : undefined
            }
          />
        ))}
      </div>
    </div>
  );
}
