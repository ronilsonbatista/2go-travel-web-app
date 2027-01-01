"use client";

import { guideImage } from '@/lib/curatedGuideImages';
import React, { useState, useEffect, useMemo, useRef } from 'react';
import Link from 'next/link';
import { CalendarDays, Clock3, Compass, MapPinned, Navigation, Sliders, ArrowRight } from 'lucide-react';

import Header from '@/components/Header';
import Footer from '@/components/Footer';
import AppDownloadModal from '@/components/AppDownloadModal';
import NewsletterBox from '@/components/NewsletterBox';
import { PhoneFrame, PhoneScreenImage } from '@/components/AppPhoneMockup';
import ScrollReveal from '@/components/ScrollReveal';

import { getDestinations, listDestinations } from '@/lib/cms';
import { destinationGuides } from '@/data/guidesData';
import {
  VISIBLE_DESTINATION_IDS,
  publicGuideSlugs,
  visibleDestinations
} from '@/data/destinationsCatalog';
import { loadPublicGuides } from '@/lib/siteContent';

function sameCity(left, right) {
  const normalize = (value) => value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  return normalize(left) === normalize(right);
}

const publicSlugSet = new Set(publicGuideSlugs());
const visibleCityKeys = new Set(
  visibleDestinations().map((entry) =>
    entry.city.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  )
);
const featuredOrder = new Map(VISIBLE_DESTINATION_IDS.map((id, index) => [id, index]));

const destinations = listDestinations().filter((destination) =>
  visibleCityKeys.has(destination.name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''))
);
const guides = Object.values(destinationGuides).filter((guide) => publicSlugSet.has(guide.slug));

function guideForDestination(destination) {
  return guides.find((guide) => sameCity(guide.city, destination.name)) || null;
}

const guideOnlyCities = guides.filter((guide) => !destinations.some((destination) => sameCity(destination.name, guide.city)));

function featuredSortKey(item) {
  const entry = visibleDestinations().find((destination) => sameCity(destination.city, item.name));
  return featuredOrder.get(entry?.id) ?? 999;
}

const CONTINENT_BY_COUNTRY = {
  'França': 'Europa',
  'Itália': 'Europa',
  'Portugal': 'Europa',
  'Reino Unido': 'Europa',
  'Grécia': 'Europa',
  'Noruega': 'Europa',
  'Países Baixos': 'Europa',
  'Espanha': 'Europa',
  'Alemanha': 'Europa',
  'Hungria': 'Europa',
  'Bélgica': 'Europa',
  'Dinamarca': 'Europa',
  'Polônia': 'Europa',
  'Suécia': 'Europa',
  'Islândia': 'Europa',
  'Malta': 'Europa',
  'Mônaco': 'Europa',
  'Croácia': 'Europa',
  'Montenegro': 'Europa',
  'Suíça': 'Europa',
  'Andorra': 'Europa',
  'Romênia': 'Europa',
  'Bulgária': 'Europa',
  'Rússia': 'Europa',
  'Turquia': 'Oriente Médio',
  'Europa': 'Europa',
  'Japão': 'Ásia',
  'Ásia': 'Ásia',
  'China': 'Ásia',
  'Tailândia': 'Ásia',
  'Singapura': 'Ásia',
  'Malásia': 'Ásia',
  'Coreia do Sul': 'Ásia',
  'Emirados Árabes Unidos': 'Oriente Médio',
  'Arábia Saudita': 'Oriente Médio',
  'Israel': 'Oriente Médio',
  'Brasil': 'América do Sul',
  'Argentina': 'América do Sul',
  'Chile': 'América do Sul',
  'Colômbia': 'América do Sul',
  'Peru': 'América do Sul',
  'Uruguai': 'América do Sul',
  'Paraguai': 'América do Sul',
  'Equador': 'América do Sul',
  'Estados Unidos': 'América do Norte',
  'México': 'América do Norte',
  'Canadá': 'América do Norte',
  'Cuba': 'América do Norte',
  'República Dominicana': 'América do Norte',
  'Panamá': 'América do Norte',
  'Bahamas': 'América do Norte',
  'Egito': 'África',
  'África do Sul': 'África',
  'Marrocos': 'África',
  'Nigéria': 'África',
  'Austrália': 'Oceania',
  'Nova Zelândia': 'Oceania'
};

function continentOf(country) {
  return CONTINENT_BY_COUNTRY[country] || 'Outros';
}

function buildFeaturedGuides(cmsDestinations, guidesMap, visibleIds, visibleEntries) {
  const publicSlugSetLocal = new Set(visibleEntries.map((entry) => entry.slug).filter(Boolean));
  const visibleCityKeysLocal = new Set(
    visibleEntries.map((entry) =>
      entry.city.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    )
  );
  const featuredOrderLocal = new Map(visibleIds.map((id, index) => [id, index]));
  const visibleCms = cmsDestinations.filter((destination) =>
    visibleCityKeysLocal.has(destination.name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''))
  );
  const visibleGuides = Object.values(guidesMap).filter((guide) => publicSlugSetLocal.has(guide.slug));
  const findGuide = (destination) =>
    visibleGuides.find((guide) => sameCity(guide.city, destination.name)) || null;
  const onlyGuides = visibleGuides.filter((guide) => !visibleCms.some((destination) => sameCity(destination.name, guide.city)));
  const sortKey = (item) => {
    const entry = visibleEntries.find((destination) => sameCity(destination.city, item.name));
    return featuredOrderLocal.get(entry?.id) ?? 999;
  };

  return [
    ...visibleCms.map((destination) => {
      const guide = findGuide(destination);
      return {
        name: destination.name,
        country: destination.country,
        continent: continentOf(destination.country),
        img: guide ? guideImage(guide, 'home') : destination.image,
        phrase: guide?.subtitle || destination.description,
        link: guide ? `/guias/${guide.slug}` : '/guias',
        hasGuide: Boolean(guide)
      };
    }),
    ...onlyGuides.map((guide) => ({
      name: guide.city,
      country: guide.country,
      continent: continentOf(guide.country),
      img: guideImage(guide, 'home'),
      phrase: guide.subtitle,
      link: `/guias/${guide.slug}`,
      hasGuide: true
    }))
  ].sort((left, right) => sortKey(left) - sortKey(right));
}

