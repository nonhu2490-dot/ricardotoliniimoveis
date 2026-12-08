import { useRef, useState } from 'react';
import { ArrowUpRight, BedDouble, CarFront, MapPin, Maximize, Play } from 'lucide-react';
import { buildWhatsAppLink, formatBRL, trackAnalyticsEvent } from '../lib/api';
import type { BrokerConfig, Property } from '../types/realestate';

interface PropertyCardProps {
  property: Property;
  config: BrokerConfig;
  onOpen: (slug: string) => void;
}

const PURPOSE_LABEL: Record<string, string> = {
  venda: 'Venda',
  aluguel: 'Locação',
  temporada: 'Temporada',
};

export function PropertyCard({ property, config, onOpen }: PropertyCardProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [hovered, setHovered] = useState(false);

  const sortedPhotos = [...(property.fotos || [])].sort((a, b) => (a.ordem ?? 0) - (b.ordem ?? 0));
  const coverPhoto = sortedPhotos.find((f) => f.capa) || sortedPhotos[0];
  const coverSrc = coverPhoto?.publicaUrl || coverPhoto?.originalUrl || '';

  const canPlayVideoPreview =
    Boolean(property.videoUrl) &&
    typeof window !== 'undefined' &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const handleMouseEnter = () => {
    setHovered(true);
    if (canPlayVideoPreview && videoRef.current) {
      videoRef.current.play().catch(() => {});
    }
  };

  const handleMouseLeave = () => {
    setHovered(false);
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
  };

  const waUrl = buildWhatsAppLink(
    config,
    `Olá ${config.nomeCorretor}, gostaria de informações sobre o imóvel "${property.titulo}" (Cód. ${property.codigo}).`
  );

  const locationLine = [property.bairro, property.cidade].filter(Boolean).join(', ');
  const areaValue = property.areaConstruida || property.areaTotal;

  return (
    <article
      className="luxury-card group flex flex-col rounded-2xl overflow-hidden bg-white border border-[#EAEAEA] hover:border-[#BB141A]/50 shadow-xs"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <button
        type="button"
        onClick={() => onOpen(property.slug)}
        className="relative aspect-[16/11] w-full overflow-hidden bg-[#F7F8FA] text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[#BB141A]"
      >
        {coverSrc ? (
          <img
            src={coverSrc}
            alt={property.titulo}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[#F7F8FA]">
            <span className="font-display font-bold text-2xl text-[#6B7280]">
              {property.codigo || 'Imóvel'}
            </span>
            <span className="mt-1.5 text-xs uppercase tracking-[0.14em] text-[#6B7280]">
              Sem mídia de capa
            </span>
          </div>
        )}

        {canPlayVideoPreview && property.videoUrl && (
          <video
            ref={videoRef}
            src={property.videoUrl}
            muted
            loop
            playsInline
            preload="none"
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ${
              hovered ? 'opacity-100' : 'opacity-0'
            }`}
          />
        )}

        {/* Purpose subtle corner marker */}
        <span className="absolute top-3 left-3 px-3 py-1 rounded-md bg-[#1F242B]/85 text-white text-[11px] font-semibold uppercase tracking-[0.12em]">
          {PURPOSE_LABEL[property.finalidade] || property.finalidade}
        </span>

        {property.videoUrl && (
          <span
            aria-label="Possui vídeo real"
            className="absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center bg-white/95 text-[#BB141A] shadow-xs"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
          </span>
        )}
      </button>

      <div className="p-5 flex flex-col flex-1 justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs text-[#6B7280]">
            <span className="inline-flex items-center gap-1 truncate">
              <MapPin className="w-3.5 h-3.5 text-[#BB141A] shrink-0" />
              <span className="truncate">{locationLine || property.tipo}</span>
            </span>
            {property.codigo && (
              <span className="text-[11px] uppercase tracking-wider text-[#6B7280] tabular-nums shrink-0">
                Cód. {property.codigo}
              </span>
            )}
          </div>

          <h3 className="font-display font-bold text-lg sm:text-xl leading-snug text-[#1F242B] text-balance">
            <button
              type="button"
              onClick={() => onOpen(property.slug)}
              className="text-left hover:text-[#BB141A] transition-colors cursor-pointer"
            >
              {property.titulo}
            </button>
          </h3>

          <p className="font-display font-bold text-xl text-[#BB141A] tabular-nums">
            {formatBRL(property.preco, property.sobConsulta)}
          </p>
        </div>

        <div className="pt-3.5 border-t border-[#EAEAEA] space-y-4">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#404040] tabular-nums">
            {areaValue ? (
              <span className="inline-flex items-center gap-1.5">
                <Maximize className="w-3.5 h-3.5 text-[#BD975A]" />
                {areaValue} m²
              </span>
            ) : null}
            {property.quartos ? (
              <span className="inline-flex items-center gap-1.5">
                <BedDouble className="w-3.5 h-3.5 text-[#BD975A]" />
                {property.quartos} {property.quartos === 1 ? 'quarto' : 'quartos'}
              </span>
            ) : null}
            {property.vagas ? (
              <span className="inline-flex items-center gap-1.5">
                <CarFront className="w-3.5 h-3.5 text-[#BD975A]" />
                {property.vagas} {property.vagas === 1 ? 'vaga' : 'vagas'}
              </span>
            ) : null}
          </div>

          <div className="flex items-center justify-between gap-2.5">
            <button
              type="button"
              onClick={() => onOpen(property.slug)}
              className="inline-flex items-center justify-center gap-1.5 px-4 min-h-[40px] rounded-full border border-[#EAEAEA] bg-[#F7F8FA] text-xs font-semibold text-[#1F242B] hover:border-[#BB141A] hover:text-[#BB141A] transition-colors cursor-pointer whitespace-nowrap flex-1"
            >
              Ver detalhes
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>

            {waUrl && (
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackAnalyticsEvent('whatsapp_click', property.slug, 'card')}
                className="inline-flex items-center justify-center px-4 min-h-[40px] rounded-full bg-[#BB141A] text-white text-xs font-semibold hover:bg-[#991015] transition-colors whitespace-nowrap"
              >
                WhatsApp
              </a>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
