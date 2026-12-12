import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { getBlogPostBySlug, getPublishedBlogPosts } from "@/features/blog/blog-post.service";
import type { BlogPostImage } from "@/features/blog/blog-post.type";
import { ImageCarousel } from "@/components/ui/ImageCarousel";
import { getPageViewCount } from "@/features/analytics/analytics.service";

type BlogPostDetailPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export async function generateMetadata({
  params,
}: BlogPostDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getBlogPostBySlug(slug);

  if (!post) {
    return { title: "Artículo no encontrado" };
  }

  const canonical = `/blog/${post.slug}`;
  const ogImage =
    post.coverImageUrl ?? post.images?.[0]?.url ?? undefined;
  const ogImageAlt = post.coverImageAlt ?? post.title;

  return {
    title: post.title,
    description: post.excerpt,
    keywords: post.tags,
    alternates: { canonical },
    openGraph: {
      title: post.title,
      description: post.excerpt,
      url: canonical,
      locale: "es_ES",
      type: "article",
      publishedTime: post.publishedAt ?? undefined,
      tags: post.tags,
      images: ogImage ? [{ url: ogImage, alt: ogImageAlt }] : undefined,
    },
    twitter: {
      card: ogImage ? "summary_large_image" : "summary",
      title: post.title,
      description: post.excerpt,
      images: ogImage ? [ogImage] : undefined,
    },
  };
}

// Helper to get all images for display (cover + additional images)
function getDisplayImages(post: { coverImageUrl?: string | null; coverImageAlt?: string | null; images?: BlogPostImage[] }): BlogPostImage[] {
  const images = post.images ?? [];
  if (images.length > 0) {
    return images;
  }
  // Backward compatibility: if no images array but coverImageUrl exists
  if (post.coverImageUrl) {
    return [{ url: post.coverImageUrl, alt: post.coverImageAlt ?? "", order: 0 }];
  }
  return [];
}

export default async function BlogPostDetailPage({
  params,
}: BlogPostDetailPageProps) {
  const { slug } = await params;
  const post = await getBlogPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const displayImages = getDisplayImages(post);
  const hasImages = displayImages.length > 0;

  const [allPosts, viewCount] = await Promise.all([
    getPublishedBlogPosts(),
    getPageViewCount(`/blog/${post.slug}`),
  ]);
  const currentIndex = allPosts.findIndex((p) => p.slug === post.slug);
  const prevPost = currentIndex < allPosts.length - 1 ? allPosts[currentIndex + 1] : null;
  const nextPost = currentIndex > 0 ? allPosts[currentIndex - 1] : null;

  return (
    <main className="min-h-[calc(100vh-161px)] bg-neutral-50 py-20">
      <Container>
        <article className="mx-auto max-w-3xl">
          <Breadcrumbs
            items={[
              { label: "Blog", href: "/blog" },
              { label: post.title },
            ]}
          />

          <SectionLabel>Blog</SectionLabel>

          <h1 className="mt-6 text-5xl font-semibold tracking-[-0.05em] text-neutral-950">
            {post.title}
          </h1>

          <div className="mt-6 flex flex-wrap items-center gap-3 font-mono text-xs uppercase tracking-[0.2em] text-neutral-400">
            <span>{post.readingTime}</span>
            <span>/</span>
            <span>{post.publishedAt ? new Date(post.publishedAt).toLocaleDateString("es-ES") : "Sin fecha"}</span>
            {viewCount > 0 && (
              <>
                <span>/</span>
                <span>
                  {viewCount.toLocaleString("es-ES")} lectura
                  {viewCount === 1 ? "" : "s"}
                </span>
              </>
            )}
          </div>

          <p className="mt-10 text-xl leading-9 text-neutral-600">
            {post.excerpt}
          </p>

          <div className="mt-10 flex flex-wrap gap-2">
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="border border-neutral-200 bg-white px-3 py-1 font-mono text-xs uppercase tracking-[0.18em] text-neutral-500"
              >
                {tag}
              </span>
            ))}
          </div>

          {hasImages && (
            <div className="mt-12">
              <ImageCarousel images={displayImages} title={post.title} />
            </div>
          )}

          <div className="mt-16 border-t border-neutral-200 pt-8">
            <div className="prose prose-neutral prose-lg max-w-none text-neutral-800 [&_a]:text-red-600 [&_a]:underline [&_a]:hover:text-red-800 [&_strong]:text-neutral-900 [&_h2]:text-neutral-900 [&_h3]:text-neutral-900 [&_ul]:text-neutral-700 [&_ol]:text-neutral-700">
              {post.content ? (
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {post.content}
                </ReactMarkdown>
              ) : (
                <p className="leading-relaxed text-neutral-600">
                  Este artículo aún no tiene contenido. Próximamente se documentará el proceso, decisiones técnicas y aprendizajes.
                </p>
              )}
            </div>
          </div>

          {(prevPost || nextPost) && (
            <nav className="mt-16 border-t border-neutral-200 pt-8" aria-label="Navegación de artículos">
              <p className="font-mono text-xs uppercase tracking-[0.25em] text-neutral-400 mb-6">
                Más artículos
              </p>
              <div className="grid gap-4 md:grid-cols-2">
                {prevPost ? (
                  <Link
                    href={prevPost.href}
                    className="group flex flex-col border border-neutral-200 bg-white p-6 transition hover:border-neutral-950 hover:bg-neutral-950"
                  >
                    <span className="flex items-center gap-1 font-mono text-xs uppercase tracking-[0.2em] text-neutral-400 transition group-hover:text-neutral-500">
                      <ChevronLeft className="h-3 w-3" />
                      Anterior
                    </span>
                    <span className="mt-3 text-lg font-semibold tracking-[-0.03em] text-neutral-950 transition group-hover:text-white">
                      {prevPost.title}
                    </span>
                  </Link>
                ) : (
                  <div />
                )}
                {nextPost ? (
                  <Link
                    href={nextPost.href}
                    className="group flex flex-col items-end border border-neutral-200 bg-white p-6 text-right transition hover:border-neutral-950 hover:bg-neutral-950"
                  >
                    <span className="flex items-center gap-1 font-mono text-xs uppercase tracking-[0.2em] text-neutral-400 transition group-hover:text-neutral-500">
                      Siguiente
                      <ChevronRight className="h-3 w-3" />
                    </span>
                    <span className="mt-3 text-lg font-semibold tracking-[-0.03em] text-neutral-950 transition group-hover:text-white">
                      {nextPost.title}
                    </span>
                  </Link>
                ) : (
                  <div />
                )}
              </div>
            </nav>
          )}
        </article>
      </Container>
    </main>
  );
}