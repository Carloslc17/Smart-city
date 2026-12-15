import http from './http';

export async function getStationsRequest(signal) {
  const response = await http.get('/estaciones', { signal });
  return response.data;
}
