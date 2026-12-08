import type { BrokerConfig } from '../types/realestate';
import { ExternalLink, MapPin, Navigation } from 'lucide-react';

interface OfficeLocationMapProps {
  config: BrokerConfig;
}

const DEFAULT_OFFICE_ADDRESS = 'Rua 8, 507, Centro, Rio Claro - SP';

export function OfficeLocationMap({ config }: OfficeLocationMapProps) {
  const siteName = config.nomeComercial || 'Imóveis Tolini';
  const brokerName = config.nomeCorretor || 'Ricardo Tolini';
  const creci = config.creci || '122.471-F';
  const officeAddress = config.enderecoEscritorio?.trim() || DEFAULT_OFFICE_ADDRESS;

  const mapsSearchUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    officeAddress
  )}`;
  const mapsDirectionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
    officeAddress
  )}`;

  return (
    <section
      id="localizacao"
      className="py-16 sm:py-24 px-4 sm:px-8 bg-white border-b border-[#EAEAEA]"
    >
      <div className="max-w-[1320px] mx-auto flex justify-center">
        <div className="max-w-xl w-full space-y-6 text-center">
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#BB141A]">
              Nosso Escritório · Rio Claro/SP
            </p>
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-[#1F242B] text-balance leading-tight">
              Onde nos encontrar
            </h2>
            <p className="text-sm sm:text-base text-[#6B7280] leading-relaxed">
              Atendimento presencial com horário agendado e consultoria completa em nosso
              escritório no Centro de Rio Claro.
            </p>
          </div>

          <div className="rounded-2xl border border-[#EAEAEA] bg-[#F7F8FA] p-6 space-y-4 text-left">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-full bg-[#BB141A]/10 text-[#BB141A] flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6B7280]">
                  Endereço do Escritório
                </p>
                <p className="font-display font-bold text-lg text-[#1F242B] leading-snug">
                  {officeAddress}
                </p>
                <p className="text-xs text-[#6B7280]">
                  {siteName} · {brokerName} · CRECI {creci}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap justify-center gap-3 pt-2 border-t border-[#EAEAEA]">
              <a
                href={mapsDirectionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 min-h-[42px] rounded-full bg-[#BB141A] text-white text-xs font-semibold uppercase tracking-[0.12em] hover:bg-[#991015] transition-colors shadow-xs"
              >
                <Navigation className="w-3.5 h-3.5" />
                Traçar rota
              </a>
              <a
                href={mapsSearchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 min-h-[42px] rounded-full border border-[#EAEAEA] bg-white text-xs font-semibold text-[#1F242B] hover:border-[#BB141A] hover:text-[#BB141A] transition-colors"
              >
                Abrir no Google Maps
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
