import http from './http';

export async function getTransportRequest(modo, bbox, limit, signal) {
  const response = await http.get('/puntos_transporte', {
    params: { modo, bbox, limit },
    timeout: 8000,
    signal,
  });
  return response.data;
}
