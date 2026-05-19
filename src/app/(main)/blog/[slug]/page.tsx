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

// Make the component async and await params
export default async function BlogSlugPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;  // <-- Await the params Promise
  const post = getBlogPostBySlug(slug);
  
  if (!post) notFound();

  return (
    <div className="wr-bg min-h-screen text-[#F0EDE6]">
      <div className="padded mx-auto max-w-5xl py-24 space-y-14">
        <header className="space-y-6">
          <Link href="/blog" className="text-sm uppercase tracking-[0.3em] text-[#C9A84C] hover:text-white transition">
            ← Back to all articles
          </Link>
          <div className="space-y-3">
            <p className="text-sm uppercase tracking-[0.3em] text-[#8A8680]">{post.category}</p>
            <h1 className="font-serif text-5xl md:text-6xl font-light leading-tight">{post.title}</h1>
            <div className="flex flex-wrap gap-4 text-sm text-[#8A8680]">
              <span>{post.date}</span>
              <span>{post.author}</span>
              <span>{post.readingTime}</span>
            </div>
          </div>
        </header>

        <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/5 shadow-xl">
          <div className="relative aspect-[16/8]">
            <Image
              src={post.image}
              alt={post.title}
              fill
              className="object-cover"
            />
            <div className="absolute inset-0 bg-black/25" />
          </div>
        </div>

        <article className="space-y-8 text-[#B1ADA0] leading-relaxed">
          {post.content.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}

          <div className="rounded-3xl border border-white/10 bg-[#0B0B0B] p-8">
            <h2 className="text-2xl text-white font-semibold mb-4">Key takeaways</h2>
            <ul className="list-disc list-inside space-y-3">
              {post.tags.map((tag) => (
                <li key={tag} className="text-[#B1ADA0]">{tag}</li>
              ))}
            </ul>
          </div>
        </article>
      </div>
    </div>
  );
}