const featuredGuides = buildFeaturedGuides(
  destinations,
  destinationGuides,
  VISIBLE_DESTINATION_IDS,
  visibleDestinations()
);

const CONTINENT_FILTER_OPTIONS = [
  { id: 'Todos', label: 'Todos' },
  { id: 'Europa', label: '🇪🇺 Europa' },
  { id: 'Ásia', label: '⛩️ Ásia' },
  { id: 'América do Sul', label: '🌴 América do Sul' },
  { id: 'América do Norte', label: '🏔️ América do Norte' },
  { id: 'África', label: '🦁 África' },
  { id: 'Oceania', label: '🌊 Oceania' }
];

const PREMIUM_SLIDE_CATALOG_ID = {
  paris: 'paris',
  ny: 'nova-york',
  tokyo: 'toquio',
  rio: 'rio-de-janeiro',
  roma: 'roma',
  londres: 'londres',
  istanbul: 'istambul',
  dubai: 'dubai',
  lisboa: 'lisboa',
  barcelona: 'barcelona',
  'abu-dhabi': 'abu-dhabi',
  amsterdam: 'amsterdam',
  andorra: 'andorra',
  antalya: 'antalya'
};

/** Curated home hero slides keyed by short slide id; membership follows VISIBLE_DESTINATION_IDS. */
const premiumSlidesAll = [
  {
    id: 'paris',
    name: 'Paris, França',
    country: 'França',
    emoji: '🇫🇷',
    phrase: 'Arte, gastronomia e o charme do Rio Sena.',
    desc: 'Torre Eiffel ao entardecer com o reflexo das luzes no Rio Sena e o charme eterno da capital francesa.',
    tags: ['Cultura', 'Romance'],
    img: '/images/destinations/paris/curated-home-slide.jpg',
    thumbImage: '/images/destinations/paris/curated-home-thumb.jpg',
    ctaLink: '/guias/como-planejar-viagem-paris'
  },
  {
    id: 'ny',
    name: 'Nova York, Estados Unidos',
    country: 'Estados Unidos',
    emoji: '🇺🇸',
    phrase: 'Energia, cultura e experiências em cada esquina.',
    desc: 'O Empire State Building e o skyline de Manhattan ao entardecer com luzes urbanas elegantes e atmosfera cinematográfica.',
    tags: ['Urbano', 'Cultura'],
    img: '/images/destinations/nova-york/curated-home-slide.jpg',
    thumbImage: '/images/destinations/nova-york/curated-home-thumb.jpg',
    ctaLink: '/guias/como-planejar-viagem-nova-york'
  },
  {
    id: 'londres',
    name: 'Londres, Reino Unido',
    country: 'Reino Unido',
    emoji: '🇬🇧',
    phrase: 'História, cultura e ícones reconhecidos no mundo inteiro.',
    desc: 'Big Ben e o Palácio de Westminster durante a blue hour com tons frios e refinados.',
    tags: ['Cultura', 'História'],
    img: '/images/destinations/londres/curated-home-slide.jpg',
    thumbImage: '/images/destinations/londres/curated-home-thumb.jpg',
    ctaLink: '/guias/como-planejar-viagem-londres'
  },
  {
    id: 'roma',
    name: 'Roma, Itália',
    country: 'Itália',
    emoji: '🇮🇹',
    phrase: 'História, arte e monumentos a céu aberto.',
    desc: 'O Coliseu ao entardecer em luz quente moderada e atmosfera histórica incomparável.',
    tags: ['História', 'Gastronomia'],
    img: '/images/destinations/roma/curated-home-slide.jpg',
    thumbImage: '/images/destinations/roma/curated-home-thumb.jpg',
    ctaLink: '/guias/como-planejar-viagem-roma'
  },
  {
    id: 'tokyo',
    name: 'Tóquio, Japão',
    country: 'Japão',
    emoji: '🇯🇵',
    phrase: 'Tradição, tecnologia e experiências únicas.',
    desc: 'A majestosa Tokyo Tower iluminada durante a blue hour em harmonia entre a tradição e a vanguarda tecnológica.',
    tags: ['Cultura', 'Tecnologia'],
    img: '/images/destinations/toquio/curated-home-slide.jpg',
    thumbImage: '/images/destinations/toquio/curated-home-thumb.jpg',
    ctaLink: '/guias/como-planejar-viagem-toquio'
  },
  {
    id: 'dubai',
    name: 'Dubai, Emirados Árabes Unidos',
    country: 'Emirados Árabes Unidos',
    emoji: '🇦🇪',
    phrase: 'Luxo, arranha-céus e o deserto ao lado.',
    desc: 'O skyline de Dubai e o Burj Khalifa sob a luz dourada do entardecer no Golfo.',
    tags: ['Luxo', 'Urbano'],
    img: '/images/destinations/dubai/curated-home.jpg',
    thumbImage: '/images/destinations/dubai/curated-home.jpg',
    ctaLink: '/guias/como-planejar-viagem-dubai'
  },
  {
    id: 'istanbul',
    name: 'Istambul, Turquia',
    country: 'Turquia',
    emoji: '🇹🇷',
    phrase: 'Onde Europa e Ásia se encontram.',
    desc: 'A vista do Bósforo e das mesquitas seculares ao pôr do sol em suaves tons terrosos.',
    tags: ['História', 'Cultura'],
    img: '/images/destinations/istambul/curated-home-slide.jpg',
    thumbImage: '/images/destinations/istambul/curated-home-thumb.jpg',
    ctaLink: '/guias/como-planejar-viagem-istambul'
  },
  {
    id: 'rio',
    name: 'Rio de Janeiro, Brasil',
    country: 'Brasil',
    emoji: '🇧🇷',
    phrase: 'Praias, montanhas e paisagens inesquecíveis.',
    desc: 'Pão de Açúcar ao pôr do sol em tons suaves de fim de tarde e natureza exuberante.',
    tags: ['Praias', 'Natureza'],
    img: 'https://images.unsplash.com/photo-1483729558449-99ef09a8c325?auto=format&fit=crop&w=1400&q=85',
    thumbImage: '/images/destinations/rio-de-janeiro/curated-home-thumb.jpg',
    ctaLink: '/guias/como-planejar-viagem-rio-de-janeiro'
  },
  {
    id: 'lisboa',
    name: 'Lisboa, Portugal',
    country: 'Portugal',
    emoji: '🇵🇹',
    phrase: 'Colinas, elétricos e o Tejo ao entardecer.',
    desc: 'Telhados de Lisboa e o rio Tejo sob a luz dourada típica da capital portuguesa.',
    tags: ['Cultura', 'Gastronomia'],
    img: '/images/destinations/lisboa/curated-home-slide.jpg',
    thumbImage: '/images/destinations/lisboa/curated-home-thumb.jpg',
    ctaLink: '/guias/como-planejar-viagem-lisboa'
  },
  {
    id: 'barcelona',
    name: 'Barcelona, Espanha',
    country: 'Espanha',
    emoji: '🇪🇸',
    phrase: 'Gaudí, praia urbana e o ritmo catalão.',
    desc: 'A Sagrada Família e o skyline de Barcelona sob a luz suave do Mediterrâneo.',
    tags: ['Cultura', 'Praias'],
    img: '/images/destinations/barcelona/curated-home-slide.jpg',
    thumbImage: '/images/destinations/barcelona/curated-home-thumb.jpg',
    ctaLink: '/guias/como-planejar-viagem-barcelona'
  },
  {
    id: 'abu-dhabi',
    name: 'Abu Dhabi, Emirados Árabes Unidos',
    country: 'Emirados Árabes Unidos',
    emoji: '🇦🇪',
    phrase: 'Mesquitas, museus e a capital dos EAU.',
    desc: 'A Sheikh Zayed Grand Mosque e o horizonte de Abu Dhabi sob o céu do Golfo.',
    tags: ['Cultura', 'Luxo'],
    img: '/images/destinations/abu-dhabi/curated-home-slide-v2.jpg',
    thumbImage: '/images/destinations/abu-dhabi/curated-home-thumb-v2.jpg',
    ctaLink: '/guias/como-planejar-viagem-abu-dhabi'
  },
  {
    id: 'amsterdam',
    name: 'Amsterdã, Países Baixos',
    country: 'Países Baixos',
    emoji: '🇳🇱',
    phrase: 'Canais, cultura e charme em cada rua.',
    desc: 'Os canais seculares ao anoitecer com luzes acolhedoras refletidas na água e arquitetura histórica.',
    tags: ['Cultura', 'Canais'],
    img: '/images/destinations/amsterdam/curated-home-slide.jpg',
    thumbImage: '/images/destinations/amsterdam/curated-home-thumb.jpg',
    ctaLink: '/guias/como-planejar-viagem-amsterdam'
  },
  {
    id: 'andorra',
    name: 'Andorra',
    country: 'Andorra',
    emoji: '🇦🇩',
    phrase: 'Esqui, compras e os Pirineus.',
    desc: 'Picos nevados e vilarejos dos Pirineus sob a luz clara do inverno andorrano.',
    tags: ['Montanha', 'Inverno'],
    img: '/images/destinations/andorra/curated-home-slide.jpg',
    thumbImage: '/images/destinations/andorra/curated-home-thumb.jpg',
    ctaLink: '/guias/como-planejar-viagem-andorra'
  },
  {
    id: 'antalya',
    name: 'Antalya, Turquia',
    country: 'Turquia',
    emoji: '🇹🇷',
    phrase: 'Costa turquesa, ruínas e resorts.',
    desc: 'A costa turquesa de Antalya com o Mediterrâneo e o casario histórico ao pôr do sol.',
    tags: ['Praias', 'História'],
    img: '/images/destinations/antalya/curated-home-slide.jpg',
    thumbImage: '/images/destinations/antalya/curated-home-thumb.jpg',
    ctaLink: '/guias/como-planejar-viagem-antalya'
  }
];

