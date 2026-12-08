import { ApiRequest, ApiResponse, getQueryParam, setNoCacheHeaders } from '../_lib/http.js';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  setNoCacheHeaders(res);

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Método não permitido.' });
  }

  const address = getQueryParam(req, 'address').trim();
  if (!address) {
    return res.status(400).json({ error: 'Endereço obrigatório.' });
  }

  const apiKey =
    process.env.GOOGLE_MAPS_API_KEY || process.env.VITE_GOOGLE_MAPS_API_KEY || '';
  if (!apiKey) {
    return res.status(503).json({ error: 'Chave Google Maps não configurada.' });
  }

  try {
    const endpoint = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(
      address
    )}&language=pt-BR&region=br&key=${encodeURIComponent(apiKey)}`;

    const upstream = await fetch(endpoint);
    if (upstream.status === 429) {
      return res.status(429).json({
        error: 'Cota do Google Maps atingida.',
        status: 'RESOURCE_EXHAUSTED',
      });
    }

    const data = (await upstream.json()) as {
      status?: string;
      error_message?: string;
      results?: Array<{
        formatted_address?: string;
        place_id?: string;
        geometry?: {
          location?: { lat: number; lng: number };
        };
      }>;
    };

    if (
      data.status === 'OVER_QUERY_LIMIT' ||
      data.status === 'OVER_DAILY_LIMIT' ||
      (data.error_message && data.error_message.toLowerCase().includes('quota'))
    ) {
      return res.status(429).json({
        error: data.error_message || 'Cota do Google Maps atingida.',
        status: 'RESOURCE_EXHAUSTED',
      });
    }

    if (data.status === 'REQUEST_DENIED') {
      return res.status(403).json({
        error: data.error_message || 'Chave sem permissão para Geocoding REST.',
        status: data.status,
      });
    }

    if (data.status !== 'OK' || !data.results || data.results.length === 0) {
      return res.status(404).json({
        error: 'Endereço não localizado.',
        status: data.status || 'ZERO_RESULTS',
      });
    }

    const top = data.results[0];
    const loc = top.geometry?.location;
    if (!loc || typeof loc.lat !== 'number' || typeof loc.lng !== 'number') {
      return res.status(404).json({ error: 'Coordenadas não disponíveis.' });
    }

    return res.status(200).json({
      lat: loc.lat,
      lng: loc.lng,
      formattedAddress: top.formatted_address || address,
      placeId: top.place_id || '',
    });
  } catch (err) {
    return res.status(502).json({
      error: err instanceof Error ? err.message : 'Erro ao consultar Geocoding API.',
    });
  }
}
