import { DEFAULT_FROM, DEFAULT_TO, toUtcDateFilters } from "../utils/dashboardDates";
import { useEffect, useState } from "react";
import { getErrorMessage } from "../utils/errors";

const PAGE_SIZE = 20;

// Cada panel pasa su propia función de API y obtiene su propio estado de paginación.
export default function usePagedData(
  fetchPage,
  initialFilters = toUtcDateFilters(DEFAULT_FROM, DEFAULT_TO),
) {
  const [filters, setFilters] = useState(initialFilters);
  const [page, setPage] = useState(1);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  // El efecto carga datos al abrir el panel y al cambiar los filtros, la página o el reintento.
  useEffect(() => {
    const controller = new AbortController();

    async function loadPage() {
      setLoading(true);
      setError("");
      setResult(null);

      try {
        const response = await fetchPage(
          { ...filters, page, limit: PAGE_SIZE },
          controller.signal,
        );
        if (!controller.signal.aborted) setResult(response);
      } catch (requestError) {
        if (!controller.signal.aborted) setError(getErrorMessage(requestError));
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadPage();
    // Esta limpieza cancela la petición antes de volver a ejecutar el efecto o al salir del panel.
    return () => controller.abort();
  }, [fetchPage, filters, page, retryCount]);

  // La página anterior podría quedar fuera del nuevo conjunto de resultados.
  function applyFilters(nextFilters) {
    setPage(1);
    setFilters(nextFilters);
  }

  function clearFilters() {
    setPage(1);
    setFilters({});
  }

  return {
    rows: result?.data ?? [],
    pagination: result?.pagination,
    filters,
    page,
    loading,
    error,
    applyFilters,
    clearFilters,
    goToPage: setPage,
    retry: () => setRetryCount((count) => count + 1),
  };
}
