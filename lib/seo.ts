import { Metadata } from "next";
import { siteConfig, businessInfo } from "@/lib/config";

export function createMetadata({
  title,
  description,
  path,
  noIndex = false,
  keywords,
  image,
}: {
  title: string;
  description: string;
  path?: string;
  noIndex?: boolean;
  keywords?: string[];
  image?: string;
}): Metadata {
  const url = path ? `${businessInfo.siteUrl}${path}` : businessInfo.siteUrl;
  const imageUrl = image ? new URL(image, businessInfo.siteUrl).toString() : undefined;

  return {
    // Brand suffix is applied by the title template in app/layout.tsx ("%s | Infinity Techiez")
    title,
    description,
    keywords: [...siteConfig.keywords, ...(keywords ?? [])],
    metadataBase: new URL(businessInfo.siteUrl),
    alternates: {
      canonical: url,
    },
    openGraph: {
      title,
      description,
      url,
      siteName: siteConfig.name,
      locale: "en_US",
      type: "website",
      images: imageUrl ? [{ url: imageUrl, alt: title }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: imageUrl ? [imageUrl] : undefined,
    },
    robots: noIndex
      ? {
          index: false,
          follow: false,
        }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
          },
        },
  };
}
