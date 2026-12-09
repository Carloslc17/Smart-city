import http from './http';

export async function getTransportRequest(modo, bbox, signal) {
  const response = await http.get('/puntos_transporte', { params: { modo, bbox }, signal });
  return response.data;
}
