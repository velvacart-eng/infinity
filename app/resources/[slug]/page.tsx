import Link from "next/link";
import Image from "next/image";
import { Fragment } from "react";
import { notFound } from "next/navigation";
import { ArrowRight, Clock, Calendar } from "lucide-react";
import { articles } from "@/lib/articles-data";
import { createMetadata } from "@/lib/seo";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { FAQ } from "@/components/faq";
import { CTAButton } from "@/components/cta-button";
import { businessInfo } from "@/lib/config";

function renderInline(text: string) {
  return text.split(/(\[[^\]]+\]\([^)]+\))/g).map((part, index) => {
    const match = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (!match) return <Fragment key={index}>{part}</Fragment>;
    return (
      <Link
        key={index}
        href={match[2]}
        className="font-medium text-primary underline underline-offset-4 hover:text-brand-violet"
      >
        {match[1]}
      </Link>
    );
  });
}

export function generateStaticParams() {
  return articles.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = articles.find((a) => a.slug === slug);
  if (!article) return {};
  return createMetadata({
    title: article.title,
    description: article.description,
    path: `/resources/${article.slug}`,
    keywords: article.keywords,
    image: article.image,
  });
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = articles.find((a) => a.slug === slug);
  if (!article) notFound();

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.description,
    datePublished: article.date,
    dateModified: article.date,
    author: {
      "@type": "Organization",
      name: businessInfo.brandName,
      url: businessInfo.siteUrl,
    },
    publisher: {
      "@type": "Organization",
      name: businessInfo.brandName,
      url: businessInfo.siteUrl,
    },
    mainEntityOfPage: `${businessInfo.siteUrl}/resources/${article.slug}`,
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: article.faq.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };

  const related = articles
    .filter((a) => a.slug !== article.slug)
    .sort((a, b) => {
      const aScore = a.category === article.category ? 1 : 0;
      const bScore = b.category === article.category ? 1 : 0;
      return bScore - aScore || b.date.localeCompare(a.date);
    })
    .slice(0, 4);

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-8 sm:px-6 lg:px-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />

      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Resources", href: "/resources" },
          { label: article.title },
        ]}
      />

      <div className="mt-8 grid gap-12 lg:grid-cols-3">
      <article className="lg:col-span-2">
      <header>
        <p className="text-sm font-medium uppercase tracking-wide text-primary">{article.category}</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">{article.title}</h1>
        <p className="mt-4 text-lg text-muted-foreground">{article.excerpt}</p>
        <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-4 w-4" />
            {new Date(article.date + "T00:00:00").toLocaleDateString("en-US", {
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-4 w-4" />
            {article.readTime}
          </span>
        </div>
      </header>

      {article.image && (
        <div className="relative mt-8 aspect-[16/9] overflow-hidden rounded-2xl border border-border/60 bg-muted">
          <Image
            src={article.image}
            alt={article.title}
            fill
            priority
            sizes="(min-width: 768px) 768px, 100vw"
            className="object-cover"
          />
        </div>
      )}

      <div className="mt-10 space-y-10">
        {article.sections.map((section) => (
          <section key={section.heading}>
            <h2 className="text-2xl font-semibold tracking-tight">{section.heading}</h2>
            <div className="mt-4 space-y-4">
              {section.paragraphs.map((p, i) => (
                <p key={i} className="leading-relaxed text-foreground/90">
                  {renderInline(p)}
                </p>
              ))}
            </div>
            {section.bullets && (
              <ul className="mt-4 list-disc space-y-2 pl-6 text-foreground/90">
                {section.bullets.map((b, i) => (
                  <li key={i} className="leading-relaxed">
                    {renderInline(b)}
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>

      <div className="mt-12 rounded-xl border bg-muted/40 p-6 sm:p-8">
        <h2 className="text-xl font-semibold">The bottom line</h2>
        <p className="mt-3 leading-relaxed text-foreground/90">{article.bottomLine}</p>
      </div>

      <div className="mt-12">
        <h2 className="text-2xl font-semibold tracking-tight">Frequently asked questions</h2>
        <div className="mt-4">
          <FAQ items={article.faq} />
        </div>
      </div>

      <div className="mt-12 rounded-xl border border-primary/30 bg-primary/5 p-6 sm:p-8">
        <h2 className="text-xl font-semibold">Need this handled for your business?</h2>
        <p className="mt-3 leading-relaxed text-foreground/90">
          Infinity Techiez handles setup, migration, and ongoing management — so your team focuses on the business,
          not the infrastructure.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <CTAButton href={article.relatedService.href}>{article.relatedService.label}</CTAButton>
          <Link
            href="/contact"
            className="inline-flex items-center gap-1.5 rounded-md px-4 py-2 text-sm font-medium text-primary hover:underline"
          >
            Ask a question first <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
      </article>

      <aside className="lg:col-span-1">
        <div className="sticky top-24 space-y-8">
          <div className="rounded-xl border border-primary/30 bg-primary/5 p-6">
            <h2 className="text-lg font-semibold">Talk to an IT specialist</h2>
            <p className="mt-2 text-sm leading-relaxed text-foreground/90">
              Questions about your setup? A real person answers — no ticket queue, no jargon.
            </p>
            <a
              href={`tel:${businessInfo.phone.replace(/[^+\d]/g, "")}`}
              className="mt-4 block rounded-lg bg-primary px-4 py-3 text-center text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Call {businessInfo.phone}
            </a>
            <Link
              href="/contact"
              className="mt-3 block rounded-lg border border-primary/40 px-4 py-3 text-center text-sm font-semibold text-primary transition-colors hover:bg-primary/10"
            >
              Get a free consultation
            </Link>
            <p className="mt-3 text-center text-xs text-muted-foreground">
              or email {businessInfo.email}
            </p>
          </div>

          <div className="rounded-xl border bg-muted/40 p-6">
            <h2 className="text-lg font-semibold">{article.relatedService.label}</h2>
            <p className="mt-2 text-sm leading-relaxed text-foreground/90">
              See how we handle this for small businesses — setup, migration, and ongoing management included.
            </p>
            <Link
              href={article.relatedService.href}
              className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
            >
              Explore the service <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div>
            <h2 className="text-lg font-semibold">Keep reading</h2>
            <ul className="mt-4 space-y-4">
              {related.map((r) => (
                <li key={r.slug}>
                  <Link href={`/resources/${r.slug}`} className="group block">
                    <p className="text-xs font-medium uppercase tracking-wide text-primary">{r.category}</p>
                    <p className="mt-1 font-medium leading-snug text-foreground transition-colors group-hover:text-primary">
                      {r.title}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">{r.readTime}</p>
                  </Link>
                </li>
              ))}
            </ul>
            <Link
              href="/resources"
              className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
            >
              All resources <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </aside>
      </div>
    </div>
  );
}
