import { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { getAllBlogPosts } from "@/lib/blog";

export const metadata: Metadata = {
  title: "Blogs | WaziRent — Insights, Guides, and Market Updates",
  description:
    "Read the latest real estate insights, neighborhood guides, and market trends from WaziRent.",
};

export default function BlogPage() {
  const posts = getAllBlogPosts();

  return (
    <div className="wr-bg min-h-screen bg-paper px-4 py-24 text-ink sm:px-6">
      <div className="mx-auto max-w-6xl">
        <div className="mb-16 max-w-3xl">
          <span className="mb-4 inline-flex items-center gap-3 font-sans text-[11px] font-semibold uppercase tracking-[0.28em] text-gold-ink">
            <span className="h-px w-8 bg-gold" />
            WaziRent Journal
          </span>
          <h1 className="mb-6 font-serif text-4xl font-light tracking-tight text-ink sm:text-5xl md:text-6xl">
            Real estate stories that help you buy, invest and live smarter.
          </h1>
          <p className="font-sans text-base leading-relaxed text-ink-muted sm:text-lg">
            Browse our hand-picked collection of market insights, legal guidance,
            design ideas, and investment strategies for East Africa&apos;s
            leading property destinations.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-2">
          {posts.map((post) => (
            <article
              key={post.slug}
              className="group overflow-hidden rounded-3xl border border-line bg-surface shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:border-gold hover:shadow-lift"
            >
              <Link href={`/blog/${post.slug}`} className="block">
                <div className="relative h-64 overflow-hidden bg-sunken">
                  <Image
                    src={post.image}
                    alt={post.title}
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/55 via-transparent to-transparent" />
                  <span className="absolute left-4 top-4 rounded-full border border-gold-line/60 bg-ink/80 px-3 py-1 font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-gold-light backdrop-blur-sm">
                    {post.category}
                  </span>
                </div>
              </Link>

              <div className="p-8">
                <div className="mb-4 flex flex-wrap items-center gap-2 font-sans text-xs uppercase tracking-[0.2em] text-ink-muted">
                  <span>{post.date}</span>
                  <span aria-hidden="true">·</span>
                  <span>{post.author}</span>
                  <span aria-hidden="true">·</span>
                  <span>{post.readingTime}</span>
                </div>

                <h2 className="mb-4 font-serif text-2xl font-medium leading-tight text-ink transition-colors group-hover:text-gold-ink">
                  <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                </h2>
                <p className="mb-6 font-sans text-sm leading-relaxed text-ink-soft">
                  {post.excerpt}
                </p>
                <Link
                  href={`/blog/${post.slug}`}
                  className="inline-flex items-center gap-2 font-sans text-xs font-bold uppercase tracking-[0.25em] text-brand-ink transition-colors hover:text-brand"
                >
                  Continue reading
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}