function buildPremiumSlides(visibleIds) {
  const order = new Map(visibleIds.map((id, index) => [id, index]));
  return premiumSlidesAll
    .filter((slide) => {
      const catalogId = PREMIUM_SLIDE_CATALOG_ID[slide.id];
      return catalogId && order.has(catalogId);
    })
    .sort(
      (a, b) =>
        order.get(PREMIUM_SLIDE_CATALOG_ID[a.id]) -
        order.get(PREMIUM_SLIDE_CATALOG_ID[b.id])
    );
}

const premiumSlides = buildPremiumSlides(VISIBLE_DESTINATION_IDS);

// Dynamic CSS filters per destination for a cinematic, elegant, lower-saturation look
const getSlideFilterClass = (id) => {
  switch (id) {
    case 'paris':
      return 'brightness-[0.84] contrast-[1.04] saturate-[0.76]';
    case 'ny':
      return 'brightness-[0.82] contrast-[1.05] saturate-[0.78]';
    case 'tokyo':
      return 'brightness-[0.83] contrast-[1.04] saturate-[0.74]';
    case 'rio':
      return 'brightness-[0.85] contrast-[1.03] saturate-[0.80]';
    case 'roma':
      return 'brightness-[0.84] contrast-[1.05] saturate-[0.76]';
    case 'londres':
      return 'brightness-[0.82] contrast-[1.05] saturate-[0.72]';
    case 'istanbul':
      return 'brightness-[0.84] contrast-[1.04] saturate-[0.78]';
    case 'dubai':
      return 'brightness-[0.84] contrast-[1.05] saturate-[0.76]';
    case 'lisboa':
      return 'brightness-[0.84] contrast-[1.04] saturate-[0.78]';
    case 'barcelona':
      return 'brightness-[0.85] contrast-[1.04] saturate-[0.80]';
    case 'abu-dhabi':
      return 'brightness-[0.84] contrast-[1.05] saturate-[0.76]';
    case 'amsterdam':
      return 'brightness-[0.82] contrast-[1.06] saturate-[0.74]';
    case 'andorra':
      return 'brightness-[0.83] contrast-[1.05] saturate-[0.74]';
    case 'antalya':
      return 'brightness-[0.85] contrast-[1.03] saturate-[0.80]';
    default:
      return 'brightness-[0.83] contrast-[1.04] saturate-[0.76]';
  }
};

// Dynamic warm overlay opacity to add life to specific destinations
const getSlideWarmOverlayStyle = (id) => {
  return 'rgba(0, 0, 0, 0)';
};

