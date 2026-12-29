import { useEffect, useState } from "react";
import FormField from "../../components/FormField/FormField";
import {
  FiltersPanel,
  MetricChart,
  RequestStatus,
} from "../../components/UrbanDashboard/UrbanDashboard";
import { getAforoHourly } from "../../api/urbanData.api";
import { DEFAULT_FROM, DEFAULT_TO, toUtcDateFilters } from "../../utils/dashboardDates";
import { getErrorMessage } from "../../utils/errors";

export default function Aforos() {
  const [from, setFrom] = useState(DEFAULT_FROM);
  const [to, setTo] = useState(DEFAULT_TO);
  const [stationId, setStationId] = useState("");
  const [modo, setModo] = useState("");
  const [appliedFilters, setAppliedFilters] = useState(
    toUtcDateFilters(DEFAULT_FROM, DEFAULT_TO),
  );
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    getAforoHourly(appliedFilters, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setRows(data);
      })
      .catch((requestError) => {
        if (!controller.signal.aborted) setError(getErrorMessage(requestError));
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [appliedFilters, retryKey]);

  function applyFilters() {
    setLoading(true);
    setError("");
    setAppliedFilters({
      ...toUtcDateFilters(from, to),
      ...(stationId.trim() ? { estacion_id: stationId.trim() } : {}),
      ...(modo.trim() ? { modo: modo.trim() } : {}),
    });
  }

  function clearFilters() {
    setFrom("");
    setTo("");
    setStationId("");
    setModo("");
    setLoading(true);
    setError("");
    setAppliedFilters({});
  }

  function retry() {
    setLoading(true);
    setError("");
    setRetryKey((key) => key + 1);
  }

  return (
    <section>
      <p className="eyebrow">Movilidad</p>
      <h2>Aforo de personas y bicicletas</h2>
      <p>Consulta el conteo medio de cada hora del día para el rango seleccionado.</p>

      <FiltersPanel
        from={from}
        to={to}
        onDateChange={(name, value) => (name === "from" ? setFrom(value) : setTo(value))}
        onApply={applyFilters}
        onClear={clearFilters}
      >
        <FormField
          label="ID de estación"
          placeholder="Opcional"
          value={stationId}
          onChange={(event) => setStationId(event.target.value)}
        />
        <FormField
          label="Modo"
          placeholder="Ej. peatones o bicicletas"
          value={modo}
          onChange={(event) => setModo(event.target.value)}
        />
      </FiltersPanel>

      <RequestStatus
        loading={loading}
        error={error}
        hasRows={rows.length > 0}
        onRetry={retry}
      />

      {!loading && !error && rows.length > 0 && (
        <MetricChart
          title="Conteo medio por hora del día"
          rows={rows}
          valueKey="promedio"
          kind="bar"
          labelKey="hora"
          labelFormatter={(value) => value}
        />
      )}
    </section>
  );
}
