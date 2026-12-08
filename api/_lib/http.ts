export interface ApiRequest {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
  query?: Record<string, unknown>;
  body?: unknown;
  url?: string;
}

export interface ApiResponse {
  status(code: number): ApiResponse;
  json(data: unknown): void;
  send(data: unknown): void;
  setHeader(name: string, value: string): void;
  end(): void;
}

export function setNoCacheHeaders(res: ApiResponse): void {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
}

export function slugify(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120) || `item-${Date.now()}`;
}

export function sanitizeString(val: unknown, maxLen = 500): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

export function isValidSafeUrl(url: string): boolean {
  if (!url) return true;
  if (url.startsWith('/api/uploads/') || url.startsWith('/assets/')) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function getQueryParam(req: ApiRequest, key: string): string {
  const direct = req.query?.[key];
  if (typeof direct === 'string') return direct;
  if (Array.isArray(direct) && direct.length > 0) return direct.join('/');
  const rawUrl = typeof req.url === 'string' ? req.url : '';
  const qIdx = rawUrl.indexOf('?');
  if (qIdx === -1) return '';
  try {
    const params = new URLSearchParams(rawUrl.slice(qIdx + 1));
    return params.get(key) || '';
  } catch {
    return '';
  }
}

export function parseCurrencyNumber(val: unknown): number | undefined {
  if (val === undefined || val === null || val === '') return undefined;
  if (typeof val === 'number') {
    if (!Number.isFinite(val) || val < 0) return undefined;
    return Math.round(val * 100) / 100;
  }
  if (typeof val !== 'string') return undefined;
  const trimmed = val.replace(/[^\d.,]/g, '').trim();
  if (!trimmed) return undefined;

  if (/^\d{1,3}([.,]\d{3})+$/.test(trimmed)) {
    const num = Number(trimmed.replace(/[.,]/g, ''));
    return Number.isFinite(num) && num >= 0 ? Math.round(num * 100) / 100 : undefined;
  }

  const lastSepIdx = Math.max(trimmed.lastIndexOf(','), trimmed.lastIndexOf('.'));
  let normalized: string;
  if (lastSepIdx === -1) {
    normalized = trimmed;
  } else {
    const before = trimmed.slice(0, lastSepIdx).replace(/[.,]/g, '');
    const after = trimmed.slice(lastSepIdx + 1).replace(/\D/g, '');
    if (after.length === 0) {
      normalized = before || '0';
    } else if (after.length <= 2) {
      normalized = `${before || '0'}.${after}`;
    } else if (after.length === 3 && before.length > 0) {
      normalized = `${before}${after}`;
    } else {
      normalized = `${before || '0'}.${after.slice(0, 2)}`;
    }
  }

  const num = Number(normalized);
  if (!Number.isFinite(num) || num < 0) return undefined;
  return Math.round(num * 100) / 100;
}

export function parseOptionalNumber(val: unknown): number | undefined {
  if (val === undefined || val === null || val === '') return undefined;
  if (typeof val === 'number') return Number.isFinite(val) ? val : undefined;
  if (typeof val !== 'string') return undefined;
  const cleaned = val.replace(/[^\d.,]/g, '').trim();
  if (!cleaned) return undefined;
  const normalized = cleaned.includes(',') ? cleaned.replace(/\./g, '').replace(',', '.') : cleaned;
  const num = Number(normalized);
  return Number.isFinite(num) ? num : undefined;
}
