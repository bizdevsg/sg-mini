import Image from "next/image";
import Link from "next/link";

import type { ArticleItem } from "@/components/organisms/client-area.types";

type ClientAreaRegulerArticleCardProps = {
  article: ArticleItem;
  href?: string;
};

export function ClientAreaRegulerArticleCard({
  article,
  href,
}: ClientAreaRegulerArticleCardProps) {
  const imageUrl = article.imageUrl ?? "/assets/img-card.webp";
  const imageAlt = article.title;

  const content = (
    <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/50 backdrop-blur-sm transition-colors duration-300 group-hover:border-yellow-500/40 group-hover:bg-zinc-900">
      <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-stretch sm:p-5">
        <div className="relative aspect-[16/9] w-full shrink-0 overflow-hidden rounded-xl bg-zinc-950 sm:aspect-3/4 sm:min-h-44 sm:w-44">
          <Image
            src={imageUrl}
            alt={imageAlt}
            fill
            unoptimized
            sizes="300"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </div>

        <div className="flex min-w-0 flex-1 flex-col justify-between">
          <div className="space-y-2">
            <div className="mb-4 w-fit rounded-full bg-yellow-500/10 px-3 py-1 text-xs font-bold text-yellow-500">
              {article.category}
            </div>
            <h3 className="line-clamp-2 text-sm font-bold text-zinc-200 group-hover:text-yellow-400 sm:text-base">
              {article.title}
            </h3>
            <p className="line-clamp-3 text-xs leading-5 text-zinc-400 sm:text-sm sm:leading-6">
              {article.excerpt}
            </p>
          </div>
          <span className="mt-4 block text-xs text-zinc-500">{article.timeAgo}</span>
        </div>
      </div>
    </div>
  );

  if (!href) {
    return content;
  }

  return (
    <Link href={href} prefetch={false} className="group block">
      {content}
    </Link>
  );
}
