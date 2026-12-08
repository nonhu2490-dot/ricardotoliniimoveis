import { useEffect, useState } from 'react';
import { CalendarCheck2, Menu, X } from 'lucide-react';
import {
  createDefaultSiteMenusSettings,
  type BrokerConfig,
  type TopMenuItem,
} from '../types/realestate';

interface NavbarProps {
  config: BrokerConfig;
  onNavigate: (path: string) => void;
  onSelectPurpose: (purpose: string) => void;
  onVisitClick: () => void;
  hasDevelopments: boolean;
}

export function Navbar({
  config,
  onNavigate,
  onSelectPurpose,
  onVisitClick,
  hasDevelopments,
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const siteName = config.nomeComercial || 'Imóveis Tolini';
  const menus = config.siteMenus || createDefaultSiteMenusSettings();
  const visibleItems = (menus.topMenu || []).filter((item) => {
    if (!item.enabled) return false;
    if (
      item.id === 'nav-empreendimentos' &&
      item.actionType === 'secao' &&
      item.target === 'empreendimentos' &&
      !hasDevelopments
    ) {
      return true;
    }
    return true;
  });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToSection = (sectionId: string) => {
    setMobileOpen(false);
    const tryScroll = () => {
      const el =
        document.getElementById(sectionId) ||
        (sectionId === 'empreendimentos' ? document.getElementById('portfolio') : null);
      el?.scrollIntoView({ behavior: 'smooth' });
    };

    if (window.location.pathname !== '/') {
      onNavigate('/');
      window.setTimeout(tryScroll, 140);
      return;
    }
    tryScroll();
  };

  const handleItemClick = (item: TopMenuItem) => {
    setMobileOpen(false);
    if (item.actionType === 'finalidade') {
      onSelectPurpose(item.target || 'todos');
      return;
    }
    if (item.actionType === 'secao') {
      scrollToSection(item.target || 'portfolio');
      return;
    }
    const url = (item.target || '').trim();
    if (!url) return;
    if (url.startsWith('/')) {
      onNavigate(url);
      return;
    }
    if (/^https?:\/\//i.test(url)) {
      window.location.assign(url);
    }
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-30 transition-all duration-200 ${
        scrolled
          ? 'bg-white/97 backdrop-blur-md border-b border-[#EAEAEA] shadow-sm'
          : 'bg-white/95 backdrop-blur-md border-b border-[#EAEAEA]/80'
      }`}
    >
      <div className="max-w-[1320px] mx-auto px-4 sm:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-6">
        {/* Zone 1: Brand mark + Imóveis Tolini title */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="inline-flex items-center gap-3 shrink-0 focus-visible:outline-2 focus-visible:outline-[#BB141A]"
          aria-label={`${siteName} — Página inicial`}
        >
          <img
            src={config.logoUrl || '/assets/logo-imoveis-tolini.svg'}
            alt={siteName}
            referrerPolicy="no-referrer"
            className="h-9 sm:h-11 w-auto object-contain"
          />
          <span className="font-display font-bold text-base sm:text-lg tracking-tight text-[#1F242B] whitespace-nowrap">
            {siteName}
          </span>
        </a>

        {/* Zone 2: Editable navigation links */}
        <nav
          aria-label="Navegação principal"
          className="hidden lg:flex items-center gap-6 text-[13px] font-semibold text-[#404040]"
        >
          {visibleItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleItemClick(item)}
              className="editorial-link py-2 hover:text-[#BB141A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: Rounded Primary Action Button */}
        <div className="flex items-center gap-3 shrink-0">
          {menus.showVisitButton !== false && (
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onVisitClick();
              }}
              className="hidden sm:inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[42px] rounded-full bg-[#BB141A] text-white text-xs font-semibold uppercase tracking-[0.12em] hover:bg-[#991015] transition-colors shadow-xs whitespace-nowrap shrink-0 cursor-pointer"
            >
              <CalendarCheck2 className="w-3.5 h-3.5" />
              {menus.visitButtonLabel || 'Agendar Visita'}
            </button>
          )}
          <button
            type="button"
            aria-label={mobileOpen ? 'Fechar menu' : 'Abrir menu'}
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-full border border-[#EAEAEA] bg-white text-[#1F242B] cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-white border-b border-[#EAEAEA] px-5 py-5 flex flex-col gap-1 shadow-md">
          {visibleItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleItemClick(item)}
              className="text-left py-3 min-h-[44px] text-sm font-semibold border-b border-[#EAEAEA] text-[#1F242B]"
            >
              {item.label}
            </button>
          ))}
          {menus.showVisitButton !== false && (
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onVisitClick();
              }}
              className="mt-3 w-full py-3.5 min-h-[44px] rounded-full bg-[#BB141A] text-white text-xs font-semibold uppercase tracking-[0.14em] cursor-pointer"
            >
              {menus.visitButtonLabel || 'Agendar Visita'}
            </button>
          )}
        </div>
      )}
    </header>
  );
}
