import type { NewsArticleDetail, NewsFeedArticle } from "@/lib/news.shared";
import { getMessages, type AppLocale } from "@/locales";
import { ClientAreaRegulerNewsFeedArticleCard } from "@/components/molecules/ClientAreaRegulerNewsFeedArticleCard";
import { ClientAreaRegulerNewsDetailArticleBody } from "@/components/organisms/ClientAreaRegulerNewsDetailArticleBody";
import { ClientAreaRegulerNewsDetailHeader } from "@/components/organisms/ClientAreaRegulerNewsDetailHeader";
import { ClientAreaRegulerNewsDetailSidebar } from "@/components/organisms/ClientAreaRegulerNewsDetailSidebar";
import Image from "next/image";
import { ClientAreaRegulerSectionHeader } from "../molecules/ClientAreaRegulerSectionHeader";

type ClientAreaRegulerNewsDetailPanelProps = {
  article: NewsArticleDetail;
  latestArticles: NewsFeedArticle[];
  locale: AppLocale;
  relatedArticles: NewsFeedArticle[];
};

const CLIENT_AREA_NEWS_BASE_PATH = "/client-area/news";

export function ClientAreaRegulerNewsDetailPanel({
  article,
  latestArticles,
  locale,
  relatedArticles,
}: ClientAreaRegulerNewsDetailPanelProps) {
  const messages = getMessages(locale);
  const labels = messages.newsDetailPage;

  return (
    <div className="space-y-8 py-5">
      <ClientAreaRegulerNewsDetailHeader
        categoryLabel={article.displayCategory}
        locale={locale}
        publishedAt={article.publishedAt}
        sharePathBase={CLIENT_AREA_NEWS_BASE_PATH}
        slug={article.slug}
        title={article.title}
      />

      <div className="relative aspect-[21/9] overflow-hidden rounded-3xl border border-yellow-500/20 bg-zinc-950/40">
        <Image
          src={article.imageSrc}
          alt={article.title}
          fill
          unoptimized
          sizes="1080"
          decoding="async"
          className="object-cover"
        />
      </div>

      <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_300px]">
        <ClientAreaRegulerNewsDetailArticleBody bodyHtml={article.bodyHtml} />

        <ClientAreaRegulerNewsDetailSidebar
          hrefBasePath={CLIENT_AREA_NEWS_BASE_PATH}
          relatedArticles={relatedArticles}
          locale={locale}
          labels={labels}
        />
      </div>

      {latestArticles.length ? (
        <section className="border-t border-white/10 pt-8">
          {/* <h2 className="text-2xl font-bold text-white sm:text-3xl">
            {labels.latestNews}
          </h2> */}

          <ClientAreaRegulerSectionHeader title={labels.latestNews} titleClassname="text-2xl sm:text-3xl" />

          <div className="mt-6 grid grid-cols-1 gap-4 sm:auto-rows-fr sm:grid-cols-2">
            {latestArticles.map((latestArticle, index) => (
              <ClientAreaRegulerNewsFeedArticleCard
                key={latestArticle.slug}
                article={latestArticle}
                hrefBasePath={CLIENT_AREA_NEWS_BASE_PATH}
                locale={locale}
                readMoreLabel={messages.newsBrowser.readArticle}
                prioritizeImage={index < 2}
              />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
