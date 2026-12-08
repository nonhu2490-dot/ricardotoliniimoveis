import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Award,
  Building2,
  Camera,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  MapPin,
  MessageCircle,
  Play,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { buildWhatsAppLink, formatBRL, parseCurrencyInput, trackAnalyticsEvent } from '../lib/api';
import {
  createDefaultSiteMenusSettings,
  type BrokerConfig,
  type Development,
  type Property,
  type SearchPropertyTypeOption,
  type SearchShortcutOption,
} from '../types/realestate';
import { LeadForm } from './LeadForm';
import { OfficeLocationMap } from './OfficeLocationMap';
import { PropertyCard } from './PropertyCard';

interface PublicSiteProps {
  config: BrokerConfig;
  properties: Property[];
  developments: Development[];
  onNavigate: (path: string) => void;
  purposeIntent?: { purpose: string; nonce: number } | null;
}

interface HeroSlide {
  id: string;
  imageUrl: string;
  locationLabel: string;
  titleLabel: string;
  priceLabel?: string;
  targetUrl?: string;
  isDefaultShowcase: boolean;
}

const RIO_CLARO_SHOWCASE_SLIDES: HeroSlide[] = [
  {
    id: 'showcase-rc-facade',
    imageUrl: '/src/assets/images/rio_claro_estate_facade_1796677766894.jpg',
    locationLabel: 'Rio Claro, SP',
    titleLabel: 'Residência contemporânea em condomínio arborizado',
    isDefaultShowcase: true,
  },
  {
    id: 'showcase-rc-veranda',
    imageUrl: '/src/assets/images/rio_claro_pool_veranda_1796677766415.jpg',
    locationLabel: 'Rio Claro, SP',
    titleLabel: 'Área gourmet integrada com deck em travertino',
    isDefaultShowcase: true,
  },
  {
    id: 'showcase-rc-living',
    imageUrl: '/src/assets/images/rio_claro_living_double_height_1796677767241.jpg',
    locationLabel: 'Rio Claro, SP',
    titleLabel: 'Living com pé-direito amplo e iluminação natural',
    isDefaultShowcase: true,
  },
  {
    id: 'showcase-rc-courtyard',
    imageUrl: '/src/assets/images/rio_claro_architectural_courtyard_1796677767940.jpg',
    locationLabel: 'Rio Claro, SP',
    titleLabel: 'Arquitetura autoral em pedra natural e madeira',
    isDefaultShowcase: true,
  },
];

const DEFAULT_BROKER_PORTRAIT =
  'https://i.postimg.cc/Dzdf7m3M/5519991437900-s-whatsapp-net-A5D538C2DBA7255255068FF26126F440.jpg';
const BROKER_PORTRAIT_FALLBACK = '/assets/corretor-ricardo-tolini.jpg';

const PROPERTY_TYPE_LABELS: Array<{ key: string; label: string }> = [
  { key: 'todos', label: 'Todos' },
  { key: 'casa', label: 'Casas' },
  { key: 'apartamento', label: 'Apartamentos' },
  { key: 'cobertura', label: 'Coberturas' },
  { key: 'terreno', label: 'Terrenos' },
  { key: 'comercial', label: 'Comerciais' },
  { key: 'rural', label: 'Rurais' },
];

