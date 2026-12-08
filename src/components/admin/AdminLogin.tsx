import { useState, type FormEvent } from 'react';
import { ArrowLeft, Lock } from 'lucide-react';
import { loginAdmin, setAuthSession } from '../../lib/api';
import { signInWithGoogleFirebase } from '../../lib/firebase';
import type { BrokerConfig } from '../../types/realestate';

interface AdminLoginProps {
  config: BrokerConfig;
  onSuccess: (email: string) => void;
  onNavigate: (path: string) => void;
}

export function AdminLogin({ config, onSuccess, onNavigate }: AdminLoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await loginAdmin(email.trim(), password);
      onSuccess(res.email);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Credenciais inválidas.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError(null);
    setGoogleLoading(true);
    try {
      const { user, idToken } = await signInWithGoogleFirebase();
      setAuthSession(`firebase:${idToken}`, user.email || 'admin');
      onSuccess(user.email || 'admin');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha ao autenticar com Google.');
    } finally {
      setGoogleLoading(false);
    }
  };

  const siteName = config.nomeComercial || 'Imóveis Tolini';

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-[#1F242B] flex flex-col justify-between p-5 sm:p-8">
      <div className="max-w-md w-full mx-auto pt-4">
        <button
          type="button"
          onClick={() => onNavigate('/')}
          className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-full border border-[#EAEAEA] bg-white text-xs font-semibold uppercase tracking-[0.14em] text-[#6B7280] hover:text-[#BB141A] hover:border-[#BB141A] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar ao site público
        </button>
      </div>

      <div className="max-w-md w-full mx-auto bg-white border border-[#EAEAEA] rounded-2xl p-8 sm:p-10 space-y-6 shadow-sm">
        <div className="space-y-3 border-b border-[#EAEAEA] pb-5">
          <img
            src={config.logoUrl || '/assets/logo-imoveis-tolini.svg'}
            alt={siteName}
            referrerPolicy="no-referrer"
            className="h-14 w-auto object-contain"
          />
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#BB141A]">
            <Lock className="w-3.5 h-3.5" />
            <span>Área Administrativa</span>
          </div>
          <h1 className="font-display font-bold text-3xl sm:text-4xl text-[#1F242B]">
            {siteName}
          </h1>
          <p className="text-xs text-[#6B7280]">
            {config.nomeCorretor} · CRECI {config.creci} · Gerenciamento de catálogo, marca d’água, landing pages e leads.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="admin-email"
              className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6B7280] mb-1.5"
            >
              E-mail de acesso
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@..."
              className="w-full min-h-[44px] px-4 rounded-xl bg-[#F7F8FA] border border-[#EAEAEA] text-sm text-[#1F242B] focus:outline-none focus:border-[#BB141A]"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6B7280] mb-1.5"
            >
              Senha
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full min-h-[44px] px-4 rounded-xl bg-[#F7F8FA] border border-[#EAEAEA] text-sm text-[#1F242B] focus:outline-none focus:border-[#BB141A]"
            />
          </div>

          {error && (
            <p
              role="alert"
              className="text-xs text-[#BB141A] bg-[#FEF2F2] border border-[#FECACA] rounded-xl px-3.5 py-2.5"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full min-h-[48px] rounded-full bg-[#BB141A] text-white text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#991015] transition-colors disabled:opacity-60 cursor-pointer shadow-xs"
          >
            {loading ? 'Validando...' : 'Entrar no painel'}
          </button>
        </form>

        <div className="pt-4 border-t border-[#EAEAEA] space-y-3">
          <button
            type="button"
            disabled={googleLoading}
            onClick={handleGoogleLogin}
            className="w-full min-h-[44px] rounded-full border border-[#EAEAEA] bg-[#F7F8FA] text-xs font-semibold uppercase tracking-[0.14em] text-[#1F242B] hover:border-[#BB141A] hover:text-[#BB141A] transition-colors cursor-pointer"
          >
            {googleLoading ? 'Conectando...' : 'Entrar com Google (Firebase)'}
          </button>
          <p className="text-[11px] text-[#6B7280] leading-relaxed">
            Em ambiente Vercel, a senha também pode ser alterada pela variável de servidor{' '}
            <code className="text-[#1F242B]">ADMIN_SENHA</code>.
          </p>
        </div>
      </div>

      <div className="max-w-md w-full mx-auto text-center text-[11px] text-[#6B7280] pb-4">
        {siteName}
      </div>
    </div>
  );
}
