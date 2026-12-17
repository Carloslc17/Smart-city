import http from "./http";

export async function getContainers(params, signal) {
  const response = await http.get("/contenedores", { params, signal });
  return response.data;
}

export async function getContainersSummary(params, signal) {
  const response = await http.get("/contenedores/summary", { params, signal });
  return response.data;
}

export async function getContainerFilters(signal) {
  const response = await http.get("/contenedores/filtros", { signal });
  return response.data;
}

export async function getContainerDetail(id, signal) {
  const response = await http.get(`/contenedores/${encodeURIComponent(id)}`, { signal });
  return response.data;
}
