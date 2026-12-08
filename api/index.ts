import authLoginHandler from './_handlers/auth/login.js';
import authLogoutHandler from './_handlers/auth/logout.js';
import authSessionHandler from './_handlers/auth/session.js';
import aiAnalyzeHandler from './_handlers/ai/analyze.js';
import aiVideoHandler from './_handlers/ai/video.js';
import analyticsHandler from './_handlers/analytics.js';
import backupsHandler from './_handlers/backups.js';
import blobUploadHandler from './_handlers/blob/upload.js';
import configuracaoHandler from './_handlers/configuracao.js';
import empreendimentosHandler from './_handlers/empreendimentos.js';
import geocodeHandler from './_handlers/geocode.js';
import imoveisHandler from './_handlers/imoveis.js';
import landingpagesHandler from './_handlers/landingpages.js';
import leadsHandler from './_handlers/leads.js';
import robotsHandler from './_handlers/robots.js';
import sitemapHandler from './_handlers/sitemap.js';
import { ApiRequest, ApiResponse, getQueryParam, setNoCacheHeaders } from './_lib/http.js';

function resolveRoutePath(req: ApiRequest): string {
  const qRoute = getQueryParam(req, '__route').trim();
  if (qRoute.length > 0) {
    return qRoute.replace(/^\/+|\/+$/g, '').split('?')[0];
  }

  const rawUrl = typeof req.url === 'string' ? req.url : '';
  const pathname = rawUrl.split('?')[0].replace(/^\/+|\/+$/g, '');
  if (pathname === 'sitemap.xml') return 'sitemap';
  if (pathname === 'robots.txt') return 'robots';
  if (pathname.startsWith('api/')) {
    return pathname.slice(4).replace(/^\/+|\/+$/g, '');
  }
  return pathname;
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  const route = resolveRoutePath(req);

  switch (route) {
    case 'auth/login':
      return authLoginHandler(req, res);
    case 'auth/logout':
      return authLogoutHandler(req, res);
    case 'auth/session':
      return authSessionHandler(req, res);
    case 'configuracao':
      return configuracaoHandler(req, res);
    case 'imoveis':
      return imoveisHandler(req, res);
    case 'empreendimentos':
      return empreendimentosHandler(req, res);
    case 'geocode':
      return geocodeHandler(req, res);
    case 'landingpages':
      return landingpagesHandler(req, res);
    case 'leads':
      return leadsHandler(req, res);
    case 'analytics':
      return analyticsHandler(req, res);
    case 'backups':
      return backupsHandler(req, res);
    case 'blob/upload':
      return blobUploadHandler(req, res);
    case 'ai/analyze':
      return aiAnalyzeHandler(req, res);
    case 'ai/video':
      return aiVideoHandler(req, res);
    case 'sitemap':
    case 'sitemap.xml':
      return sitemapHandler(req, res);
    case 'robots':
    case 'robots.txt':
      return robotsHandler(req, res);
    default:
      setNoCacheHeaders(res);
      return res.status(404).json({ error: 'Endpoint não encontrado.' });
  }
}