export function PublicSite({
  config,
  properties,
  developments,
  onNavigate,
  purposeIntent,
}: PublicSiteProps) {
  const heroVideoRef = useRef<HTMLVideoElement | null>(null);

  const [isMobile, setIsMobile] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [heroImgFailed, setHeroImgFailed] = useState<Record<string, boolean>>({});
  const [brokerPhotoError, setBrokerPhotoError] = useState(false);

  // Real catalog filters & Pecini custom dropdowns
  const [searchText, setSearchText] = useState('');
  const [filterPurpose, setFilterPurpose] = useState('todos');
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [filterCity, setFilterCity] = useState('todas');
  const [filterNeighborhood, setFilterNeighborhood] = useState('todos');
  const [filterBedrooms, setFilterBedrooms] = useState('0');
  const [filterSuites, setFilterSuites] = useState('0');
  const [filterParking, setFilterParking] = useState('0');
  const [maxPrice, setMaxPrice] = useState('');
  const [sortBy, setSortBy] = useState<'ordem' | 'preco-asc' | 'preco-desc' | 'area-desc' | 'recentes'>('ordem');
  const [filtersExpanded, setFiltersExpanded] = useState(false);
  const [exploreTab, setExploreTab] = useState<'bairros' | 'cidades' | 'tipos'>('bairros');

  const [purposeMenuOpen, setPurposeMenuOpen] = useState(false);
  const [typeMenuOpen, setTypeMenuOpen] = useState(false);
  const purposeMenuRef = useRef<HTMLDivElement | null>(null);
  const typeMenuRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setBrokerPhotoError(false);
  }, [config.fotoCorretorUrl]);

  useEffect(() => {
    if (purposeIntent?.purpose) {
      setFilterPurpose(purposeIntent.purpose);
    }
  }, [purposeIntent]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (purposeMenuRef.current && !purposeMenuRef.current.contains(target)) {
        setPurposeMenuOpen(false);
      }
      if (typeMenuRef.current && !typeMenuRef.current.contains(target)) {
        setTypeMenuOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPurposeMenuOpen(false);
        setTypeMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onEsc);
    };
  }, []);

  useEffect(() => {
    trackAnalyticsEvent('page_view', '/', document.referrer || 'direto');
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  const siteName = config.nomeComercial || 'Imóveis Tolini';
  const creciLabel = config.creci || '122.471-F';

  const publishedProperties = useMemo(
    () => properties.filter((p) => p.status === 'publicado'),
    [properties]
  );
  const publishedDevelopments = useMemo(
    () => developments.filter((d) => d.status === 'publicado'),
    [developments]
  );

  // Hero slideshow: prioritizes published portfolio photos; showcases Rio Claro SP only if empty
  const heroSlides = useMemo<HeroSlide[]>(() => {
    const registered: HeroSlide[] = [];

    for (const p of publishedProperties) {
      const sortedFotos = [...(p.fotos || [])].sort((a, b) => {
        if (a.capa && !b.capa) return -1;
        if (!a.capa && b.capa) return 1;
        return (a.ordem ?? 0) - (b.ordem ?? 0);
      });
      for (const foto of sortedFotos) {
        const src = foto.publicaUrl || foto.originalUrl;
        if (!src) continue;
        registered.push({
          id: `${p.id}-${foto.id}`,
          imageUrl: src,
          locationLabel: [p.bairro, p.cidade].filter(Boolean).join(' · ') || p.tipo,
          titleLabel: p.titulo,
          priceLabel: formatBRL(p.preco, p.sobConsulta),
          targetUrl: `/imovel/${p.slug}`,
          isDefaultShowcase: false,
        });
      }
    }

    if (registered.length === 0) {
      for (const d of publishedDevelopments) {
        const sortedFotos = [...(d.fotos || [])].sort((a, b) => {
          if (a.capa && !b.capa) return -1;
          if (!a.capa && b.capa) return 1;
          return (a.ordem ?? 0) - (b.ordem ?? 0);
        });
        for (const foto of sortedFotos) {
          const src = foto.publicaUrl || foto.originalUrl;
          if (!src) continue;
          registered.push({
            id: `${d.id}-${foto.id}`,
            imageUrl: src,
            locationLabel: [d.bairro, d.cidade].filter(Boolean).join(' · ') || 'Empreendimento',
            titleLabel: d.nome,
            priceLabel:
              d.precoAPartir && !d.sobConsulta
                ? `A partir de ${formatBRL(d.precoAPartir)}`
                : 'Sob consulta',
            targetUrl: `/empreendimento/${d.slug}`,
            isDefaultShowcase: false,
          });
        }
      }
    }

    return registered.length > 0 ? registered : RIO_CLARO_SHOWCASE_SLIDES;
  }, [publishedProperties, publishedDevelopments]);

  useEffect(() => {
    if (activeSlideIndex >= heroSlides.length) {
      setActiveSlideIndex(0);
    }
  }, [heroSlides.length, activeSlideIndex]);

  useEffect(() => {
    if (heroSlides.length <= 1) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      setActiveSlideIndex((prev) => (prev + 1) % heroSlides.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [heroSlides.length]);

  const activeHeroVideo = isMobile
    ? config.heroVideoMobileUrl || config.heroVideoDesktopUrl
    : config.heroVideoDesktopUrl || config.heroVideoMobileUrl;

  useEffect(() => {
    if (!activeHeroVideo || !heroVideoRef.current) return;
    heroVideoRef.current.play().catch(() => setAutoplayBlocked(true));
  }, [activeHeroVideo]);

  useEffect(() => {
    const videos = Array.from(
      document.querySelectorAll('video[data-autopause="true"]')
    ) as HTMLVideoElement[];
    if (videos.length === 0 || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const vid = entry.target as HTMLVideoElement;
          if (!entry.isIntersecting && !vid.paused) {
            vid.pause();
          } else if (entry.isIntersecting && vid.paused && !autoplayBlocked) {
            vid.play().catch(() => {});
          }
        });
      },
      { threshold: 0.1 }
    );
    videos.forEach((v) => observer.observe(v));
    return () => observer.disconnect();
  }, [activeHeroVideo, autoplayBlocked]);

  const featuredItems = useMemo(() => {
    const featProps = publishedProperties
      .filter((p) => p.destaque)
      .map((p) => ({
        kind: 'imovel' as const,
        id: p.id,
        slug: p.slug,
        title: p.titulo,
        subtitle: [p.bairro, p.cidade].filter(Boolean).join(', ') || p.tipo,
        price: formatBRL(p.preco, p.sobConsulta),
        cover:
          (p.fotos?.find((f) => f.capa) || p.fotos?.[0])?.publicaUrl ||
          p.fotos?.[0]?.originalUrl ||
          '',
        url: `/imovel/${p.slug}`,
      }));
    const featDevs = publishedDevelopments
      .filter((d) => d.destaque)
      .map((d) => ({
        kind: 'empreendimento' as const,
        id: d.id,
        slug: d.slug,
        title: d.nome,
        subtitle: [d.bairro, d.cidade].filter(Boolean).join(', ') || 'Empreendimento',
        price:
          d.precoAPartir && !d.sobConsulta
            ? `A partir de ${formatBRL(d.precoAPartir)}`
            : 'Sob consulta',
        cover:
          (d.fotos?.find((f) => f.capa) || d.fotos?.[0])?.publicaUrl ||
          d.fotos?.[0]?.originalUrl ||
          '',
        url: `/empreendimento/${d.slug}`,
      }));
    return [...featProps, ...featDevs];
  }, [publishedProperties, publishedDevelopments]);

  const signatureProperty = useMemo(
    () => publishedProperties.find((p) => p.destaque && p.fotos && p.fotos.length > 0),
    [publishedProperties]
  );

  const neighborhoods = useMemo(() => {
    const map = new Map<
      string,
      { bairro: string; cidade: string; count: number; cover: string }
    >();
    for (const p of publishedProperties) {
      if (!p.bairro) continue;
      const key = `${p.bairro.toLowerCase()}|${(p.cidade || '').toLowerCase()}`;
      const cover =
        (p.fotos?.find((f) => f.capa) || p.fotos?.[0])?.publicaUrl ||
        p.fotos?.[0]?.originalUrl ||
        '';
      const prev = map.get(key);
      if (!prev) {
        map.set(key, { bairro: p.bairro, cidade: p.cidade || '', count: 1, cover });
      } else {
        prev.count += 1;
        if (!prev.cover && cover) prev.cover = cover;
      }
    }
    return Array.from(map.values());
  }, [publishedProperties]);

  const cityCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of publishedProperties) {
      if (!p.cidade) continue;
      map.set(p.cidade, (map.get(p.cidade) || 0) + 1);
    }
    return Array.from(map.entries())
      .map(([cidade, count]) => ({ cidade, count }))
      .sort((a, b) => a.cidade.localeCompare(b.cidade));
  }, [publishedProperties]);

  const siteMenus = useMemo(() => {
    const defaults = createDefaultSiteMenusSettings();
    const m = config.siteMenus;
    return {
      topMenu: m?.topMenu ?? defaults.topMenu,
      showVisitButton: m?.showVisitButton ?? defaults.showVisitButton,
      visitButtonLabel: m?.visitButtonLabel || defaults.visitButtonLabel,
      searchPurposes: (m?.searchPurposes ?? defaults.searchPurposes).filter((item) => item.enabled),
      searchPropertyTypes: (m?.searchPropertyTypes ?? defaults.searchPropertyTypes).filter(
        (item) => item.enabled
      ),
      searchShortcuts: (m?.searchShortcuts ?? defaults.searchShortcuts).filter(
        (item) => item.enabled
      ),
    };
  }, [config.siteMenus]);

  const groupedPropertyTypes = useMemo(() => {
    const groups: Array<{ category: string; items: SearchPropertyTypeOption[] }> = [];
    for (const item of siteMenus.searchPropertyTypes) {
      const catName = item.category?.trim() || 'Outros';
      const existing = groups.find((g) => g.category.toLowerCase() === catName.toLowerCase());
      if (existing) {
        existing.items.push(item);
      } else {
        groups.push({ category: catName, items: [item] });
      }
    }
    return groups;
  }, [siteMenus.searchPropertyTypes]);

  const activePurposeLabel = useMemo(() => {
    const found = siteMenus.searchPurposes.find((p) => p.mode === filterPurpose);
    if (found) return found.label;
    if (filterPurpose === 'venda') return 'Comprar';
    if (filterPurpose === 'aluguel') return 'Alugar';
    if (filterPurpose === 'temporada') return 'Temporada';
    if (filterPurpose === 'novos') return 'Novos';
    if (filterPurpose === 'codigo') return 'Código';
    return 'Todos';
  }, [siteMenus.searchPurposes, filterPurpose]);

  const activeTypeSummary = useMemo(() => {
    if (selectedTypes.length === 0) return 'Tipo imóvel';
    if (selectedTypes.length === 1) {
      const found = siteMenus.searchPropertyTypes.find((t) => t.value === selectedTypes[0]);
      return found?.label || selectedTypes[0];
    }
    return `${selectedTypes.length} tipos`;
  }, [selectedTypes, siteMenus.searchPropertyTypes]);

  const togglePropertyTypeSelection = (typeVal: string) => {
    const normalized = typeVal.toLowerCase();
    setSelectedTypes((prev) =>
      prev.includes(normalized)
        ? prev.filter((item) => item !== normalized)
        : [...prev, normalized]
    );
  };

  const typeCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of publishedProperties) {
      const key = String(p.tipo || '').toLowerCase();
      map.set(key, (map.get(key) || 0) + 1);
    }
    const baseList =
      siteMenus.searchPropertyTypes.length > 0
        ? siteMenus.searchPropertyTypes.map((t) => ({ key: t.value.toLowerCase(), label: t.label }))
        : PROPERTY_TYPE_LABELS.filter((t) => t.key !== 'todos');
    return baseList
      .map((t) => ({ ...t, count: map.get(t.key) || 0 }))
      .filter((t) => t.count > 0);
  }, [publishedProperties, siteMenus.searchPropertyTypes]);

  const availableCities = useMemo(
    () => Array.from(new Set(publishedProperties.map((p) => p.cidade).filter(Boolean))).sort(),
    [publishedProperties]
  );
  const availableNeighborhoods = useMemo(
    () => Array.from(new Set(publishedProperties.map((p) => p.bairro).filter(Boolean))).sort(),
    [publishedProperties]
  );

  const filteredProperties = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    const minBeds = Number(filterBedrooms) || 0;
    const minSuites = Number(filterSuites) || 0;
    const minParking = Number(filterParking) || 0;
    const maxP = parseCurrencyInput(maxPrice) ?? 0;

    const result = publishedProperties.filter((p) => {
      if (
        filterPurpose === 'venda' ||
        filterPurpose === 'aluguel' ||
        filterPurpose === 'temporada'
      ) {
        if (p.finalidade !== filterPurpose) return false;
      }
      if (selectedTypes.length > 0) {
        const propType = String(p.tipo || '').toLowerCase();
        if (!selectedTypes.includes(propType)) return false;
      }
      if (filterCity !== 'todas' && p.cidade !== filterCity) return false;
      if (filterNeighborhood !== 'todos' && p.bairro !== filterNeighborhood) return false;
      if (minBeds > 0 && (p.quartos || 0) < minBeds) return false;
      if (minSuites > 0 && (p.suites || 0) < minSuites) return false;
      if (minParking > 0 && (p.vagas || 0) < minParking) return false;
      if (maxP > 0 && p.preco && p.preco > maxP) return false;
      if (q) {
        if (filterPurpose === 'codigo') {
          const codeHay = `${p.codigo} ${p.titulo}`.toLowerCase();
          if (!codeHay.includes(q)) return false;
        } else {
          const hay = `${p.titulo} ${p.codigo} ${p.bairro} ${p.cidade} ${p.descricao} ${p.tipo}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
      }
      return true;
    });

    if (sortBy === 'preco-asc') {
      return [...result].sort(
        (a, b) => (a.preco || Number.MAX_SAFE_INTEGER) - (b.preco || Number.MAX_SAFE_INTEGER)
      );
    }
    if (sortBy === 'preco-desc') {
      return [...result].sort((a, b) => (b.preco || 0) - (a.preco || 0));
    }
    if (sortBy === 'area-desc') {
      return [...result].sort(
        (a, b) => (b.areaConstruida || b.areaTotal || 0) - (a.areaConstruida || a.areaTotal || 0)
      );
    }
    if (sortBy === 'recentes') {
      return [...result].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    }
    return [...result].sort((a, b) => (a.ordem ?? 0) - (b.ordem ?? 0));
  }, [
    publishedProperties,
    searchText,
    filterPurpose,
    selectedTypes,
    filterCity,
    filterNeighborhood,
    filterBedrooms,
    filterSuites,
    filterParking,
    maxPrice,
    sortBy,
  ]);

  const waGeneral = buildWhatsAppLink(
    config,
    `Olá ${config.nomeCorretor}, gostaria de agendar um atendimento reservado com a ${siteName}.`
  );

  const manifestoText =
    config.bio?.trim() ||
    config.textoInstitucional?.trim() ||
    'Assessoria imobiliária conduzida com critério, transparência documental e atendimento pessoal direto do início à escritura.';

  const currentSlide = heroSlides[activeSlideIndex] || heroSlides[0];

  const hasFiltersActive =
    searchText !== '' ||
    filterPurpose !== 'todos' ||
    selectedTypes.length > 0 ||
    filterCity !== 'todas' ||
    filterNeighborhood !== 'todos' ||
    filterBedrooms !== '0' ||
    filterSuites !== '0' ||
    filterParking !== '0' ||
    maxPrice !== '';

  const resetFilters = () => {
    setSearchText('');
    setFilterPurpose('todos');
    setSelectedTypes([]);
    setFilterCity('todas');
    setFilterNeighborhood('todos');
    setFilterBedrooms('0');
    setFilterSuites('0');
    setFilterParking('0');
    setMaxPrice('');
    setSortBy('ordem');
  };

  const scrollToPortfolio = () => {
    document.getElementById('portfolio')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleHeroSearchSubmit = () => {
    setPurposeMenuOpen(false);
    setTypeMenuOpen(false);
    if (filterPurpose === 'novos') {
      document.getElementById('empreendimentos')?.scrollIntoView({ behavior: 'smooth' });
    } else {
      scrollToPortfolio();
    }
  };

  const handleShortcutClick = (shortcut: SearchShortcutOption) => {
    if (shortcut.actionType === 'codigo') {
      setFilterPurpose('codigo');
      setPurposeMenuOpen(false);
      setTypeMenuOpen(false);
      searchInputRef.current?.focus();
      return;
    }
    if (shortcut.actionType === 'lancamentos') {
      document.getElementById('empreendimentos')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    if (shortcut.actionType === 'destaque') {
      const featEl = document.getElementById('destaques') || document.getElementById('portfolio');
      featEl?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    if (shortcut.actionType === 'permuta') {
      setFilterPurpose('todos');
      setSearchText('permuta');
      scrollToPortfolio();
      return;
    }
    if (shortcut.actionType === 'url' && shortcut.target) {
      const target = shortcut.target.trim();
      if (target.startsWith('#')) {
        document.getElementById(target.slice(1))?.scrollIntoView({ behavior: 'smooth' });
      } else if (target.startsWith('/')) {
        onNavigate(target);
      } else if (target.startsWith('http://') || target.startsWith('https://')) {
        window.location.assign(target);
      }
    }
  };

  return (
    <div className="bg-[var(--bg-ivory)] text-[var(--text-ink)]">
      {/* 1. PECINI-STYLE ARCHITECTURAL HERO BANNER + FLOATING DIGITAL SEARCH BAR */}
      <section
        id="hero-section"
        className="relative min-h-[600px] lg:min-h-[660px] flex flex-col justify-center pt-28 pb-14 px-4 sm:px-8 overflow-visible border-b border-[#EAEAEA] z-20"
      >
        {/* Background Media Layer */}
        <div className="absolute inset-0 z-0 overflow-hidden bg-[#F7F8FA]">
          {activeHeroVideo ? (
            <video
              ref={heroVideoRef}
              data-autopause="true"
              src={activeHeroVideo}
              poster={config.heroPosterUrl || currentSlide?.imageUrl}
              autoPlay
              muted
              loop
              playsInline
              className="w-full h-full object-cover"
            />
          ) : (
            heroSlides.map((slide, idx) => {
              const nextIdx = (activeSlideIndex + 1) % heroSlides.length;
              const shouldRender = idx === activeSlideIndex || idx === nextIdx;
              if (!shouldRender) return null;

              const isActive = idx === activeSlideIndex;
              const failed = heroImgFailed[slide.id];
              return (
                <div
                  key={slide.id}
                  aria-hidden={!isActive}
                  className={`absolute inset-0 transition-opacity duration-700 ease-out ${
                    isActive ? 'opacity-100 z-[1]' : 'opacity-0 z-0 pointer-events-none'
                  }`}
                >
                  {!failed ? (
                    <img
                      src={slide.imageUrl}
                      alt={`${slide.titleLabel} — ${slide.locationLabel}`}
                      decoding="async"
                      fetchPriority={isActive ? 'high' : 'low'}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setHeroImgFailed((prev) => ({ ...prev, [slide.id]: true }))
                      }
                      className={`w-full h-full object-cover ${
                        isActive ? 'animate-ken-burns' : ''
                      }`}
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-white via-[#F7F8FA] to-[#EAEAEA]" />
                  )}
                </div>
              );
            })
          )}

          {/* Crisp light Pecini overlay garantindo alto contraste WCAG AA */}
          <div className="absolute inset-0 z-[2] bg-gradient-to-b from-white/85 via-white/70 to-white/95" />
        </div>

        {/* Play fallback button if browser blocks hero video autoplay */}
        {activeHeroVideo && autoplayBlocked && (
          <button
            type="button"
            onClick={() => {
              heroVideoRef.current?.play().catch(() => {});
              setAutoplayBlocked(false);
            }}
            className="relative z-20 self-end mb-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/95 border border-[#EAEAEA] text-xs font-semibold text-[#1F242B] cursor-pointer shadow-sm"
          >
            <Play className="w-3.5 h-3.5 text-[#BB141A]" />
            Reproduzir entrada
          </button>
        )}

        {/* Centered Hero Heading + Exact Pecini Floating Search Container */}
        <div className="relative z-20 max-w-[1080px] w-full mx-auto text-center space-y-6">
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#BB141A]">
              {siteName} · CRECI {creciLabel} ·{' '}
              {config.cidadeRegioes ||
                (!currentSlide?.isDefaultShowcase && currentSlide?.locationLabel
                  ? currentSlide.locationLabel
                  : 'Rio Claro, SP')}
            </p>

            <h1 className="font-display font-extrabold text-[clamp(2.4rem,5.4vw,4.3rem)] leading-[1.06] tracking-tight text-[#1F242B]">
              {siteName}
            </h1>

            <p className="text-sm sm:text-base text-[#404040] max-w-2xl mx-auto leading-relaxed font-medium">
              {config.textoInstitucional?.trim() ||
                'Seu sonho, nosso compromisso. Consultoria imobiliária de alto padrão com seleção criteriosa, vídeo real dos imóveis e negociação direta.'}
            </p>
          </div>

          {/* EXACT PECINI-STYLE FLOATING WHITE SEARCH CARD */}
          <div className="w-full rounded-2xl bg-white border border-[#EAEAEA] shadow-[0_20px_50px_-14px_rgba(31,36,43,0.18)] p-3 sm:p-4 text-left space-y-4">
            <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-2.5">
              {/* 1. Pretensão Custom Dropdown */}
              <div ref={purposeMenuRef} className="relative lg:w-[190px] shrink-0">
                <button
                  type="button"
                  aria-haspopup="listbox"
                  aria-expanded={purposeMenuOpen}
                  onClick={() => {
                    setPurposeMenuOpen((o) => !o);
                    setTypeMenuOpen(false);
                  }}
                  className={`w-full h-[54px] px-4 rounded-xl border bg-white flex items-center justify-between gap-2 text-left transition-colors cursor-pointer ${
                    purposeMenuOpen
                      ? 'border-[#1F242B]'
                      : 'border-[#E5E7EB] hover:border-[#BB141A]/60'
                  }`}
                >
                  <span className="min-w-0">
                    <span className="block text-[11px] leading-tight text-[#6B7280]">
                      Pretensão
                    </span>
                    <span className="block text-sm font-semibold text-[#1F242B] truncate">
                      {activePurposeLabel}
                    </span>
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#404040] shrink-0 transition-transform ${
                      purposeMenuOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {purposeMenuOpen && (
                  <div
                    role="listbox"
                    className="absolute left-0 top-[calc(100%+8px)] w-full min-w-[220px] rounded-2xl bg-white border border-[#EAEAEA] shadow-[0_18px_40px_-12px_rgba(0,0,0,0.2)] py-2 z-50"
                  >
                    {siteMenus.searchPurposes.map((item) => {
                      const active = filterPurpose === item.mode;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          role="option"
                          aria-selected={active}
                          onClick={() => {
                            setFilterPurpose(item.mode);
                            setPurposeMenuOpen(false);
                            if (item.mode === 'codigo') {
                              window.setTimeout(() => searchInputRef.current?.focus(), 60);
                            }
                          }}
                          className={`w-full px-4 py-2.5 text-left text-sm transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#E5E7EB]/85 font-semibold text-[#1F242B]'
                              : 'text-[#404040] hover:bg-[#F7F8FA] hover:text-[#1F242B]'
                          }`}
                        >
                          {item.label}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* 2. Tipo imóvel Multi-Select Checkbox Dropdown */}
              <div ref={typeMenuRef} className="relative lg:w-[215px] shrink-0">
                <button
                  type="button"
                  aria-haspopup="dialog"
                  aria-expanded={typeMenuOpen}
                  onClick={() => {
                    setTypeMenuOpen((o) => !o);
                    setPurposeMenuOpen(false);
                  }}
                  className={`w-full h-[54px] px-4 rounded-xl border bg-white flex items-center justify-between gap-2 text-left transition-colors cursor-pointer ${
                    typeMenuOpen
                      ? 'border-[#1F242B]'
                      : 'border-[#E5E7EB] hover:border-[#BB141A]/60'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Building2 className="w-4 h-4 text-[#404040] shrink-0" />
                    <span className="text-sm font-medium text-[#1F242B] truncate">
                      {activeTypeSummary}
                    </span>
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#404040] shrink-0 transition-transform ${
                      typeMenuOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {typeMenuOpen && (
                  <div className="absolute left-0 top-[calc(100%+8px)] w-full min-w-[270px] sm:w-[290px] max-h-[340px] overflow-y-auto rounded-2xl bg-white border border-[#EAEAEA] shadow-[0_18px_40px_-12px_rgba(0,0,0,0.2)] p-3.5 z-50 space-y-2.5">
                    {/* Master "Todos os imóveis" checkbox row */}
                    <button
                      type="button"
                      onClick={() => setSelectedTypes([])}
                      className="w-full flex items-center gap-3 py-1 text-left cursor-pointer group"
                    >
                      <span
                        className={`w-5 h-5 rounded-md flex items-center justify-center border transition-colors shrink-0 ${
                          selectedTypes.length === 0
                            ? 'bg-[#BB141A] border-[#BB141A] text-white'
                            : 'bg-white border-[#D1D5DB] group-hover:border-[#BB141A]'
                        }`}
                      >
                        {selectedTypes.length === 0 && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                      </span>
                      <span className="text-sm font-medium text-[#1F242B]">Todos os imóveis</span>
                    </button>

                    {groupedPropertyTypes.map((group) => (
                      <div key={group.category} className="pt-2 border-t border-[#F0F0F0] space-y-2">
                        <p className="text-sm font-medium text-[#6B7280]">{group.category}</p>
                        <div className="space-y-1.5">
                          {group.items.map((typeOption) => {
                            const normalized = typeOption.value.toLowerCase();
                            const checked = selectedTypes.includes(normalized);
                            return (
                              <button
                                key={typeOption.id}
                                type="button"
                                onClick={() => togglePropertyTypeSelection(typeOption.value)}
                                className="w-full flex items-center gap-3 py-1 text-left cursor-pointer group"
                              >
                                <span
                                  className={`w-5 h-5 rounded-md flex items-center justify-center border transition-colors shrink-0 ${
                                    checked
                                      ? 'bg-[#BB141A] border-[#BB141A] text-white'
                                      : 'bg-white border-[#D1D5DB] group-hover:border-[#BB141A]'
                                  }`}
                                >
                                  {checked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                                </span>
                                <span className="text-sm text-[#404040] group-hover:text-[#1F242B]">
                                  {typeOption.label}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 3. Free-text Search Input */}
              <div className="relative flex-1 min-w-0">
                <Search className="w-4 h-4 text-[#404040] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleHeroSearchSubmit();
                  }}
                  placeholder={
                    filterPurpose === 'codigo'
                      ? 'Digite o código do imóvel...'
                      : 'Digite condomínio, região, bairro ou cidade'
                  }
                  className="w-full h-[54px] pl-10 pr-4 rounded-xl bg-white border border-[#E5E7EB] text-sm text-[#1F242B] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#BB141A]"
                />
              </div>

              {/* 4. Mais filtros + 5. Encontrar imóvel CTA */}
              <div className="flex items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setFiltersExpanded((f) => !f)}
                  className={`inline-flex items-center justify-center gap-2 px-4 h-[54px] rounded-xl border text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    filtersExpanded
                      ? 'border-[#BB141A] bg-[#F7F8FA] text-[#BB141A]'
                      : 'border-[#E5E7EB] bg-white text-[#1F242B] hover:border-[#BB141A] hover:text-[#BB141A]'
                  }`}
                >
                  <span>Mais filtros</span>
                  <SlidersHorizontal className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={handleHeroSearchSubmit}
                  className="flex-1 lg:flex-initial inline-flex items-center justify-center px-6 h-[54px] rounded-xl bg-[#BB141A] text-white text-sm font-semibold hover:bg-[#991015] transition-colors cursor-pointer whitespace-nowrap shadow-xs"
                >
                  Encontrar imóvel
                </button>
              </div>
            </div>

            {/* Expandable Advanced Search Filters */}
            {filtersExpanded && (
              <div className="pt-4 border-t border-[#EAEAEA] space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <select
                    aria-label="Cidade"
                    value={filterCity}
                    onChange={(e) => setFilterCity(e.target.value)}
                    className="min-h-[42px] px-3.5 rounded-xl bg-[#F7F8FA] border border-[#EAEAEA] text-sm text-[#1F242B]"
                  >
                    <option value="todas">Todas as cidades</option>
                    {availableCities.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>

                  <select
                    aria-label="Bairro"
                    value={filterNeighborhood}
                    onChange={(e) => setFilterNeighborhood(e.target.value)}
                    className="min-h-[42px] px-3.5 rounded-xl bg-[#F7F8FA] border border-[#EAEAEA] text-sm text-[#1F242B]"
                  >
                    <option value="todos">Todos os bairros</option>
                    {availableNeighborhoods.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>

                  <select
                    aria-label="Quartos mínimos"
                    value={filterBedrooms}
                    onChange={(e) => setFilterBedrooms(e.target.value)}
                    className="min-h-[42px] px-3.5 rounded-xl bg-[#F7F8FA] border border-[#EAEAEA] text-sm text-[#1F242B]"
                  >
                    <option value="0">Quartos (qualquer)</option>
                    <option value="1">1+ quartos</option>
                    <option value="2">2+ quartos</option>
                    <option value="3">3+ quartos</option>
                    <option value="4">4+ quartos</option>
                  </select>

                  <select
                    aria-label="Suítes mínimas"
                    value={filterSuites}
                    onChange={(e) => setFilterSuites(e.target.value)}
                    className="min-h-[42px] px-3.5 rounded-xl bg-[#F7F8FA] border border-[#EAEAEA] text-sm text-[#1F242B]"
                  >
                    <option value="0">Suítes (qualquer)</option>
                    <option value="1">1+ suítes</option>
                    <option value="2">2+ suítes</option>
                    <option value="3">3+ suítes</option>
                  </select>

                  <select
                    aria-label="Vagas mínimas"
                    value={filterParking}
                    onChange={(e) => setFilterParking(e.target.value)}
                    className="min-h-[42px] px-3.5 rounded-xl bg-[#F7F8FA] border border-[#EAEAEA] text-sm text-[#1F242B]"
                  >
                    <option value="0">Vagas (qualquer)</option>
                    <option value="1">1+ vagas</option>
                    <option value="2">2+ vagas</option>
                    <option value="3">3+ vagas</option>
                  </select>

                  <input
                    type="text"
                    inputMode="decimal"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    placeholder="Valor máximo (ex.: 690.000,00)"
                    className="min-h-[42px] px-3.5 rounded-xl bg-[#F7F8FA] border border-[#EAEAEA] text-sm text-[#1F242B] tabular-nums"
                  />

                  <select
                    aria-label="Ordenar resultados"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                    className="min-h-[42px] px-3.5 rounded-xl bg-[#F7F8FA] border border-[#EAEAEA] text-sm text-[#1F242B]"
                  >
                    <option value="ordem">Ordem destacada</option>
                    <option value="preco-asc">Menor valor</option>
                    <option value="preco-desc">Maior valor</option>
                    <option value="area-desc">Maior área</option>
                    <option value="recentes">Mais recentes</option>
                  </select>

                  {hasFiltersActive && (
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="inline-flex items-center justify-center gap-1.5 px-4 min-h-[42px] rounded-full border border-[#EAEAEA] bg-white text-xs font-semibold text-[#404040] hover:border-[#BB141A] hover:text-[#BB141A] cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                      Limpar filtros
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Centered Editable Shortcut Buttons below the Search Bar (Pecini pattern) */}
          {siteMenus.searchShortcuts.length > 0 && (
            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
              {siteMenus.searchShortcuts.map((shortcut) => (
                <button
                  key={shortcut.id}
                  type="button"
                  onClick={() => handleShortcutClick(shortcut)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white/95 hover:bg-white border border-[#EAEAEA] shadow-xs text-xs sm:text-sm font-medium text-[#1F242B] hover:text-[#BB141A] hover:border-[#BB141A]/40 transition-colors cursor-pointer"
                >
                  <span>{shortcut.label}</span>
                  {shortcut.actionType !== 'codigo' && (
                    <ArrowUpRight className="w-3.5 h-3.5 text-[#6B7280]" />
                  )}
                </button>
              ))}
            </div>
          )}

          <div className="pt-1 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-[#404040]">
            <span>
              <strong className="text-[#1F242B]">{config.nomeCorretor}</strong> · Corretor Titular
            </span>
            <span aria-hidden="true">·</span>
            <span>CRECI {creciLabel}</span>
            <span aria-hidden="true">·</span>
            <span>Seu sonho, nosso compromisso</span>
            {!activeHeroVideo && heroSlides.length > 1 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <button
                    type="button"
                    aria-label="Foto anterior"
                    onClick={() =>
                      setActiveSlideIndex(
                        (prev) => (prev - 1 + heroSlides.length) % heroSlides.length
                      )
                    }
                    className="w-6 h-6 rounded-full border border-[#EAEAEA] bg-white flex items-center justify-center hover:border-[#BB141A] hover:text-[#BB141A] cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Próxima foto"
                    onClick={() =>
                      setActiveSlideIndex((prev) => (prev + 1) % heroSlides.length)
                    }
                    className="w-6 h-6 rounded-full border border-[#EAEAEA] bg-white flex items-center justify-center hover:border-[#BB141A] hover:text-[#BB141A] cursor-pointer"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </span>
              </>
            )}
          </div>
        </div>
      </section>

      {/* CLEAN PECINI INFORMATION MARQUEE */}
      <div
        aria-hidden="true"
        className="border-b border-[#EAEAEA] bg-[#F7F8FA] overflow-hidden py-3 select-none"
      >
        <div className="flex whitespace-nowrap animate-marquee text-[11px] font-semibold uppercase tracking-[0.22em] text-[#6B7280]">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center gap-8 pr-8">
              <span className="text-[#1F242B]">{siteName}</span>
              <span className="text-[#BB141A]">·</span>
              <span>{config.nomeCorretor}</span>
              <span className="text-[#BD975A]">·</span>
              <span className="text-[#1F242B]">CRECI {creciLabel}</span>
              <span className="text-[#BB141A]">·</span>
              <span>Seu Sonho, Nosso Compromisso</span>
              <span className="text-[#BD975A]">·</span>
              <span>Atendimento Reservado Direto</span>
              <span className="text-[#BB141A]">·</span>
            </div>
          ))}
        </div>
      </div>

      {/* 2. DESTAQUES EM CARROSSEL (PECINI SHOWCASE VISUAL CARDS — QUANDO HOUVER DESTAQUE) */}
      {featuredItems.length > 0 && (
        <section
          id="destaques"
          className="py-16 sm:py-20 px-4 sm:px-8 bg-[#F7F8FA] border-b border-[#EAEAEA]"
        >
          <div className="max-w-[1320px] mx-auto space-y-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#BB141A]">
                  Seleção Especial {siteName}
                </p>
                <h2 className="mt-1.5 font-display font-bold text-3xl sm:text-4xl text-[#1F242B]">
                  Imóveis em Destaque
                </h2>
              </div>
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#6B7280] tabular-nums">
                {featuredItems.length} {featuredItems.length === 1 ? 'destaque' : 'destaques'}
              </span>
            </div>

            <div className="flex gap-6 overflow-x-auto snap-x snap-mandatory pb-3">
              {featuredItems.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.url)}
                  className="luxury-card snap-start shrink-0 w-[84vw] sm:w-[370px] lg:w-[400px] rounded-2xl overflow-hidden text-left group bg-white border border-[#EAEAEA] hover:border-[#BB141A]/50 cursor-pointer"
                >
                  <div className="relative aspect-[16/11] overflow-hidden bg-[#EAEAEA]">
                    {item.cover ? (
                      <img
                        src={item.cover}
                        alt={item.title}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center font-display font-bold text-3xl text-[#6B7280]">
                        {String(idx + 1).padStart(2, '0')}
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#1F242B]/80 via-transparent to-transparent" />
                    <span className="absolute top-3 left-3 rounded-md bg-[#BB141A] text-white px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.1em]">
                      Destaque
                    </span>
                    <div className="absolute bottom-3 left-4 right-4 text-white">
                      <p className="text-[11px] opacity-90 truncate">{item.subtitle}</p>
                      <p className="font-display font-bold text-lg truncate">{item.title}</p>
                      <p className="font-display font-bold text-base text-[#FDE08D] tabular-nums">
                        {item.price}
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 3. VITRINE DE IMÓVEIS COM ABAS POR CATEGORIA (MODELO PECINI) */}
      <section id="portfolio" className="py-16 sm:py-24 px-4 sm:px-8 bg-white border-b border-[#EAEAEA]">
        <div className="max-w-[1320px] mx-auto space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#EAEAEA] pb-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#BB141A]">
                Portfólio {siteName}
              </p>
              <h2 className="mt-1.5 font-display font-bold text-3xl sm:text-4xl text-[#1F242B]">
                Acervo de Imóveis
              </h2>
            </div>

            {publishedProperties.length > 0 && (
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-xs text-[#6B7280] tabular-nums">
                  {filteredProperties.length}{' '}
                  {filteredProperties.length === 1 ? 'imóvel exibido' : 'imóveis exibidos'}
                </span>
                {hasFiltersActive && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-[#EAEAEA] bg-[#F7F8FA] text-xs font-semibold text-[#1F242B] hover:border-[#BB141A] hover:text-[#BB141A] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                    Limpar filtros
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Pecini Horizontal Category Tabs (Synced with Editable Property Types) */}
          {publishedProperties.length > 0 && (
            <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-[#EAEAEA]">
              <button
                type="button"
                onClick={() => setSelectedTypes([])}
                className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  selectedTypes.length === 0
                    ? 'bg-[#BB141A] text-white'
                    : 'bg-[#F7F8FA] text-[#404040] hover:text-[#BB141A]'
                }`}
              >
                Todos os imóveis
              </button>
              {siteMenus.searchPropertyTypes.map((cat) => {
                const val = cat.value.toLowerCase();
                const active = selectedTypes.includes(val);
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => togglePropertyTypeSelection(cat.value)}
                    className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#BB141A] text-white'
                        : 'bg-[#F7F8FA] text-[#404040] hover:text-[#BB141A]'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          )}

          {publishedProperties.length === 0 ? (
            <div className="rounded-2xl bg-[#F7F8FA] border border-[#EAEAEA] p-8 sm:p-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-8 space-y-3">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#BB141A]">
                  Atendimento Privado · CRECI {creciLabel}
                </p>
                <h3 className="font-display font-bold text-2xl sm:text-4xl text-[#1F242B] text-balance">
                  Novas propriedades estão em preparação para exibição pública.
                </h3>
                <p className="text-sm sm:text-base text-[#6B7280] max-w-xl leading-relaxed">
                  Compartilhe diretamente com {config.nomeCorretor} o perfil de imóvel desejado
                  para receber atendimento sob medida e opções fora do catálogo público.
                </p>
              </div>
              <div className="lg:col-span-4 flex flex-wrap lg:justify-end gap-3">
                {waGeneral && (
                  <a
                    href={waGeneral}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      trackAnalyticsEvent('whatsapp_click', 'empty_portfolio', 'portfolio')
                    }
                    className="inline-flex items-center px-6 min-h-[46px] rounded-full bg-[#BB141A] text-white text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#991015] transition-colors whitespace-nowrap"
                  >
                    Falar no WhatsApp
                  </a>
                )}
                <button
                  type="button"
                  onClick={() =>
                    document.getElementById('atendimento')?.scrollIntoView({ behavior: 'smooth' })
                  }
                  className="inline-flex items-center px-6 min-h-[46px] rounded-full border border-[#EAEAEA] bg-white text-xs font-semibold uppercase tracking-[0.14em] text-[#1F242B] hover:border-[#BB141A] hover:text-[#BB141A] cursor-pointer whitespace-nowrap"
                >
                  Solicitar busca
                </button>
              </div>
            </div>
          ) : filteredProperties.length === 0 ? (
            <div className="rounded-2xl bg-[#F7F8FA] border border-[#EAEAEA] p-10 text-center space-y-4">
              <h3 className="font-display font-bold text-2xl sm:text-3xl text-[#1F242B]">
                Nenhum imóvel encontrado com estes critérios.
              </h3>
              <p className="text-sm text-[#6B7280]">
                Ajuste os filtros aplicados para visualizar outras opções disponíveis.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="px-7 min-h-[44px] rounded-full bg-[#BB141A] text-white text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#991015] cursor-pointer"
              >
                Limpar filtros
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProperties.map((item) => (
                <PropertyCard
                  key={item.id}
                  property={item}
                  config={config}
                  onOpen={(slug) => onNavigate(`/imovel/${slug}`)}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. BLOCO INSTITUCIONAL EM 3 COLUNAS (PECINI WIDGET-BLOCK) + ASSESSORIA EM 4 PILARES */}
      <section
        id="assessoria"
        className="py-16 sm:py-24 px-4 sm:px-8 bg-[#F7F8FA] border-b border-[#EAEAEA]"
      >
        <div className="max-w-[1320px] mx-auto space-y-16">
          {/* 3-Card Showcase Strip matching Pecini widget-block */}
          <div className="space-y-8">
            <div className="text-center max-w-2xl mx-auto space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#BB141A]">
                {siteName} · CRECI {creciLabel}
              </p>
              <h2 className="font-display font-bold text-3xl sm:text-4xl text-[#1F242B] text-balance">
                Assessoria Imobiliária Sob Medida
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="luxury-card rounded-2xl bg-white border border-[#EAEAEA] p-8 text-center flex flex-col justify-between gap-6">
                <div className="space-y-3">
                  <div className="w-12 h-12 rounded-full bg-[#BB141A]/10 text-[#BB141A] mx-auto flex items-center justify-center">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <h3 className="font-display font-bold text-xl text-[#1F242B]">
                    Visão & Seleção
                  </h3>
                  <p className="text-sm text-[#6B7280] leading-relaxed">{manifestoText}</p>
                </div>
                <div>
                  <button
                    type="button"
                    onClick={scrollToPortfolio}
                    className="inline-flex items-center justify-center px-6 min-h-[42px] rounded-full border border-[#EAEAEA] bg-[#F7F8FA] text-xs font-semibold uppercase tracking-[0.12em] text-[#1F242B] hover:border-[#BB141A] hover:text-[#BB141A] transition-colors cursor-pointer"
                  >
                    Explorar Portfólio
                  </button>
                </div>
              </div>

              <div className="luxury-card rounded-2xl bg-white border border-[#EAEAEA] p-8 text-center flex flex-col justify-between gap-6">
                <div className="space-y-3">
                  <div className="w-12 h-12 rounded-full bg-[#BB141A]/10 text-[#BB141A] mx-auto flex items-center justify-center">
                    <Camera className="w-5 h-5" />
                  </div>
                  <h3 className="font-display font-bold text-xl text-[#1F242B]">
                    Mídia Real e Transparência
                  </h3>
                  <p className="text-sm text-[#6B7280] leading-relaxed">
                    Vídeos reais em alta definição, fotografia detalhada e informações objetivas antes
                    mesmo da visita presencial.
                  </p>
                </div>
                <div>
                  {waGeneral ? (
                    <a
                      href={waGeneral}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() =>
                        trackAnalyticsEvent('whatsapp_click', 'block_midia', 'assessoria')
                      }
                      className="inline-flex items-center justify-center px-6 min-h-[42px] rounded-full bg-[#BB141A] text-white text-xs font-semibold uppercase tracking-[0.12em] hover:bg-[#991015] transition-colors"
                    >
                      Falar no WhatsApp
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        document
                          .getElementById('atendimento')
                          ?.scrollIntoView({ behavior: 'smooth' })
                      }
                      className="inline-flex items-center justify-center px-6 min-h-[42px] rounded-full bg-[#BB141A] text-white text-xs font-semibold uppercase tracking-[0.12em] cursor-pointer"
                    >
                      Falar Conosco
                    </button>
                  )}
                </div>
              </div>

              <div className="luxury-card rounded-2xl bg-white border border-[#EAEAEA] p-8 text-center flex flex-col justify-between gap-6">
                <div className="space-y-3">
                  <div className="w-12 h-12 rounded-full bg-[#BB141A]/10 text-[#BB141A] mx-auto flex items-center justify-center">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <h3 className="font-display font-bold text-xl text-[#1F242B]">
                    Atendimento Reservado
                  </h3>
                  <p className="text-sm text-[#6B7280] leading-relaxed">
                    Interlocução pessoal com {config.nomeCorretor} (CRECI {creciLabel}), visitas com
                    discrição e segurança documental até a escritura.
                  </p>
                </div>
                <div>
                  <button
                    type="button"
                    onClick={() =>
                      document.getElementById('atendimento')?.scrollIntoView({ behavior: 'smooth' })
                    }
                    className="inline-flex items-center justify-center px-6 min-h-[42px] rounded-full border border-[#EAEAEA] bg-[#F7F8FA] text-xs font-semibold uppercase tracking-[0.12em] text-[#1F242B] hover:border-[#BB141A] hover:text-[#BB141A] transition-colors cursor-pointer"
                  >
                    Agendar Visita
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* 4-Pillar Strip preserving exact pillar texts */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 rounded-2xl overflow-hidden border border-[#EAEAEA] bg-white divide-y md:divide-y-0 md:divide-x divide-[#EAEAEA]">
            {[
              {
                num: '01',
                title: 'Seleção Arquitetônica',
                desc: 'Seleção criteriosa de imóveis alinhados ao perfil de moradia, localização e liquidez patrimonial.',
              },
              {
                num: '02',
                title: 'Mídia Real e Transparência',
                desc: 'Vídeos reais em alta definição, fotografia detalhada e informações objetivas antes da visita.',
              },
              {
                num: '03',
                title: 'Negociação Direta',
                desc: `Interlocução pessoal com ${config.nomeCorretor} (CRECI ${creciLabel}) da análise inicial à proposta.`,
              },
              {
                num: '04',
                title: 'Discrição e Segurança',
                desc: 'Agendamentos reservados e acompanhamento completo na conferência documental até a assinatura.',
              },
            ].map((pillar) => (
              <div key={pillar.num} className="p-7 space-y-3">
                <span className="font-display font-bold text-2xl text-[#BB141A] tabular-nums block">
                  {pillar.num}
                </span>
                <h3 className="font-display font-bold text-lg text-[#1F242B] leading-snug">
                  {pillar.title}
                </h3>
                <p className="text-sm text-[#6B7280] leading-relaxed">{pillar.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. EMPREENDIMENTOS PUBLICADOS */}
      <section
        id="empreendimentos"
        className="py-16 sm:py-24 px-4 sm:px-8 bg-white border-b border-[#EAEAEA]"
      >
        <div className="max-w-[1320px] mx-auto space-y-10">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#EAEAEA] pb-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#BB141A]">
                Lançamentos e Projetos
              </p>
              <h2 className="mt-1.5 font-display font-bold text-3xl sm:text-4xl text-[#1F242B]">
                Empreendimentos
              </h2>
            </div>
          </div>

          {publishedDevelopments.length === 0 ? (
            <div className="p-8 sm:p-10 rounded-2xl border border-[#EAEAEA] bg-[#F7F8FA] flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div className="space-y-1.5">
                <p className="font-display font-bold text-2xl text-[#1F242B]">
                  Empreendimentos em preparação
                </p>
                <p className="text-sm text-[#6B7280]">
                  Os lançamentos e condomínios selecionados aparecerão aqui assim que forem
                  publicados.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  document.getElementById('atendimento')?.scrollIntoView({ behavior: 'smooth' })
                }
                className="px-6 min-h-[44px] rounded-full bg-[#BB141A] text-white text-xs font-semibold uppercase tracking-[0.14em] whitespace-nowrap cursor-pointer hover:bg-[#991015] transition-colors"
              >
                Receber novidades
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {publishedDevelopments.map((dev) => {
                const cover =
                  (dev.fotos?.find((f) => f.capa) || dev.fotos?.[0])?.publicaUrl ||
                  dev.fotos?.[0]?.originalUrl ||
                  '';
                return (
                  <article
                    key={dev.id}
                    className="luxury-card group rounded-2xl overflow-hidden bg-white border border-[#EAEAEA] hover:border-[#BB141A]/50 flex flex-col shadow-xs"
                  >
                    <button
                      type="button"
                      onClick={() => onNavigate(`/empreendimento/${dev.slug}`)}
                      className="relative aspect-[16/10] w-full overflow-hidden bg-[#F7F8FA] cursor-pointer"
                    >
                      {cover ? (
                        <img
                          src={cover}
                          alt={dev.nome}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center font-display font-bold text-3xl text-[#6B7280]">
                          {dev.nome}
                        </div>
                      )}
                      <span className="absolute top-3 left-3 px-3 py-1 rounded-md bg-[#1F242B]/85 text-white text-[11px] font-semibold uppercase tracking-[0.12em]">
                        {dev.statusObra === 'lancamento'
                          ? 'Lançamento'
                          : dev.statusObra === 'em_obras'
                            ? 'Em obras'
                            : 'Pronto'}
                      </span>
                    </button>
                    <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                      <div>
                        <p className="text-xs font-semibold text-[#6B7280]">
                          {[dev.bairro, dev.cidade].filter(Boolean).join(', ') || 'Empreendimento'}
                        </p>
                        <h3 className="mt-1 font-display font-bold text-2xl text-[#1F242B]">
                          {dev.nome}
                        </h3>
                        {dev.entregaPrevista && (
                          <p className="mt-1 text-xs text-[#6B7280]">
                            Previsão de entrega: {dev.entregaPrevista}
                          </p>
                        )}
                      </div>
                      <div className="pt-4 border-t border-[#EAEAEA] flex items-center justify-between gap-4">
                        <span className="font-display font-bold text-xl text-[#BB141A] tabular-nums">
                          {dev.precoAPartir && !dev.sobConsulta
                            ? `A partir de ${formatBRL(dev.precoAPartir)}`
                            : 'Sob consulta'}
                        </span>
                        <button
                          type="button"
                          onClick={() => onNavigate(`/empreendimento/${dev.slug}`)}
                          className="inline-flex items-center gap-1.5 px-5 min-h-[40px] rounded-full border border-[#EAEAEA] bg-[#F7F8FA] text-xs font-semibold text-[#1F242B] cursor-pointer hover:border-[#BB141A] hover:text-[#BB141A] transition-colors"
                        >
                          Conhecer projeto
                          <ArrowUpRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* 6. IMÓVEL ASSINATURA (SOMENTE COM DESTAQUE COM MÍDIA REAL) */}
      {signatureProperty && (
        <section className="py-16 sm:py-24 px-4 sm:px-8 bg-[#F7F8FA] border-b border-[#EAEAEA]">
          <div className="max-w-[1320px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center bg-white rounded-2xl border border-[#EAEAEA] p-6 sm:p-10 shadow-xs">
            <div className="lg:col-span-7 aspect-[16/10] rounded-xl overflow-hidden bg-[#F7F8FA]">
              <img
                src={
                  (signatureProperty.fotos.find((f) => f.capa) || signatureProperty.fotos[0])
                    .publicaUrl || signatureProperty.fotos[0].originalUrl
                }
                alt={signatureProperty.titulo}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="lg:col-span-5 space-y-5">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#BB141A]">
                Imóvel Assinatura · {siteName}
              </p>
              <h2 className="font-display font-bold text-3xl sm:text-4xl text-[#1F242B] leading-tight text-balance">
                {signatureProperty.titulo}
              </h2>
              <p className="font-display font-bold text-2xl sm:text-3xl text-[#BB141A] tabular-nums">
                {formatBRL(signatureProperty.preco, signatureProperty.sobConsulta)}
              </p>
              {signatureProperty.descricao && (
                <p className="text-sm text-[#6B7280] line-clamp-4 leading-relaxed">
                  {signatureProperty.descricao}
                </p>
              )}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate(`/imovel/${signatureProperty.slug}`)}
                  className="px-7 min-h-[46px] rounded-full bg-[#BB141A] text-white text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#991015] transition-colors cursor-pointer"
                >
                  Abrir ficha completa
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 7. EXPLORE POR BAIRRO, CIDADE E TIPO (MODELO TAGCLOUD PECINI + BAIRROS) */}
      {publishedProperties.length > 0 && (
        <section className="py-16 sm:py-24 px-4 sm:px-8 bg-[#F7F8FA] border-b border-[#EAEAEA]">
          <div className="max-w-[1320px] mx-auto space-y-12">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#BB141A]">
                  Regiões em Carteira
                </p>
                <h2 className="mt-1.5 font-display font-bold text-3xl sm:text-4xl text-[#1F242B]">
                  Explore por localização e tipo
                </h2>
              </div>

              <div className="inline-flex items-center p-1 rounded-full bg-white border border-[#EAEAEA]">
                {[
                  { key: 'bairros', label: 'Bairros' },
                  { key: 'cidades', label: 'Cidades' },
                  { key: 'tipos', label: 'Tipos de imóvel' },
                ].map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setExploreTab(tab.key as typeof exploreTab)}
                    className={`px-4 py-2 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                      exploreTab === tab.key
                        ? 'bg-[#BB141A] text-white'
                        : 'text-[#404040] hover:text-[#BB141A]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Interactive Chip Explorer */}
            <div className="flex flex-wrap gap-3">
              {exploreTab === 'bairros' &&
                neighborhoods.map((nb) => (
                  <button
                    key={`${nb.bairro}-${nb.cidade}`}
                    type="button"
                    onClick={() => {
                      setFilterNeighborhood(nb.bairro);
                      setFiltersExpanded(true);
                      scrollToPortfolio();
                    }}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white border border-[#EAEAEA] text-xs font-semibold text-[#1F242B] hover:border-[#BB141A] hover:text-[#BB141A] transition-colors cursor-pointer"
                  >
                    <MapPin className="w-3.5 h-3.5 text-[#BB141A]" />
                    <span>{nb.bairro}</span>
                    <span className="text-[#6B7280] tabular-nums">({nb.count})</span>
                  </button>
                ))}

              {exploreTab === 'cidades' &&
                cityCounts.map((c) => (
                  <button
                    key={c.cidade}
                    type="button"
                    onClick={() => {
                      setFilterCity(c.cidade);
                      setFiltersExpanded(true);
                      scrollToPortfolio();
                    }}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white border border-[#EAEAEA] text-xs font-semibold text-[#1F242B] hover:border-[#BB141A] hover:text-[#BB141A] transition-colors cursor-pointer"
                  >
                    <span>{c.cidade}</span>
                    <span className="text-[#6B7280] tabular-nums">({c.count})</span>
                  </button>
                ))}

              {exploreTab === 'tipos' &&
                typeCounts.map((t) => (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => {
                      setSelectedTypes([t.key]);
                      scrollToPortfolio();
                    }}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white border border-[#EAEAEA] text-xs font-semibold text-[#1F242B] hover:border-[#BB141A] hover:text-[#BB141A] transition-colors cursor-pointer"
                  >
                    <span>{t.label}</span>
                    <span className="text-[#6B7280] tabular-nums">({t.count})</span>
                  </button>
                ))}
            </div>

            {neighborhoods.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {neighborhoods.map((nb, idx) => (
                  <button
                    key={`card-${nb.bairro}-${nb.cidade}`}
                    type="button"
                    onClick={() => {
                      setFilterNeighborhood(nb.bairro);
                      setFiltersExpanded(true);
                      scrollToPortfolio();
                    }}
                    className="luxury-card group rounded-2xl text-left bg-white border border-[#EAEAEA] hover:border-[#BB141A]/50 cursor-pointer overflow-hidden"
                  >
                    {nb.cover && (
                      <div className="aspect-[16/10] overflow-hidden bg-[#EAEAEA]">
                        <img
                          src={nb.cover}
                          alt={nb.bairro}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                      </div>
                    )}
                    <div className="p-5 flex items-end justify-between gap-4">
                      <div>
                        <span className="font-display font-bold text-lg text-[#BB141A] tabular-nums">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <h3 className="mt-0.5 font-display font-bold text-xl text-[#1F242B]">
                          {nb.bairro}
                        </h3>
                        {nb.cidade && <p className="text-xs text-[#6B7280]">{nb.cidade}</p>}
                      </div>
                      <span className="text-xs font-semibold text-[#6B7280] tabular-nums">
                        {nb.count} {nb.count === 1 ? 'imóvel' : 'imóveis'}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* 8. SOBRE A IMÓVEIS TOLINI & CORRETOR TITULAR */}
      <section id="sobre" className="py-16 sm:py-24 px-4 sm:px-8 bg-white border-b border-[#EAEAEA]">
        <div className="max-w-[1320px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div className="lg:col-span-5">
            <div className="rounded-2xl overflow-hidden border border-[#EAEAEA] bg-white shadow-sm">
              <div className="aspect-[699/800] w-full overflow-hidden bg-[#F7F8FA]">
                <img
                  src={
                    brokerPhotoError
                      ? BROKER_PORTRAIT_FALLBACK
                      : config.fotoCorretorUrl || DEFAULT_BROKER_PORTRAIT
                  }
                  alt={`${config.nomeCorretor} — ${siteName}`}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  onError={() => setBrokerPhotoError(true)}
                  className="w-full h-full object-cover object-top"
                />
              </div>
              <div className="px-5 py-4 bg-[#F7F8FA] border-t border-[#EAEAEA] flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#1F242B]">
                    {config.nomeCorretor}
                  </p>
                  <p className="text-[11px] text-[#6B7280]">{siteName} · Atendimento Direto</p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-[#BB141A] tabular-nums">
                  <Award className="w-3.5 h-3.5 text-[#BD975A]" />
                  CRECI {creciLabel}
                </span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-3 border-b border-[#EAEAEA] pb-6">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#BB141A]">
                Sobre o Corretor · {siteName}
              </p>
              <h2 className="font-display font-bold text-3xl sm:text-5xl leading-[1.08] text-[#1F242B] text-balance">
                {config.nomeCorretor}{' '}
                <span className="block sm:inline font-medium text-[#BD975A] text-2xl sm:text-3xl">
                  — Seu sonho, nosso compromisso
                </span>
              </h2>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#6B7280]">
                Corretor de Imóveis Titular <span aria-hidden="true">·</span>{' '}
                <strong className="text-[#1F242B]">CRECI {creciLabel}</strong>
                {config.cidadeRegioes ? ` · ${config.cidadeRegioes}` : ' · Rio Claro, SP e Região'}
              </p>
            </div>

            {config.bio ? (
              <div className="text-base text-[#1F242B] leading-relaxed max-w-2xl whitespace-pre-line">
                {config.bio}
              </div>
            ) : (
              <div className="space-y-4 text-base text-[#404040] leading-relaxed max-w-2xl">
                <p>
                  À frente da <strong className="text-[#1F242B] font-semibold">{siteName}</strong>,{' '}
                  <strong className="text-[#1F242B] font-semibold">{config.nomeCorretor}</strong>{' '}
                  (CRECI {creciLabel}) conduz cada negociação de forma pessoal, reservada e
                  transparente — unindo visão estratégica de mercado, olhar arquitetônico e atenção
                  genuína aos objetivos de cada família ou investidor.
                </p>
                <p>
                  Da seleção criteriosa de residências, condomínios fechados e investimentos
                  imobiliários em Rio Claro, SP e região à conferência documental minuciosa, cada
                  etapa é acompanhada diretamente pelo corretor responsável para garantir segurança
                  jurídica, discrição nas visitas e tranquilidade até a escritura.
                </p>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <div className="rounded-2xl border border-[#EAEAEA] bg-[#F7F8FA] p-4 space-y-1.5">
                <span className="font-display font-bold text-xl text-[#BB141A] tabular-nums">
                  01
                </span>
                <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-[#1F242B]">
                  Avaliação Presencial
                </h3>
                <p className="text-xs text-[#6B7280] leading-relaxed">
                  Avaliação real de planta, acabamento, localização e potencial de valorização antes
                  da apresentação.
                </p>
              </div>
              <div className="rounded-2xl border border-[#EAEAEA] bg-[#F7F8FA] p-4 space-y-1.5">
                <span className="font-display font-bold text-xl text-[#BB141A] tabular-nums">
                  02
                </span>
                <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-[#1F242B]">
                  Negociação Direta
                </h3>
                <p className="text-xs text-[#6B7280] leading-relaxed">
                  Interlocução clara e conduzida pessoalmente entre compradores e proprietários, sem
                  intermediários dispersos.
                </p>
              </div>
              <div className="rounded-2xl border border-[#EAEAEA] bg-[#F7F8FA] p-4 space-y-1.5">
                <span className="font-display font-bold text-xl text-[#BB141A] tabular-nums">
                  03
                </span>
                <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-[#1F242B]">
                  Segurança Documental
                </h3>
                <p className="text-xs text-[#6B7280] leading-relaxed">
                  Suporte atento na conferência de certidões, matrícula, contratos e trâmites
                  cartoriais completos.
                </p>
              </div>
            </div>

            {config.assinaturaUrl && (
              <div className="pt-1">
                <img
                  src={config.assinaturaUrl}
                  alt={`Assinatura de ${config.nomeCorretor}`}
                  referrerPolicy="no-referrer"
                  className="h-14 w-auto object-contain"
                />
              </div>
            )}

            <div className="pt-2 flex flex-wrap items-center gap-3.5">
              {waGeneral && (
                <a
                  href={waGeneral}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackAnalyticsEvent('whatsapp_click', 'sobre_corretor', 'sobre')}
                  className="inline-flex items-center gap-2 px-7 min-h-[46px] rounded-full bg-[#BB141A] text-white text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#991015] transition-colors whitespace-nowrap shadow-xs"
                >
                  <MessageCircle className="w-4 h-4" />
                  Falar com {config.nomeCorretor.split(' ')[0]}
                </a>
              )}
              <button
                type="button"
                onClick={() =>
                  document.getElementById('atendimento')?.scrollIntoView({ behavior: 'smooth' })
                }
                className="inline-flex items-center px-6 min-h-[46px] rounded-full border border-[#EAEAEA] bg-[#F7F8FA] text-xs font-semibold uppercase tracking-[0.14em] text-[#1F242B] hover:border-[#BB141A] hover:text-[#BB141A] transition-colors whitespace-nowrap cursor-pointer"
              >
                Agendar atendimento privado
              </button>
            </div>

            <div className="pt-4 border-t border-[#EAEAEA] flex flex-wrap gap-6 text-xs font-semibold text-[#404040]">
              {config.telefonePublico && (
                <a
                  href={`tel:${config.telefonePublico.replace(/\D/g, '')}`}
                  className="editorial-link py-1.5 hover:text-[#BB141A] tabular-nums"
                >
                  {config.telefonePublico}
                </a>
              )}
              {config.telefoneSecundario && (
                <a
                  href={`tel:${config.telefoneSecundario.replace(/\D/g, '')}`}
                  className="editorial-link py-1.5 hover:text-[#BB141A] tabular-nums"
                >
                  {config.telefoneSecundario}
                </a>
              )}
              {config.emailPublico && (
                <a
                  href={`mailto:${config.emailPublico}`}
                  className="editorial-link py-1.5 hover:text-[#BB141A]"
                >
                  {config.emailPublico}
                </a>
              )}
              {config.instagramUrl && (
                <a
                  href={config.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="editorial-link py-1.5 hover:text-[#BB141A]"
                >
                  Instagram {config.instagramHandle || ''}
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 9. DIFERENCIAIS E DEPOIMENTOS REAIS (SOMENTE QUANDO CADASTRADOS NO ADMIN) */}
      {(config.diferenciais?.length > 0 || config.depoimentos?.some((d) => d.autorizado)) && (
        <section className="py-16 sm:py-24 px-4 sm:px-8 bg-[#F7F8FA] border-b border-[#EAEAEA]">
          <div className="max-w-[1320px] mx-auto space-y-14">
            {config.diferenciais?.length > 0 && (
              <div className="space-y-8">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#BB141A]">
                    Diferenciais de Atendimento
                  </p>
                  <h2 className="mt-1.5 font-display font-bold text-3xl text-[#1F242B]">
                    Excelência em cada etapa
                  </h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {config.diferenciais.map((dif, idx) => (
                    <div
                      key={dif.id}
                      className="rounded-2xl p-6 border border-[#EAEAEA] bg-white space-y-3 shadow-xs"
                    >
                      <span className="font-display font-bold text-2xl text-[#BB141A] tabular-nums">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <h3 className="font-display font-bold text-xl text-[#1F242B]">
                        {dif.titulo}
                      </h3>
                      <p className="text-sm text-[#6B7280] leading-relaxed">{dif.descricao}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {config.depoimentos?.some((d) => d.autorizado) && (
              <div className="space-y-8 border-t border-[#EAEAEA] pt-12">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#BB141A]">
                  Depoimentos Autorizados
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {config.depoimentos
                    .filter((d) => d.autorizado)
                    .map((dep) => (
                      <blockquote
                        key={dep.id}
                        className="rounded-2xl p-8 border border-[#EAEAEA] bg-white space-y-4 shadow-xs"
                      >
                        <p className="font-display text-xl italic text-[#1F242B] leading-relaxed">
                          “{dep.depoimento}”
                        </p>
                        <footer className="text-xs font-semibold uppercase tracking-[0.14em] text-[#6B7280]">
                          {dep.nome}
                          {dep.contexto ? ` · ${dep.contexto}` : ''}
                        </footer>
                      </blockquote>
                    ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* LOCALIZAÇÃO DO ESCRITÓRIO (GOOGLE MAPS INTERATIVO) */}
      <OfficeLocationMap config={config} />

      {/* 10. VISITA PRIVADA EM 3 PASSOS + FORMULÁRIO DE CONTATO */}
      <section
        id="atendimento"
        className="py-16 sm:py-24 px-4 sm:px-8 bg-[#F7F8FA] border-b border-[#EAEAEA]"
      >
        <div className="max-w-[1320px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-5 space-y-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#BB141A]">
                Atendimento Reservado · CRECI {creciLabel}
              </p>
              <h2 className="mt-1.5 font-display font-bold text-3xl sm:text-4xl text-[#1F242B] text-balance">
                Visita privada em três passos
              </h2>
            </div>

            <ol className="space-y-5 border-t border-[#EAEAEA] pt-6">
              <li className="flex gap-4 border-b border-[#EAEAEA] pb-5">
                <span className="font-display font-bold text-2xl text-[#BB141A] tabular-nums">
                  01
                </span>
                <div>
                  <h3 className="font-display font-bold text-xl text-[#1F242B]">
                    Escolha o imóvel
                  </h3>
                  <p className="mt-1 text-sm text-[#6B7280]">
                    Analise o vídeo real, as fotos e as especificações diretamente no portfólio.
                  </p>
                </div>
              </li>
              <li className="flex gap-4 border-b border-[#EAEAEA] pb-5">
                <span className="font-display font-bold text-2xl text-[#BB141A] tabular-nums">
                  02
                </span>
                <div>
                  <h3 className="font-display font-bold text-xl text-[#1F242B]">
                    Fale com o corretor
                  </h3>
                  <p className="mt-1 text-sm text-[#6B7280]">
                    Alinhe perfil, condições e disponibilidade diretamente com {config.nomeCorretor}.
                  </p>
                </div>
              </li>
              <li className="flex gap-4 pb-2">
                <span className="font-display font-bold text-2xl text-[#BB141A] tabular-nums">
                  03
                </span>
                <div>
                  <h3 className="font-display font-bold text-xl text-[#1F242B]">
                    Visita agendada com discrição
                  </h3>
                  <p className="mt-1 text-sm text-[#6B7280]">
                    Atendimento presencial com horário reservado e acompanhamento integral.
                  </p>
                </div>
              </li>
            </ol>

            {waGeneral && (
              <div>
                <a
                  href={waGeneral}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackAnalyticsEvent('whatsapp_click', 'atendimento', 'section_10')
                  }
                  className="inline-flex items-center gap-2 px-7 min-h-[46px] rounded-full border border-[#1F242B] text-xs font-semibold uppercase tracking-[0.14em] text-[#1F242B] hover:bg-[#1F242B] hover:text-white transition-colors"
                >
                  Conversar pelo WhatsApp
                </a>
              </div>
            )}
          </div>

          <div className="lg:col-span-7">
            <LeadForm
              defaultInterest="visita"
              origem="home:atendimento"
              onOpenPrivacy={() => onNavigate('/privacidade')}
            />
          </div>
        </div>
      </section>

      {/* 11. CTA FINAL CLARO */}
      <section className="py-16 sm:py-24 px-4 sm:px-8 bg-white text-center">
        <div className="max-w-3xl mx-auto rounded-2xl border border-[#EAEAEA] bg-[#F7F8FA] p-8 sm:p-14 space-y-5">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#BB141A]">
            {siteName} · CRECI {creciLabel}
          </p>
          <h2 className="font-display font-bold text-3xl sm:text-5xl text-[#1F242B] text-balance leading-tight">
            Pronto para conversar sobre seu próximo imóvel?
          </h2>
          <div className="pt-3 flex flex-wrap justify-center gap-3.5">
            {waGeneral && (
              <a
                href={waGeneral}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackAnalyticsEvent('whatsapp_click', 'cta_final', 'cta_final')}
                className="inline-flex items-center px-7 min-h-[46px] rounded-full bg-[#BB141A] text-white text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#991015] transition-colors shadow-xs"
              >
                Iniciar conversa no WhatsApp
              </a>
            )}
            <button
              type="button"
              onClick={() =>
                document.getElementById('atendimento')?.scrollIntoView({ behavior: 'smooth' })
              }
              className="inline-flex items-center px-7 min-h-[46px] rounded-full border border-[#EAEAEA] bg-white text-xs font-semibold uppercase tracking-[0.14em] text-[#1F242B] hover:border-[#BB141A] hover:text-[#BB141A] cursor-pointer"
            >
              Enviar mensagem
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
