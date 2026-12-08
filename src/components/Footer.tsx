import { Lock, MapPin } from 'lucide-react';
import { buildWhatsAppLink, trackAnalyticsEvent } from '../lib/api';
import type { BrokerConfig } from '../types/realestate';

interface FooterProps {
  config: BrokerConfig;
  onNavigate: (path: string) => void;
  onSelectPurpose?: (purpose: string) => void;
}

export function Footer({ config, onNavigate, onSelectPurpose }: FooterProps) {
  const siteName = config.nomeComercial || 'Imóveis Tolini';
  const waUrl = buildWhatsAppLink(
    config,
    `Olá ${config.nomeCorretor}, gostaria de conversar com a ${siteName} sobre imóveis.`
  );

  const secondaryDigits = (config.telefoneSecundario || '').replace(/\D/g, '');
  const waSecondaryUrl =
    secondaryDigits.length >= 10
      ? `https://wa.me/${secondaryDigits.startsWith('55') ? secondaryDigits : `55${secondaryDigits}`}?text=${encodeURIComponent(`Olá ${config.nomeCorretor}, gostaria de conversar sobre imóveis.`)}`
      : null;

  return (
    <footer className="bg-white border-t border-[#EAEAEA] text-[#1F242B]">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-8 pt-14 pb-28 sm:pt-16 md:pb-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[#EAEAEA]">
          <div className="md:col-span-5 space-y-3.5">
            <div className="inline-flex items-center gap-3">
              <img
                src={config.logoUrl || '/assets/logo-imoveis-tolini.svg'}
                alt={siteName}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="h-14 sm:h-16 w-auto object-contain"
              />
              <div>
                <p className="font-display font-bold text-xl sm:text-2xl text-[#1F242B]">
                  {siteName}
                </p>
                <p className="text-xs font-semibold text-[#BB141A]">
                  Seu sonho, nosso compromisso
                </p>
              </div>
            </div>
            <p className="text-xs uppercase tracking-[0.14em] text-[#6B7280] font-semibold">
              {config.nomeCorretor} · Corretor de Imóveis
              {config.creci ? ` · CRECI ${config.creci}` : ''}
            </p>
            <p className="flex items-start gap-2 text-sm text-[#404040]">
              <MapPin className="w-4 h-4 text-[#BB141A] shrink-0 mt-0.5" />
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                  config.enderecoEscritorio?.trim() || 'Rua 8, 507, Centro, Rio Claro - SP'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#BB141A] transition-colors"
              >
                {config.enderecoEscritorio?.trim() || 'Rua 8, 507, Centro, Rio Claro - SP'}
              </a>
            </p>
            {config.cidadeRegioes && (
              <p className="text-sm text-[#6B7280]">{config.cidadeRegioes}</p>
            )}
          </div>

          <div className="md:col-span-4 space-y-3 text-sm">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6B7280] mb-3">
              Contato direto & WhatsApp
            </p>
            {config.telefonePublico && (
              <p className="flex flex-wrap items-center gap-2">
                <a
                  href={`tel:${config.telefonePublico.replace(/\D/g, '')}`}
                  className="font-medium text-[#1F242B] hover:text-[#BB141A] transition-colors tabular-nums"
                >
                  {config.telefonePublico}
                </a>
                {waUrl && (
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackAnalyticsEvent('whatsapp_click', 'footer_primary', 'footer')}
                    className="inline-flex items-center px-3.5 py-1 rounded-full border border-[#BB141A]/35 bg-[#F7F8FA] text-[11px] font-semibold uppercase tracking-[0.12em] text-[#BB141A] hover:bg-[#BB141A] hover:text-white transition-colors whitespace-nowrap"
                  >
                    WhatsApp
                  </a>
                )}
              </p>
            )}
            {config.telefoneSecundario && (
              <p className="flex flex-wrap items-center gap-2">
                <a
                  href={`tel:${secondaryDigits}`}
                  className="font-medium text-[#1F242B] hover:text-[#BB141A] transition-colors tabular-nums"
                >
                  {config.telefoneSecundario}
                </a>
                {waSecondaryUrl && (
                  <a
                    href={waSecondaryUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      trackAnalyticsEvent('whatsapp_click', 'footer_secondary', 'footer')
                    }
                    className="inline-flex items-center px-3.5 py-1 rounded-full border border-[#BB141A]/35 bg-[#F7F8FA] text-[11px] font-semibold uppercase tracking-[0.12em] text-[#BB141A] hover:bg-[#BB141A] hover:text-white transition-colors whitespace-nowrap"
                  >
                    WhatsApp
                  </a>
                )}
              </p>
            )}
            {config.emailPublico && (
              <p>
                <a
                  href={`mailto:${config.emailPublico}`}
                  className="font-medium text-[#404040] hover:text-[#BB141A] transition-colors"
                >
                  {config.emailPublico}
                </a>
              </p>
            )}
          </div>

          <div className="md:col-span-3 space-y-2.5 text-sm">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6B7280] mb-3">
              Navegação & Links
            </p>
            {onSelectPurpose && (
              <>
                <p>
                  <button
                    type="button"
                    onClick={() => onSelectPurpose('venda')}
                    className="text-[#404040] hover:text-[#BB141A] transition-colors cursor-pointer"
                  >
                    Imóveis à Venda
                  </button>
                </p>
                <p>
                  <button
                    type="button"
                    onClick={() => onSelectPurpose('aluguel')}
                    className="text-[#404040] hover:text-[#BB141A] transition-colors cursor-pointer"
                  >
                    Imóveis para Alugar
                  </button>
                </p>
              </>
            )}
            {config.instagramUrl && (
              <p>
                <a
                  href={config.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#404040] hover:text-[#BB141A] transition-colors"
                >
                  Instagram {config.instagramHandle || ''}
                </a>
              </p>
            )}
            <p>
              <a
                href="/privacidade"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/privacidade');
                }}
                className="text-[#404040] hover:text-[#BB141A] transition-colors"
              >
                Política de Privacidade
              </a>
            </p>
          </div>
        </div>

        {/* Bottom bar with rounded Painel Admin button centered in the middle */}
        <div className="pt-8 grid grid-cols-1 md:grid-cols-3 items-center gap-5 text-xs text-[#6B7280]">
          <p className="text-center md:text-left">
            © {new Date().getFullYear()} {siteName}. Seu sonho, nosso compromisso.
          </p>

          <div className="flex justify-center">
            <a
              href="/admin"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/admin');
              }}
              className="inline-flex items-center justify-center gap-2 px-7 min-h-[46px] rounded-full border border-[#BB141A]/40 bg-[#F7F8FA] text-xs font-semibold uppercase tracking-[0.14em] text-[#1F242B] hover:bg-[#BB141A] hover:text-white hover:border-[#BB141A] transition-colors shadow-xs whitespace-nowrap"
            >
              <Lock className="w-3.5 h-3.5 text-[#BD975A]" />
              Painel Admin
            </a>
          </div>

          <p className="text-center md:text-right font-semibold uppercase tracking-[0.14em]">
            CRECI {config.creci || '122.471-F'}
          </p>
        </div>
      </div>
    </footer>
  );
}
