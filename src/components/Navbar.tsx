import { useEffect, useState } from 'react';
import { CalendarCheck2, Menu, X } from 'lucide-react';
import type { BrokerConfig } from '../types/realestate';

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

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToSection = (sectionId: string) => {
    setMobileOpen(false);
    if (window.location.pathname !== '/') {
      onNavigate('/');
      window.setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
      return;
    }
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
  };

  const handlePurposeNav = (purpose: string) => {
    setMobileOpen(false);
    onSelectPurpose(purpose);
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

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Navegação principal"
          className="hidden lg:flex items-center gap-6 text-[13px] font-semibold text-[#404040]"
        >
          <button
            type="button"
            onClick={() => handlePurposeNav('venda')}
            className="editorial-link py-2 hover:text-[#BB141A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Comprar
          </button>
          <button
            type="button"
            onClick={() => handlePurposeNav('aluguel')}
            className="editorial-link py-2 hover:text-[#BB141A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Alugar
          </button>
          {hasDevelopments && (
            <button
              type="button"
              onClick={() => scrollToSection('empreendimentos')}
              className="editorial-link py-2 hover:text-[#BB141A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Empreendimentos
            </button>
          )}
          <button
            type="button"
            onClick={() => scrollToSection('assessoria')}
            className="editorial-link py-2 hover:text-[#BB141A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Assessoria
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('sobre')}
            className="editorial-link py-2 hover:text-[#BB141A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Sobre
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('atendimento')}
            className="editorial-link py-2 hover:text-[#BB141A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Atendimento
          </button>
        </nav>

        {/* Zone 3: Rounded Primary Action Button */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onVisitClick();
            }}
            className="hidden sm:inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[42px] rounded-full bg-[#BB141A] text-white text-xs font-semibold uppercase tracking-[0.12em] hover:bg-[#991015] transition-colors shadow-xs whitespace-nowrap shrink-0 cursor-pointer"
          >
            <CalendarCheck2 className="w-3.5 h-3.5" />
            Agendar Visita
          </button>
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
          <button
            type="button"
            onClick={() => handlePurposeNav('venda')}
            className="text-left py-3 min-h-[44px] text-sm font-semibold border-b border-[#EAEAEA] text-[#1F242B]"
          >
            Comprar
          </button>
          <button
            type="button"
            onClick={() => handlePurposeNav('aluguel')}
            className="text-left py-3 min-h-[44px] text-sm font-semibold border-b border-[#EAEAEA] text-[#1F242B]"
          >
            Alugar
          </button>
          {hasDevelopments && (
            <button
              type="button"
              onClick={() => scrollToSection('empreendimentos')}
              className="text-left py-3 min-h-[44px] text-sm font-semibold border-b border-[#EAEAEA] text-[#1F242B]"
            >
              Empreendimentos
            </button>
          )}
          <button
            type="button"
            onClick={() => scrollToSection('assessoria')}
            className="text-left py-3 min-h-[44px] text-sm font-semibold border-b border-[#EAEAEA] text-[#1F242B]"
          >
            Assessoria
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('sobre')}
            className="text-left py-3 min-h-[44px] text-sm font-semibold border-b border-[#EAEAEA] text-[#1F242B]"
          >
            Sobre
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('atendimento')}
            className="text-left py-3 min-h-[44px] text-sm font-semibold border-b border-[#EAEAEA] text-[#1F242B]"
          >
            Atendimento
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onVisitClick();
            }}
            className="mt-3 w-full py-3.5 min-h-[44px] rounded-full bg-[#BB141A] text-white text-xs font-semibold uppercase tracking-[0.14em] cursor-pointer"
          >
            Agendar Visita
          </button>
        </div>
      )}
    </header>
  );
}
