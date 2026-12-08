import { ArrowLeft } from 'lucide-react';
import type { BrokerConfig } from '../types/realestate';

interface PrivacyPageProps {
  config: BrokerConfig;
  onNavigate: (path: string) => void;
}

export function PrivacyPage({ config, onNavigate }: PrivacyPageProps) {
  const siteName = config.nomeComercial || 'Imóveis Tolini';
  return (
    <main className="pt-28 pb-24 px-5 sm:px-8 max-w-3xl mx-auto space-y-8">
      <button
        type="button"
        onClick={() => onNavigate('/')}
        className="inline-flex items-center gap-2 px-5 min-h-[44px] rounded-full border border-[#EAEAEA] bg-[#F7F8FA] text-xs font-semibold uppercase tracking-[0.14em] text-[#1F242B] hover:border-[#BB141A] hover:text-[#BB141A] cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        Voltar ao início
      </button>

      <header className="space-y-2 border-b border-[#EAEAEA] pb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#BB141A]">
          LGPD · Transparência
        </p>
        <h1 className="font-display font-bold text-3xl sm:text-5xl text-[#1F242B]">
          Política de Privacidade
        </h1>
      </header>

      <div className="space-y-6 text-sm sm:text-base text-[#1F242B] leading-relaxed">
        <p>
          Este site é operado por <strong>{siteName}</strong>
          {config.creci ? ` (CRECI ${config.creci})` : ''}. Valorizamos a privacidade e a proteção
          dos dados pessoais tratados em conformidade com a Lei Geral de Proteção de Dados (Lei nº
          13.709/2018 — LGPD).
        </p>
        <section className="space-y-2">
          <h2 className="font-display font-bold text-2xl text-[#1F242B]">
            1. Dados coletados e finalidade
          </h2>
          <p className="text-[#6B7280]">
            Coletamos exclusivamente os dados que você informa voluntariamente nos formulários de
            contato (nome, telefone, e-mail e mensagem) com a finalidade única de responder ao seu
            pedido de atendimento, envio de informações sobre imóveis ou agendamento de visita.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="font-display font-bold text-2xl text-[#1F242B]">
            2. Retenção e compartilhamento
          </h2>
          <p className="text-[#6B7280]">
            Os registros de atendimento não são vendidos nem compartilhados com terceiros alheios à
            intermediação solicitada, sendo mantidos apenas pelo período necessário ao atendimento.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="font-display font-bold text-2xl text-[#1F242B]">
            3. Direitos do titular
          </h2>
          <p className="text-[#6B7280]">
            Você pode solicitar confirmação, correção ou exclusão dos seus dados a qualquer momento
            pelo e-mail{' '}
            {config.emailPublico ? (
              <a href={`mailto:${config.emailPublico}`} className="text-[#BB141A] underline">
                {config.emailPublico}
              </a>
            ) : (
              'de contato informado no rodapé'
            )}
            .
          </p>
        </section>
      </div>
    </main>
  );
}
