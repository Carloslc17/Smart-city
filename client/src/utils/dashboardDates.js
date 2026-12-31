export const DEFAULT_FROM = "2051-01-01";
export const DEFAULT_TO = "2051-12-31";

// Convierte las fechas del formulario en límites UTC que incluyen el día final completo.
export function toUtcDateFilters(from, to) {
  const filters = {};
  if (from) filters.desde = `${from}T00:00:00.000Z`;
  if (to) filters.hasta = `${to}T23:59:59.999Z`;
  return filters;
}

// Convierte los limites UTC en fechas para mostrar en el formulario.
export function formatDateTime(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("es-ES", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "UTC",
  }).format(date);
}

// Formato de fecha para mostrar en el dashboard -> Solo mes y año
export function formatMonthYear(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("es-ES", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function displayValue(value) {
  return value === null || value === undefined || value === "" ? "—" : value;
}
