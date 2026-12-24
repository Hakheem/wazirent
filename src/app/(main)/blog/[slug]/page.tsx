import { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getBlogPostBySlug } from "@/lib/blog";

export async function generateStaticParams() {
  return [
    { slug: "kilimani-investment-2026" },
    { slug: "land-title-checklist-kenya" },
    { slug: "interior-trends-2026" },
    { slug: "westlands-short-let-rise" },
  ];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) {
    return { title: "Article Not Found | WaziRent" };
  }
  return {
    title: `${post.title} | WaziRent Journal`,
    description: post.excerpt,
  };
}

export default async function BlogSlugPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);

  if (!post) notFound();

  return (
    <div className="wr-bg min-h-screen bg-paper px-4 text-ink sm:px-6">
      <div className="mx-auto max-w-5xl space-y-14 py-24">
        <header className="space-y-6">
        
          <div className="space-y-3">
            <p className="font-sans text-xs font-semibold uppercase tracking-[0.25em] text-ink-muted">
              {post.category}
            </p>
            <h1 className="font-serif text-4xl font-light leading-tight text-ink sm:text-5xl md:text-6xl">
              {post.title}
            </h1>
            <div className="flex flex-wrap gap-4 font-sans text-sm text-ink-muted">
              <span>{post.date}</span>
              <span>·</span>
              <span>{post.author}</span>
              <span>·</span>
              <span>{post.readingTime}</span>
            </div>
          </div>
        </header>

        <div className="relative overflow-hidden rounded-3xl border border-line bg-surface shadow-card">
          <div className="relative aspect-[16/8]">
            <Image
              src={post.image}
              alt={post.title}
              fill
              sizes="(max-width: 1024px) 100vw, 1024px"
              className="object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/20 via-transparent to-transparent" />
          </div>
        </div>

        <article className="space-y-8 font-sans text-base leading-relaxed text-ink-soft sm:text-lg">
          {post.content.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}

          <div className="rounded-3xl border border-gold-line bg-gold-soft/50 p-8 shadow-card">
            <h2 className="mb-4 font-serif text-2xl font-medium text-ink">
              Key takeaways
            </h2>
            <ul className="list-inside list-disc space-y-3 text-ink-soft">
              {post.tags.map((tag) => (
                <li key={tag}>{tag}</li>
              ))}
            </ul>
          </div>
        </article>
      </div>
    </div>
  );
}


