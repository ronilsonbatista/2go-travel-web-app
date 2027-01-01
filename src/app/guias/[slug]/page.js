import React from 'react';
import { notFound } from 'next/navigation';
import { getBlogPostBySlug, getBlogPosts } from '@/lib/cms';
import { isPublicGuideSlug, loadGuideBySlug, loadPublicGuides } from '@/lib/siteContent';
import BlogPostClient from '@/components/BlogPostClient';
import GuideArticleClient from '@/components/GuideArticleClient';
import { absoluteSiteUrl } from '@/lib/site';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const guide = await loadGuideBySlug(slug);

  if (guide) {
    if (!(await isPublicGuideSlug(slug))) {
      return {
        title: 'Guia Não Encontrado | 2GO Travel',
        description: 'O guia solicitado não foi encontrado.'
      };
    }
    return {
      title: guide.metaTitle || guide.title || `${guide.city}: Guia completo`,
      description: guide.metaDescription || guide.subtitle,
      alternates: {
        canonical: absoluteSiteUrl(`/guias/${slug}`)
      },
      openGraph: {
        title: guide.metaTitle || guide.title || `${guide.city}: Guia completo`,
        description: guide.metaDescription || guide.subtitle,
        type: 'article',
        images: [{ url: guide.heroImage, width: 1200, height: 630, alt: guide.title }]
      }
    };
  }

  const post = await getBlogPostBySlug(slug);
  if (!post) {
    return {
      title: 'Guia Não Encontrado | 2GO Travel',
      description: 'O guia solicitado não foi encontrado.'
    };
  }

  return {
    title: `${post.title} | 2GO Travel`,
    description: post.excerpt,
    openGraph: {
      title: `${post.title} | 2GO Travel`,
      description: post.excerpt,
      type: 'article',
      images: [{ url: post.image, width: 800, height: 600, alt: post.title }]
    }
  };
}

export async function generateStaticParams() {
  const posts = await getBlogPosts();
  const { publicSlugs } = await loadPublicGuides();
  const slugs = new Set([
    ...publicSlugs,
    ...posts.map(post => post.slug)
  ]);
  return [...slugs].map(slug => ({ slug }));
}

export default async function BlogPostPage({ params }) {
  const { slug } = await params;
  const guide = await loadGuideBySlug(slug);

  if (guide) {
    if (!(await isPublicGuideSlug(slug))) {
      notFound();
    }
    return <GuideArticleClient guide={guide} />;
  }

  const post = await getBlogPostBySlug(slug);
  if (!post) {
    notFound();
  }

  return <BlogPostClient post={post} />;
}
