import { getDestinations, getItineraries, getBlogPosts } from '@/lib/cms';
import { loadPublicGuides } from '@/lib/siteContent';
import { buildSitemapEntries } from '@/lib/sitemapEntries';
import { SITE_URL } from '@/lib/site';
import nextConfig from '../../next.config.mjs';

export default async function sitemap() {
  const [destinations, itineraries, blogPosts, publicGuides] = await Promise.all([
    getDestinations(),
    getItineraries(),
    getBlogPosts(),
    loadPublicGuides()
  ]);

  const redirectSources = (await nextConfig.redirects()).map((redirect) => redirect.source);

  return buildSitemapEntries({
    baseUrl: SITE_URL,
    destinations,
    itineraries,
    blogPosts,
    guideSlugs: publicGuides.publicSlugs,
    redirectSources
  });
}