// Dynamic subtle dark overlay to enhance depth and text readability
const getSlideDarkOverlayStyle = (id) => {
  return 'linear-gradient(to top, rgba(0, 0, 0, 0.45) 0%, rgba(0, 0, 0, 0.15) 50%, rgba(0, 0, 0, 0.02) 100%)';
};

// Dynamic subtle text shadow for Hero text readability
const getHeroTextShadow = (id) => {
  return { textShadow: '0 1px 8px rgba(0,0,0,0.15)' };
};


export default function Home() {
  const [isDownloadOpen, setIsDownloadOpen] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [progress, setProgress] = useState(0);
  const [guideContinent, setGuideContinent] = useState('Todos');
  const [homeGuides, setHomeGuides] = useState(featuredGuides);
  const [homeSlides, setHomeSlides] = useState(premiumSlides);
  const slideItemRefs = useRef([]);
  const continentFilters = useMemo(
    () => CONTINENT_FILTER_OPTIONS.filter((item) => item.id === 'Todos' || homeGuides.some((guide) => guide.continent === item.id)),
    [homeGuides]
  );
  const publishedDestinationCount = homeGuides.length;

  useEffect(() => {
    let cancelled = false;
    async function loadHomeContent() {
      const [cmsDestinations, publicGuides] = await Promise.all([
        getDestinations(),
        loadPublicGuides()
      ]);
      if (cancelled) return;
      const visibleEntries = publicGuides.catalog.destinations.filter((entry) =>
        publicGuides.catalog.visibleDestinationIds.includes(entry.id)
      );
      setHomeGuides(buildFeaturedGuides(
        cmsDestinations,
        publicGuides.guides,
        publicGuides.catalog.visibleDestinationIds,
        visibleEntries
      ));
      setHomeSlides(buildPremiumSlides(publicGuides.catalog.visibleDestinationIds));
    }
    loadHomeContent();
    return () => {
      cancelled = true;
    };
  }, []);

  // Auto transition for Hero Carousel
  useEffect(() => {
    setProgress(0);
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % Math.max(homeSlides.length, 1));
    }, 6000);

    const progressInterval = setInterval(() => {
      setProgress((prev) => Math.min(prev + 100 / 60, 100));
    }, 100);

    return () => {
      clearInterval(interval);
      clearInterval(progressInterval);
    };
  }, [currentSlide]);

  // Keep the active "Mais destinos" item visible inside its own scroll container without moving the whole window/page scroll.
  useEffect(() => {
    const activeItem = slideItemRefs.current[currentSlide];
    if (!activeItem) return;
    const container = activeItem.parentElement;
    if (!container) return;

    // Check if vertical scrolling container (desktop)
    const isVerticalScroll = container.scrollHeight > container.clientHeight;
    // Check if horizontal scrolling container (mobile)
    const isHorizontalScroll = container.scrollWidth > container.clientWidth;

    if (isVerticalScroll) {
      const itemTop = activeItem.offsetTop;
      const itemBottom = itemTop + activeItem.offsetHeight;
      const containerScrollTop = container.scrollTop;
      const containerHeight = container.clientHeight;

      if (itemTop < containerScrollTop) {
        container.scrollTo({ top: itemTop, behavior: 'smooth' });
      } else if (itemBottom > containerScrollTop + containerHeight) {
        container.scrollTo({ top: itemBottom - containerHeight, behavior: 'smooth' });
      }
    } else if (isHorizontalScroll) {
      const itemLeft = activeItem.offsetLeft;
      const itemRight = itemLeft + activeItem.offsetWidth;
      const containerScrollLeft = container.scrollLeft;
      const containerWidth = container.clientWidth;

      if (itemLeft < containerScrollLeft) {
        container.scrollTo({ left: itemLeft, behavior: 'smooth' });
      } else if (itemRight > containerScrollLeft + containerWidth) {
        container.scrollTo({ left: itemRight - containerWidth, behavior: 'smooth' });
      }
    }
  }, [currentSlide]);

  const selectSlide = (idx) => {
    setCurrentSlide(idx);
    setProgress(0);
  };

  return (
    <div className="w-full bg-white min-h-screen flex flex-col justify-between selection:bg-brand-orange/20 selection:text-brand-navy overflow-x-clip">
      <Header onOpenDownload={() => setIsDownloadOpen(true)} />

      <main className="flex-grow">
        {/* 1. NEW CINEMATIC HERO SECTION */}
        <section className="relative min-h-[60vh] lg:min-h-screen flex items-center justify-start pt-[64px] pb-12 lg:pt-[78px] lg:pb-20 overflow-hidden bg-bg-light text-brand-navy">
          {/* Parallax Background Crossfade */}
          <div className="absolute inset-0 z-0 select-none pointer-events-none">
            {homeSlides.map((slide, idx) => (
              <div
                key={slide.id}
                className={`absolute inset-0 bg-cover bg-center transition-all duration-[1200ms] ${idx === currentSlide ? 'opacity-[0.88] scale-102' : 'opacity-0 scale-100'
                  } ${getSlideFilterClass(slide.id)}`}
                style={{
                  backgroundImage: `url(${slide.img})`,
                  transform: idx === currentSlide ? 'scale(1.05)' : 'scale(1)',
                  transition: 'opacity 1200ms ease-in-out, transform 5500ms linear'
                }}
              />
            ))}
            {/* Subtle dark overlay for image depth and text contrast */}
            <div
              className="absolute inset-0 z-5 pointer-events-none transition-all duration-[1200ms]"
              style={{
                backgroundImage: getSlideDarkOverlayStyle(homeSlides[currentSlide].id)
              }}
            />
            {/* Elegant light linear overlay (Option A - Editorial Style) */}
            <div
              className="absolute inset-0 z-10 pointer-events-none"
              style={{
                backgroundImage: 'linear-gradient(90deg, rgba(255, 255, 255, 0.70) 0%, rgba(255, 255, 255, 0.45) 35%, rgba(255, 255, 255, 0.15) 100%)'
              }}
            />

            {/* Soft backdrop blur on the left side behind the text panel */}
            <div
              className="absolute top-0 left-0 w-full lg:w-[55%] h-full z-10 pointer-events-none"
              style={{
                backdropFilter: 'blur(6px)',
                WebkitBackdropFilter: 'blur(6px)',
                maskImage: 'linear-gradient(90deg, black 0%, rgba(0, 0, 0, 0.6) 60%, transparent 100%)',
                WebkitMaskImage: 'linear-gradient(90deg, black 0%, rgba(0, 0, 0, 0.6) 60%, transparent 100%)'
              }}
            />
            <div
              className="absolute inset-0 z-10 pointer-events-none animate-fade-in"
              style={{
                backgroundImage: 'linear-gradient(180deg, rgba(255, 255, 255, 0.05) 0%, rgba(255, 255, 255, 0.35) 100%)'
              }}
            />
            {/* Warm overlay to add life to photos */}
            <div
              className="absolute inset-0 z-10 pointer-events-none transition-all duration-[1200ms]"
              style={{
                backgroundColor: getSlideWarmOverlayStyle(homeSlides[currentSlide].id)
              }}
            />
          </div>

          <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-20 max-w-[1440px] w-full">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-8 items-start">

              {/* Left text panel — 8/12 so the frosted card fills toward the sidebar (no dead gap) */}
              <div className="lg:col-span-8 flex flex-col items-center lg:items-stretch text-left w-full min-w-0">
                <div
                  className="w-full bg-white/26 backdrop-blur-[6px] lg:backdrop-blur-[10px] border border-white/30 lg:border-white/35 shadow-[0_15px_45px_rgba(8,27,107,0.06)] lg:shadow-[0_20px_60px_rgba(8,27,107,0.08)] p-4 sm:p-8 md:p-10 rounded-[20px] lg:rounded-[28px] flex flex-col gap-3.5 lg:gap-6 animate-fade-in-up items-center sm:items-start"
                >
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1.5">
                    <span className="bg-[#F47A20] text-white text-[10px] sm:text-[12px] font-black tracking-wide px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-full w-fit shadow-md shadow-[#F47A20]/15">
                      Roteiros personalizados
                    </span>
                    <span className="bg-brand-navy/5 border border-brand-navy/10 text-brand-navy text-[10px] sm:text-[12px] font-bold tracking-wide px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-full w-fit flex items-center gap-1">
                      📍 {homeSlides[currentSlide].country}
                    </span>
                  </div>

                  <div className="flex flex-col gap-1 lg:gap-2 text-center sm:text-left w-full">
                    <h1
                      style={getHeroTextShadow(homeSlides[currentSlide].id)}
                      className="font-headers text-brand-navy font-extrabold text-[30px] sm:text-[46px] lg:text-[clamp(56px,6vw,88px)] leading-[1.0] lg:leading-[0.95] tracking-[-0.03em] max-w-3xl transition-all duration-500 overflow-wrap-normal"
                    >
                      {homeSlides[currentSlide].name}
                    </h1>
                    <p
                      style={getHeroTextShadow(homeSlides[currentSlide].id)}
                      className="font-headers text-brand-navy font-bold text-base sm:text-xl lg:text-[1.38rem] leading-snug tracking-tight max-w-2xl hidden sm:block"
                    >
                      A sua próxima viagem, planejada em minutos.
                    </p>
                  </div>

                  <p
                    style={getHeroTextShadow(homeSlides[currentSlide].id)}
                    className="text-xs sm:text-base text-brand-navy/80 leading-relaxed max-w-2xl line-clamp-2 sm:line-clamp-none text-center sm:text-left font-medium"
                  >
                    A 2GO cria roteiros personalizados e une tecnologia, curadoria e praticidade para você viajar do seu jeito.
                  </p>

                  <div className="flex items-center mt-0.5 bg-brand-navy/5 border border-brand-navy/10 px-3.5 py-2 rounded-xl w-full max-w-full text-xs sm:text-sm">
                    <span className="text-brand-navy/85 text-sm italic font-medium break-words">"{homeSlides[currentSlide].phrase}"</span>
                  </div>

                  <div className="hidden lg:flex flex-col gap-2 mt-2 w-full sm:w-auto items-center sm:items-start">
                    <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                      <button
                        type="button"
                        onClick={() => setIsDownloadOpen(true)}
                        className="w-full max-w-[280px] sm:w-auto bg-[#F47A20] hover:bg-[#ff8f3c] text-white font-extrabold px-8 py-3.5 rounded-xl shadow-md flex items-center justify-center gap-2 cursor-pointer transition-all duration-300 hover:scale-[1.01] active:scale-[0.98] border-none"
                      >
                        Baixar o App
                      </button>
                      <Link
                        href={homeSlides[currentSlide].ctaLink}
                        className="w-full max-w-[280px] sm:w-auto border border-brand-navy text-brand-navy hover:bg-brand-navy/5 bg-transparent font-bold px-8 py-3.5 rounded-xl transition-all inline-flex items-center justify-center"
                      >
                        Ver destino
                      </Link>
                    </div>
                    <p className="text-[11px] text-brand-navy/60 font-semibold tracking-wide mt-1 text-center sm:text-left">
                      A prévia fica no site. O dia a dia, no aplicativo.
                    </p>
                  </div>

                  <div className="lg:hidden mt-1">
                    <button
                      type="button"
                      onClick={() => setIsDownloadOpen(true)}
                      className="inline-flex min-h-11 items-center gap-1.5 text-sm font-extrabold text-brand-orange hover:text-brand-orange/80 transition-all cursor-pointer py-2 border-b-2 border-brand-orange/20 hover:border-brand-orange"
                    >
                      <span>Baixar o App</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Progress bar */}
                  <div className="w-full max-w-md bg-brand-navy/10 h-1 rounded-full overflow-hidden mt-1">
                    <div
                      className="bg-brand-orange h-full transition-all duration-100 ease-linear"
                      style={{ width: `${progress}%` }}
                    />
                  </div>

                  {/* Micro Provas */}
                  <div className="hidden sm:flex flex-wrap justify-center sm:justify-start items-center gap-4 sm:gap-6 mt-2 text-xs sm:text-sm text-brand-navy/80 font-medium border-t border-brand-navy/10 pt-4 max-w-md w-full">
                    <span className="flex items-center gap-1.5">
                      <span className="text-yellow-500">★</span> 4,9 de avaliação
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="text-brand-orange">🌍</span> {publishedDestinationCount} destinos publicados
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="text-brand-green">⚡</span> Roteiros em poucos minutos
                    </span>
                  </div>
                </div>
              </div>

              {/* Right Columns: Interactive Side Slider Previews (Apple TV Style) */}
              <div className="lg:col-span-4 flex flex-col lg:border-l lg:border-brand-navy/10 lg:pl-6 xl:pl-8 mt-6 lg:mt-0 w-full min-w-0">
                <span className="text-[11px] lg:text-[12px] font-black text-brand-navy/60 tracking-wide mb-2 lg:mb-3 block text-center lg:text-left">Mais destinos</span>

                <div className="mais-destinos-scroll flex flex-row lg:flex-col overflow-x-auto lg:overflow-x-hidden lg:overflow-y-scroll lg:max-h-[min(36rem,calc(100vh-9rem))] gap-2 pb-4 lg:pb-1 flex-nowrap lg:flex-nowrap w-full px-1 lg:pr-1 lg:px-0 snap-x lg:snap-none snap-mandatory scroll-smooth">
                  {homeSlides.map((slide, idx) => {
                    const isSelected = idx === currentSlide;
                    return (
                      <button
                        key={slide.id}
                        ref={(el) => {
                          slideItemRefs.current[idx] = el;
                        }}
                        onClick={() => selectSlide(idx)}
                        className={`group flex items-center gap-2.5 p-2 lg:p-2.5 xl:p-3 rounded-xl border text-left transition-all duration-300 cursor-pointer shrink-0 w-[185px] lg:w-full snap-start ${isSelected
                            ? 'bg-white/75 border-white/50 shadow-md border-l-4 border-l-[#F47A20] backdrop-blur-md pl-3 text-brand-navy font-bold'
                            : 'bg-brand-navy/5 border-brand-navy/5 border-l-4 border-l-transparent hover:bg-brand-navy/10 text-brand-navy/70 pl-3'
                          }`}
                      >
                        <div className="w-9 h-9 lg:w-11 lg:h-11 xl:w-12 xl:h-12 rounded-lg overflow-hidden shrink-0 border border-brand-navy/10 relative">
                          <img src={slide.thumbImage} alt={slide.name} className="w-full h-full object-cover transition-transform group-hover:scale-[1.03]" />
                        </div>
                        <div className="min-w-0 flex-1 flex flex-col justify-center">
                          <h4 className={`text-xs lg:text-sm font-extrabold truncate ${isSelected ? 'text-brand-navy font-black' : 'text-brand-navy/80 group-hover:text-brand-navy'}`}>{slide.name}</h4>
                          <p className="text-[11px] lg:text-[13px] font-medium line-clamp-1 lg:line-clamp-2 mt-0.5 leading-snug whitespace-normal text-brand-navy/60 group-hover:text-brand-navy/80">{slide.phrase}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* 2. COMO FUNCIONA */}
        <section id="como-funciona" className="py-12 lg:py-28 bg-[#F4F6F9] border-b border-border-gray/50 scroll-mt-20">
          <ScrollReveal className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-[1440px] w-full">
            <div className="text-center max-w-[720px] mx-auto mb-14 md:mb-16">
              <span className="bg-brand-orange/10 text-brand-orange text-[12px] font-extrabold tracking-wide px-3.5 py-1.5 rounded-full w-fit">
                Máxima praticidade
              </span>
              <h2 className="font-headers text-3.5xl font-black mt-4 text-brand-navy tracking-tight">
                Do sonho ao roteiro em 3 passos
              </h2>
              <p className="text-sm text-text-muted mt-3 font-medium">
                O site mostra o destino. No aplicativo, a 2GO organiza o dia, o horário e o mapa.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-[1200px] mx-auto w-full">
              {/* Step 1 */}
              <div className="group relative bg-white border border-border-gray p-6 sm:p-8 rounded-[28px] lg:rounded-[24px] shadow-sm flex flex-col items-start text-left w-full">
                <span className="font-headers text-6xl font-extrabold text-brand-orange/20 absolute top-6 right-8 leading-none select-none group-hover:scale-105 transition-transform duration-300">1</span>
                <div className="w-12 h-12 rounded-[16px] bg-brand-orange/10 text-brand-orange flex items-center justify-center mb-6 transition-transform group-hover:rotate-6 duration-300">
                  <Compass className="w-6 h-6" />
                </div>
                <h3 className="font-headers text-lg font-bold text-brand-navy mb-2">Planeje no App</h3>
                <p className="text-xs sm:text-sm text-text-muted leading-relaxed max-w-md">
                  Escolha o destino e preencha suas preferências de viagem em poucos passos.
                </p>
              </div>

              {/* Step 2 */}
              <div className="group relative bg-white border border-border-gray p-6 sm:p-8 rounded-[28px] lg:rounded-[24px] shadow-sm flex flex-col items-start text-left w-full">
                <span className="font-headers text-6xl font-extrabold text-brand-orange/20 absolute top-6 right-8 leading-none select-none group-hover:scale-105 transition-transform duration-300">2</span>
                <div className="w-12 h-12 rounded-[16px] bg-brand-orange/10 text-brand-orange flex items-center justify-center mb-6 transition-transform group-hover:rotate-6 duration-300">
                  <Sliders className="w-6 h-6" />
                </div>
                <h3 className="font-headers text-lg font-bold text-brand-navy mb-2">Roteiro organizado</h3>
                <p className="text-xs sm:text-sm text-text-muted leading-relaxed max-w-md">
                  A 2GO organiza seu roteiro por dia, horário, atrações e deslocamentos sob medida.
                </p>
              </div>

              {/* Step 3 */}
              <div className="group relative bg-white border border-border-gray p-6 sm:p-8 rounded-[28px] lg:rounded-[24px] shadow-sm flex flex-col items-start text-left w-full">
                <span className="font-headers text-6xl font-extrabold text-brand-orange/20 absolute top-6 right-8 leading-none select-none group-hover:scale-105 transition-transform duration-300">3</span>
                <div className="w-12 h-12 rounded-[16px] bg-brand-orange/10 text-brand-orange flex items-center justify-center mb-6 transition-transform group-hover:rotate-6 duration-300">
                  <Navigation className="w-6 h-6" />
                </div>
                <h3 className="font-headers text-lg font-bold text-brand-navy mb-2">Acompanhe no App</h3>
                <p className="text-xs sm:text-sm text-text-muted leading-relaxed max-w-md">
                  Edite, salve, compartilhe seu roteiro offline e receba sugestões personalizadas por destino em tempo real.
                </p>
              </div>
            </div>
          </ScrollReveal>
        </section>

        {/* Prévia real do app — O roteiro na prática */}
        <section
          id="seu-roteiro-na-pratica"
          className="pt-12 pb-24 lg:py-28 bg-white border-b border-border-gray/50 scroll-mt-20"
          aria-labelledby="seu-roteiro-na-pratica-title"
        >
          <ScrollReveal className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-[1440px] w-full">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              <div className="lg:col-span-5 text-left min-w-0">
                <p className="text-[11px] sm:text-[12px] font-extrabold tracking-[0.18em] text-brand-orange uppercase">
                  O roteiro na prática
                </p>
                <h2
                  id="seu-roteiro-na-pratica-title"
                  className="font-headers mt-3 text-[clamp(1.6rem,4.2vw,2.75rem)] font-extrabold leading-[1.12] tracking-tight text-brand-navy"
                >
                  Sua próxima viagem, organizada em cada detalhe.
                </h2>
                <p className="mt-4 text-sm sm:text-base leading-relaxed text-text-muted max-w-xl">
                  Veja como seu roteiro personalizado ganha vida no app: atrações organizadas por dia, horários, dicas e mapa para você aproveitar cada destino sem perder tempo planejando.
                </p>

                <ul className="mt-8 flex flex-col gap-3 sm:mt-10 sm:flex-row sm:flex-wrap sm:gap-4">
                  {[
                    { icon: CalendarDays, label: 'Dias organizados' },
                    { icon: MapPinned, label: 'Mapa e localizações' },
                    { icon: Clock3, label: 'Horários e dicas' }
                  ].map((feature) => {
                    const Icon = feature.icon;
                    return (
                      <li
                        key={feature.label}
                        className="flex min-w-0 items-center gap-3 text-brand-navy sm:min-w-[10.5rem]"
                      >
                        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-orange/10 text-brand-orange">
                          <Icon className="h-5 w-5" strokeWidth={2.25} aria-hidden />
                        </span>
                        <span className="font-headers text-sm font-extrabold sm:text-[15px]">
                          {feature.label}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div className="lg:col-span-7 flex flex-wrap justify-center lg:justify-end gap-5 sm:gap-8 py-4 lg:py-2 min-w-0">
                <PhoneFrame
                  size="md"
                  className="max-w-[168px] sm:max-w-[196px] lg:max-w-[214px]"
                  glowClassName="bg-[#081B6B]/18"
                >
                  <PhoneScreenImage
                    src="/assets/app-home-lisboa.webp"
                    alt="Prévia real do app 2GO: tela inicial com Lisboa e destinos em alta"
                    objectPosition="top center"
                  />
                </PhoneFrame>
                <PhoneFrame
                  size="md"
                  className="max-w-[168px] sm:max-w-[196px] lg:max-w-[214px] translate-y-3 sm:translate-y-5"
                  glowClassName="bg-brand-orange/18"
                >
                  <PhoneScreenImage
                    src="/assets/app-roteiro-lisboa.webp"
                    alt="Prévia real do app 2GO: dia 1 do roteiro de Lisboa com hero, countdown e timeline"
                    objectPosition="top center"
                  />
                </PhoneFrame>
              </div>
            </div>
          </ScrollReveal>
        </section>

        <section id="destinos" className="py-12 lg:py-28 bg-[#F7F8FA] border-b border-border-gray/50 relative scroll-mt-20">
          <ScrollReveal className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-[1440px]">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-10 gap-4">
              <div className="text-left max-w-3xl">
                <span className="bg-brand-orange/10 text-brand-orange text-[12px] font-extrabold tracking-wide px-3.5 py-1.5 rounded-full w-fit">
                  Destinos em destaque
                </span>
                <p className="text-sm text-text-muted mt-2">
                  Guias publicados para conhecer o destino antes de embarcar.
                </p>
              </div>
              <Link
                href="/guias#todos-destinos"
                className="inline-flex min-h-11 items-center gap-1 text-sm font-bold text-brand-orange hover:text-[#96AB21] transition-colors whitespace-nowrap cursor-pointer"
              >
                Ver todos &rarr;
              </Link>
            </div>

            <div className="flex gap-3 overflow-x-auto pb-4 mb-4 custom-scrollbar-hide flex-nowrap border-b border-border-gray/30 min-w-0 max-w-full">
              {continentFilters.map((cat) => {
                const selected = guideContinent === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setGuideContinent(cat.id)}
                    className={`min-h-11 px-4 sm:px-5 py-2.5 rounded-full border text-xs sm:text-sm font-extrabold shrink-0 transition-all duration-300 shadow-sm cursor-pointer ${selected
                        ? 'bg-brand-navy text-white border-brand-navy'
                        : 'bg-white border-border-gray/70 text-brand-navy hover:border-[#96AB21] hover:text-[#96AB21]'
                      }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>

            <div className="flex gap-4 sm:gap-6 overflow-x-auto pb-6 custom-scrollbar-hide snap-x snap-mandatory min-w-0 max-w-full">
              {homeGuides
                .filter((dest) => guideContinent === 'Todos' || dest.continent === guideContinent)
                .map((dest) => (
                  <Link
                    key={`${dest.name}-${dest.country}`}
                    href={dest.link}
                    className="group relative h-96 w-[min(18rem,78vw)] sm:w-72 shrink-0 rounded-[24px] overflow-hidden shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-500 ease-out border border-border-gray card-premium-hover snap-start"
                  >
                    <img
                      src={dest.img}
                      alt={dest.name}
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 ease-out group-hover:scale-[1.03]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
                    <div className="absolute bottom-5 left-5 right-5 text-left text-white">
                      <p className="text-[10px] font-extrabold tracking-wide text-brand-orange uppercase">
                        {dest.hasGuide ? 'Guia de Viagem' : 'Explorar guias'}
                      </p>
                      <h4 className="font-headers text-base font-extrabold text-white mt-1 group-hover:text-brand-orange transition-colors">
                        {dest.name}, {dest.country}
                      </h4>
                      <p className="text-[12px] text-white/80 line-clamp-2 mt-1 leading-snug">{dest.phrase}</p>
                    </div>
                  </Link>
                ))}
            </div>
          </ScrollReveal>
        </section>

        {/* 7. TESTIMONIALS */}
        <section id="avaliacoes" className="py-12 lg:py-28 bg-white border-b border-border-gray/50 scroll-mt-20">
          <ScrollReveal className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-[1440px] w-full">
            <div className="text-center max-w-[720px] mx-auto mb-10 md:mb-16">
              <span className="bg-brand-navy/10 text-brand-navy text-[12px] font-extrabold tracking-wide px-3 py-1 rounded-full w-fit">
                Depoimentos
              </span>
              <h2 className="font-headers text-3xl md:text-3.5xl font-black mt-4 text-brand-navy tracking-tight">
                Viajantes 2GO
              </h2>
              <p className="text-sm text-text-muted mt-3">
                Histórias reais de quem organizou a rota em minutos e viajou sem dor de cabeça.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-[1200px] mx-auto w-full">
              {[
                {
                  name: 'Amanda Martins',
                  avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&h=150&q=80',
                  text: 'O dia a dia ficou claro antes mesmo de embarcar.',
                  trip: 'Noronha • Roteiro no App',
                  badgeColor: 'bg-brand-orange/10 text-brand-orange'
                },
                {
                  name: 'Rodrigo Fonseca',
                  avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&h=150&q=80',
                  text: 'Sentimos que o roteiro tinha sido feito para nós.',
                  trip: 'Tóquio • Roteiro no App',
                  badgeColor: 'bg-brand-green/10 text-brand-green'
                },
                {
                  name: 'Luísa Cavalcanti',
                  avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&h=150&q=80',
                  text: 'Economizei semanas de pesquisa.',
                  trip: 'Lisboa • Roteiro no App',
                  badgeColor: 'bg-brand-orange/10 text-brand-orange'
                }
              ].map((review, idx) => (
                <div key={idx} className="group bg-[#F7F8FA] border border-border-gray/70 p-6 sm:p-8 rounded-2xl lg:rounded-[24px] shadow-xs hover:shadow-md hover:translate-y-[-2px] transition-all duration-300 flex flex-col text-left card-premium-hover">
                  <span className={`text-[11px] font-extrabold tracking-wide px-2.5 py-1 rounded w-fit mb-6 ${review.badgeColor}`}>Feedback verificado</span>
                  <p className="text-base italic leading-relaxed mb-6 flex-grow font-semibold text-brand-navy">
                    "{review.text}"
                  </p>
                  <div className="flex items-center gap-3.5 mt-auto pt-4 border-t border-border-gray/30">
                    <img
                      src={review.avatar}
                      alt={review.name}
                      className="w-10 h-10 rounded-full object-cover border border-brand-navy/10 transition-transform group-hover:scale-105 duration-300"
                    />
                    <div className="flex flex-col">
                      <h4 className="text-xs font-extrabold text-brand-navy">{review.name}</h4>
                      <span className="text-[12px] text-text-muted leading-none mt-1">{review.trip}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </ScrollReveal>
        </section>

        {/* 8. FINAL CTA — text + buttons only (no phone, no photo) */}
        <section className="py-10 lg:py-20 bg-[#F7F8FA] relative overflow-hidden">
          <div className="absolute top-10 left-10 w-2.5 h-2.5 bg-brand-orange/40 rounded-full"></div>
          <div className="absolute bottom-20 left-1/3 w-3 h-3 bg-brand-green/30 rounded-full"></div>

          <ScrollReveal className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-[920px] w-full">
            <div className="relative overflow-hidden rounded-[24px] lg:rounded-[28px] border border-brand-navy/5 bg-[#FAF9F6] px-5 py-8 sm:px-10 sm:py-10 md:px-14 md:py-12 text-center shadow-lg">
              <div className="absolute -top-24 -right-16 w-72 h-72 bg-brand-orange/10 rounded-full blur-[90px] pointer-events-none select-none"></div>
              <div className="absolute -bottom-24 -left-16 w-72 h-72 bg-[#081B6B]/8 rounded-full blur-[90px] pointer-events-none select-none"></div>

              <div className="relative z-10 flex flex-col items-center gap-3 sm:gap-4">
                <span className="bg-brand-orange text-white text-[11px] font-extrabold tracking-widest px-2.5 py-1 rounded-full w-fit">
                  Roteiros personalizados
                </span>
                <h2 className="font-headers text-2xl sm:text-3xl md:text-[2.35rem] lg:text-[2.5rem] font-black leading-[1.12] tracking-tight text-brand-navy max-w-2xl">
                  Crie seu roteiro personalizado
                </h2>
                <p className="text-sm sm:text-base text-text-muted leading-relaxed max-w-lg">
                  Planeje sua próxima viagem do seu jeito, com muito mais praticidade.
                </p>

                <div className="flex flex-col gap-2 mt-2 w-full sm:w-auto items-center">
                  <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto justify-center">
                    <button
                      type="button"
                      onClick={() => setIsDownloadOpen(true)}
                      className="bg-[#F47A20] hover:bg-[#ff8f3c] text-white font-extrabold px-6 py-3 sm:px-8 sm:py-3.5 rounded-xl shadow-md shadow-brand-orange/20 flex items-center justify-center gap-2 cursor-pointer transition-all duration-300 hover:scale-[1.01] active:scale-95 border-none text-sm"
                    >
                      Criar meu roteiro
                    </button>
                    <Link
                      href="/guias"
                      className="border border-brand-navy/30 text-brand-navy hover:bg-brand-navy/5 font-bold px-6 py-3 sm:px-8 sm:py-3.5 rounded-xl transition-all flex items-center justify-center bg-transparent text-sm no-underline"
                    >
                      Ver guias
                    </Link>
                  </div>
                  <p className="text-[11px] text-brand-navy/60 font-semibold tracking-wide mt-0.5">
                    A prévia fica no site. O dia a dia, no aplicativo.
                  </p>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </section>

        {/* 9. NEWSLETTER */}
        <section className="pb-28 lg:pb-20 bg-[#F7F8FA]">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-[1440px]">
            <NewsletterBox />
          </div>
        </section>
      </main>

      <Footer onOpenDownload={() => setIsDownloadOpen(true)} />

      <AppDownloadModal
        isOpen={isDownloadOpen}
        onClose={() => setIsDownloadOpen(false)}
      />
    </div>
  );
}
