import type { Metadata } from "next";
import AntiBanNarrative from "@/components/marketing/AntiBanNarrative";
import { fonts } from "@/lib/fonts";
import { Routes } from "@/lib/constants";
import { marketingMetadata, productLandingJsonLd } from "@/lib/seo/site";
import { JsonLd } from "@/components/seo/JsonLd";
import { getDictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/lib/i18n/config";

export function antiBanMetadata(locale: Locale): Metadata {
  const t = getDictionary(locale).antiban.meta;
  return marketingMetadata({
    locale,
    title: t.title,
    description: t.description,
    path: Routes.AntiBan,
    ogTitle: t.ogTitle,
    ogDescription: t.ogDescription,
  });
}

export function AntiBanView({ locale }: { locale: Locale }) {
  const t = getDictionary(locale).antiban.meta;
  return (
    <>
      <JsonLd
        data={productLandingJsonLd({
          locale,
          path: Routes.AntiBan,
          name: t.title,
          description: t.description,
        })}
      />
      <AntiBanNarrative
        locale={locale}
        fonts={fonts}
      />
    </>
  );
}
