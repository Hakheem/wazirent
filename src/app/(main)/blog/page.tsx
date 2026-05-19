import { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { getAllBlogPosts } from "@/lib/blog";

export const metadata: Metadata = {
    title: "Blogs | WaziRent — Insights, Guides, and Market Updates",
    description: "Read the latest real estate insights, neighborhood guides, and market trends from WaziRent.",
};

export default function BlogPage() {
    const posts = getAllBlogPosts();

    return (
        <div className="py-24 wr-bg min-h-screen text-[#F0EDE6]">
            <div className="padded mx-auto max-w-6xl">
                <div className="max-w-3xl mb-16">
                    <span className="font-sans text-[11px] tracking-[0.3em] uppercase text-[#C9A84C] mb-4 block">
                        WaziRent Journal
                    </span>
                    <h1 className="font-serif text-5xl md:text-6xl font-light tracking-tight mb-6">
                        Real estate stories that help you buy, invest and live smarter.
                    </h1>
                    <p className="text-lg text-[#8A8680] leading-relaxed">
                        Browse our hand-picked collection of market insights, legal guidance, design ideas, and investment strategies for East Africa&apos;s leading property destinations.
                    </p>
                </div>

                <div className="grid gap-8 lg:grid-cols-2">
                    {posts.map((post) => (
                        <article key={post.slug} className="group overflow-hidden rounded-3xl border border-white/10 bg-white/5 shadow-xl transition-shadow hover:border-[#C9A84C]/30">
                            <Link href={`/blog/${post.slug}`} className="block">
                                <div className="relative h-64 overflow-hidden">
                                    <Image
                                        src={post.image}
                                        alt={post.title}
                                        fill
                                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                                    <span className="absolute left-4 top-4 rounded-full bg-black/70 px-3 py-1 text-[11px] uppercase tracking-[0.3em] text-[#C9A84C]">
                                        {post.category}
                                    </span>
                                </div>
                            </Link>

                            <div className="p-8">
                                <div className="flex flex-wrap items-center gap-3 text-xs uppercase tracking-[0.3em] text-[#8A8680] mb-4">
                                    <span>{post.date}</span>
                                    <span className="before:content-['·'] before:mx-2">{post.author}</span>
                                    <span className="before:content-['·'] before:mx-2">{post.readingTime}</span>
                                </div>

                                <h2 className="text-2xl font-serif font-semibold text-white leading-tight mb-4">
                                    <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                                </h2>
                                <p className="text-sm leading-relaxed text-[#B1ADA0] mb-6">{post.excerpt}</p>
                                <Link
                                    href={`/blog/${post.slug}`}
                                    className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-[0.3em] text-[#C9A84C] hover:text-[#F0EDE6]"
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

