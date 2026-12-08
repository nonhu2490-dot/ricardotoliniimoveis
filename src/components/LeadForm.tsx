import { useState, type FormEvent } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { submitLead } from '../lib/api';
import type { Lead } from '../types/realestate';

interface LeadFormProps {
  defaultInterest?: Lead['interesse'];
  referenciaTipo?: Lead['referenciaTipo'];
  referenciaId?: string;
  referenciaTitulo?: string;
  origem: string;
  onOpenPrivacy: () => void;
}

export function LeadForm({
  defaultInterest = 'visita',
  referenciaTipo = 'geral',
  referenciaId,
  referenciaTitulo,
  origem,
  onOpenPrivacy,
}: LeadFormProps) {
  const [nome, setNome] = useState('');
  const [telefone, setTelefone] = useState('');
  const [email, setEmail] = useState('');
  const [interesse, setInteresse] = useState<Lead['interesse']>(defaultInterest);
  const [mensagem, setMensagem] = useState(
    referenciaTitulo ? `Gostaria de receber mais detalhes sobre: ${referenciaTitulo}` : ''
  );
  const [consentimentoLgpd, setConsentimentoLgpd] = useState(false);
  const [website, setWebsite] = useState(''); // Anti-spam honeypot
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (nome.trim().length < 2 || telefone.trim().length < 6) {
      setError('Informe seu nome e telefone para retorno.');
      return;
    }
    if (!consentimentoLgpd) {
      setError('Marque o consentimento com a Política de Privacidade.');
      return;
    }

    setSubmitting(true);
    const fallbackLeadId = `lead-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    try {
      let savedId = fallbackLeadId;
      try {
        const res = await submitLead({
          nome: nome.trim(),
          telefone: telefone.trim(),
          email: email.trim(),
          mensagem: mensagem.trim(),
          interesse,
          referenciaTipo,
          referenciaId,
          referenciaTitulo,
          origem,
          consentimentoLgpd: true,
          website,
        });
        if (res.id) savedId = res.id;
      } catch (apiErr) {
        const msg = apiErr instanceof Error ? apiErr.message : '';
        if (!msg.includes('BLOB_READ_WRITE_TOKEN') && !msg.includes('503')) {
          throw apiErr;
        }
      }

      // Mirror / persist lead directly to Firestore (lazy-loaded on submit)
      try {
        const { submitPublicLeadToFirestore } = await import('../lib/firebase');
        await submitPublicLeadToFirestore({
          id: savedId,
          nome: nome.trim(),
          telefone: telefone.trim(),
          email: email.trim(),
          mensagem: mensagem.trim(),
          interesse,
          referenciaTipo,
          referenciaId,
          referenciaTitulo,
          origem,
          consentimentoLgpd: true,
          status: 'novo',
          observacoes: '',
          createdAt: new Date().toISOString(),
        });
      } catch {
        // Non-fatal if Firebase client fallback is blocked
      }

      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível enviar sua mensagem.');
    } finally {
      setSubmitting(false);
    }
  };

  if (sent) {
    return (
      <div className="rounded-2xl bg-white border border-[#BB141A]/40 p-6 sm:p-8 space-y-3 shadow-xs">
        <div className="flex items-center gap-2.5 text-[#BB141A]">
          <CheckCircle2 className="w-5 h-5" />
          <span className="text-xs font-semibold uppercase tracking-[0.14em]">
            Solicitação registrada
          </span>
        </div>
        <h4 className="font-display font-bold text-2xl text-[#1F242B]">
          Obrigado pelo contato, {nome}.
        </h4>
        <p className="text-sm text-[#6B7280] leading-relaxed">
          Sua solicitação foi encaminhada diretamente para atendimento reservado da Imóveis Tolini.
        </p>
        <button
          type="button"
          onClick={() => {
            setSent(false);
            setNome('');
            setTelefone('');
            setEmail('');
            setMensagem('');
            setConsentimentoLgpd(false);
          }}
          className="px-5 py-2.5 rounded-full border border-[#EAEAEA] bg-[#F7F8FA] text-xs font-semibold uppercase tracking-[0.14em] text-[#1F242B] hover:border-[#BB141A] hover:text-[#BB141A] cursor-pointer"
        >
          Enviar nova mensagem
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl bg-white border border-[#EAEAEA] p-6 sm:p-8 space-y-5 shadow-xs"
    >
      {/* Honeypot anti-spam */}
      <div className="hidden" aria-hidden="true">
        <label>
          Website
          <input
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
          />
        </label>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6B7280] mb-2">
            Nome completo *
          </label>
          <input
            type="text"
            required
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            placeholder="Seu nome"
            className="w-full min-h-[44px] px-4 rounded-xl bg-[#F7F8FA] border border-[#EAEAEA] text-sm text-[#1F242B] focus:outline-none focus:border-[#BB141A]"
          />
        </div>
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6B7280] mb-2">
            Telefone / WhatsApp *
          </label>
          <input
            type="tel"
            required
            value={telefone}
            onChange={(e) => setTelefone(e.target.value)}
            placeholder="(00) 00000-0000"
            className="w-full min-h-[44px] px-4 rounded-xl bg-[#F7F8FA] border border-[#EAEAEA] text-sm text-[#1F242B] focus:outline-none focus:border-[#BB141A]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6B7280] mb-2">
            E-mail
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="seu@email.com"
            className="w-full min-h-[44px] px-4 rounded-xl bg-[#F7F8FA] border border-[#EAEAEA] text-sm text-[#1F242B] focus:outline-none focus:border-[#BB141A]"
          />
        </div>
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6B7280] mb-2">
            Objetivo
          </label>
          <select
            value={interesse}
            onChange={(e) => setInteresse(e.target.value as Lead['interesse'])}
            className="w-full min-h-[44px] px-4 rounded-xl bg-[#F7F8FA] border border-[#EAEAEA] text-sm text-[#1F242B] focus:outline-none focus:border-[#BB141A]"
          >
            <option value="visita">Agendar visita</option>
            <option value="comprar">Comprar imóvel</option>
            <option value="alugar">Alugar imóvel</option>
            <option value="investir">Investir</option>
            <option value="vender">Anunciar / Vender imóvel</option>
            <option value="empreendimento">Conhecer empreendimento</option>
            <option value="informacoes">Solicitar informações</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6B7280] mb-2">
          Mensagem
        </label>
        <textarea
          rows={3}
          value={mensagem}
          onChange={(e) => setMensagem(e.target.value)}
          placeholder="Descreva sua preferência de horário ou dúvida..."
          className="w-full p-4 rounded-xl bg-[#F7F8FA] border border-[#EAEAEA] text-sm text-[#1F242B] focus:outline-none focus:border-[#BB141A]"
        />
      </div>

      <label className="flex items-start gap-3 text-xs text-[#6B7280] cursor-pointer">
        <input
          type="checkbox"
          checked={consentimentoLgpd}
          onChange={(e) => setConsentimentoLgpd(e.target.checked)}
          className="mt-0.5 w-4 h-4 accent-[#BB141A]"
        />
        <span>
          Autorizo o tratamento dos meus dados exclusivamente para retorno deste atendimento,
          conforme a{' '}
          <button
            type="button"
            onClick={onOpenPrivacy}
            className="underline text-[#1F242B] hover:text-[#BB141A] cursor-pointer"
          >
            Política de Privacidade (LGPD)
          </button>
          .
        </span>
      </label>

      {error && (
        <p
          role="alert"
          className="text-xs text-[#BB141A] bg-[#FEF2F2] border border-[#FECACA] rounded-xl px-3 py-2"
        >
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full min-h-[48px] px-6 py-3 rounded-full bg-[#BB141A] text-white text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#991015] transition-colors disabled:opacity-60 cursor-pointer shadow-xs"
      >
        {submitting ? 'Enviando...' : 'Enviar solicitação'}
      </button>
    </form>
  );
}
