import { destinationGuides as localGuides } from '@/data/guidesData';
import {
  DESTINATIONS_CATALOG,
  REGION_OPTIONS,
  TAG_OPTIONS,
  VISIBLE_DESTINATION_IDS,
} from '@/data/destinationsCatalog';
import { BADGE_BY_ID } from '@/lib/guiasDestinations';
import { coreGet } from '@/lib/coreBlog';
import { MapPin, Star } from 'lucide-react';

function enrich(entry, guidesBySlug) {
  const guide = entry.slug ? guidesBySlug[entry.slug] : null;
  const published = entry.status === 'published' && Boolean(guide);
  return {
    ...entry,
    guide,
    published,
    url: published ? `/guias/${entry.slug}` : null,
    badge: BADGE_BY_ID[entry.id] || (published
      ? { label: 'Guia completo', tone: 'amber', icon: Star }
      : { label: 'Em breve', tone: 'slate', icon: MapPin }),
  };
}

function asGuide(guide) {
  if (!guide) return null;
  return {
    ...guide,
    attractions: Array.isArray(guide.attractions) ? guide.attractions : [],
    neighborhoods: Array.isArray(guide.neighborhoods) ? guide.neighborhoods : [],
    suggestedItinerary: Array.isArray(guide.suggestedItinerary) ? guide.suggestedItinerary : [],
    gastronomy: Array.isArray(guide.gastronomy) ? guide.gastronomy : [],
    shopping: Array.isArray(guide.shopping) ? guide.shopping : [],
    nightlife: Array.isArray(guide.nightlife) ? guide.nightlife : [],
    faqs: Array.isArray(guide.faqs) ? guide.faqs : [],
    images: Array.isArray(guide.images) ? guide.images : [],
    dayTrips: Array.isArray(guide.dayTrips) ? guide.dayTrips : [],
    commonMistakes: Array.isArray(guide.commonMistakes) ? guide.commonMistakes : [],
    importantTips: Array.isArray(guide.importantTips) ? guide.importantTips : [],
  };
}

export async function loadGuidesMap() {
  const remote = await coreGet('/blog/guides');
  if (Array.isArray(remote) && remote.length) {
    return Object.fromEntries(
      remote.filter((guide) => guide?.slug).map((guide) => [guide.slug, asGuide(guide)])
    );
  }
  return localGuides;
}

export async function loadCatalogSnapshot() {
  const remote = await coreGet('/blog/destinations');
  if (remote && Array.isArray(remote.destinations) && remote.destinations.length) {
    return {
      visibleDestinationIds: remote.visibleDestinationIds || [],
      regionOptions: remote.regionOptions || REGION_OPTIONS,
      tagOptions: remote.tagOptions || TAG_OPTIONS,
      destinations: remote.destinations,
    };
  }
  return {
    visibleDestinationIds: VISIBLE_DESTINATION_IDS,
    regionOptions: REGION_OPTIONS,
    tagOptions: TAG_OPTIONS,
    destinations: DESTINATIONS_CATALOG,
  };
}

function isCatalogVisible(entry, catalog) {
  if (typeof entry.visible === 'boolean') return entry.visible;
  return catalog.visibleDestinationIds.includes(entry.id);
}

function visibleCatalogEntries(catalog) {
  const byId = new Map(catalog.destinations.map((entry) => [entry.id, entry]));
  const ordered = catalog.visibleDestinationIds
    .map((id) => byId.get(id))
    .filter((entry) => entry && isCatalogVisible(entry, catalog));
  const extras = catalog.destinations.filter(
    (entry) => isCatalogVisible(entry, catalog) && !catalog.visibleDestinationIds.includes(entry.id)
  );
  return [...ordered, ...extras];
}

export async function loadPublicGuides() {
  const [guides, catalog] = await Promise.all([loadGuidesMap(), loadCatalogSnapshot()]);
  const destinations = visibleCatalogEntries(catalog).map((entry) => enrich({ ...entry, visible: true }, guides));
  return {
    guides,
    catalog,
    destinations,
    featured: destinations.filter((entry) => entry.published),
    publicSlugs: destinations.map((entry) => entry.slug).filter(Boolean),
  };
}

export async function loadGuideBySlug(slug) {
  const remote = await coreGet(`/blog/guides/${encodeURIComponent(slug)}`);
  if (remote && remote.slug) return asGuide(remote);
  const guides = await loadGuidesMap();
  return asGuide(guides[slug] || null);
}

export async function isPublicGuideSlug(slug) {
  const catalog = await loadCatalogSnapshot();
  return catalog.destinations.some((entry) => isCatalogVisible(entry, catalog) && entry.slug === slug);
}
