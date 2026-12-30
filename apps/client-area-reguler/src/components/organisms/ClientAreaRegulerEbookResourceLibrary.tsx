"use client";

import { useState } from "react";

import { ClientAreaRegulerEbookDetailModal } from "@/components/molecules/ClientAreaRegulerEbookDetailModal";
import { ClientAreaRegulerEbookResourceCard } from "@/components/molecules/ClientAreaRegulerEbookResourceCard";
import type { EbookResource } from "@/lib/ebook.shared";
import { ClientAreaRegulerScrollReveal } from "../molecules/ClientAreaRegulerScrollReveal";

type ClientAreaRegulerEbookResourceLibraryProps = {
  closeLabel: string;
  downloadCtaLabel: string;
  items: EbookResource[];
  previewCtaLabel: string;
};

export function ClientAreaRegulerEbookResourceLibrary({
  closeLabel,
  downloadCtaLabel,
  items,
  previewCtaLabel,
}: ClientAreaRegulerEbookResourceLibraryProps) {
  const [activeItem, setActiveItem] = useState<EbookResource | null>(null);

  return (
    <>
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {items.map((item, index) => (
          <ClientAreaRegulerScrollReveal key={item.slug} delay={index * 200} >
            <ClientAreaRegulerEbookResourceCard
              categoryLabel={item.categoryName}
              ctaLabel={downloadCtaLabel}
              description={item.excerpt || item.description || item.title}
              fileUrl={item.fileUrl}
              imageSrc={item.imageSrc}
              onPreviewClick={() => setActiveItem(item)}
              previewLabel={previewCtaLabel}
              title={item.title}
            />
          </ClientAreaRegulerScrollReveal>
        ))}
      </div>

      <ClientAreaRegulerEbookDetailModal
        closeLabel={closeLabel}
        ctaLabel={downloadCtaLabel}
        isOpen={Boolean(activeItem)}
        item={activeItem}
        onClose={() => setActiveItem(null)}
      />
    </>
  );
}
