import http from "./http";

export async function getTraffic(params, signal) {
  const response = await http.get("/trafico", { params, signal });
  return response.data;
}

export async function getAforoHourly(params, signal) {
  const response = await http.get("/aforos/por-hora", { params, signal });
  return response.data;
}

export async function getAirQuality(params, signal) {
  const response = await http.get("/aire", { params, signal });
  return response.data;
}

export async function getAccidents(params, signal) {
  const response = await http.get("/accidentes", { params, signal });
  return response.data;
}

export async function getCensus(params, signal) {
  const response = await http.get("/censo", { params, signal });
  return response.data;
}

export async function getDistricts(signal) {
  const response = await http.get("/distritos", { signal });
  return response.data;
}

export async function getFines(params, signal) {
  const response = await http.get("/multas", { params, signal });
  return response.data;
}

export async function getScooterProviderTotals(signal) {
  const response = await http.get("/patinetes/proveedores", { signal });
  return response.data;
}

export async function getAccidentHeatPoints(params, signal) {
  const response = await http.get("/accidentes/calor", { params, signal, timeout: 10000 });
  return response.data.points;
}
