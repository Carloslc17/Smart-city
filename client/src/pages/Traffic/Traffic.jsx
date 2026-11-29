import { useState } from "react";
import FormField from "../../components/FormField/FormField";
import {
  FiltersPanel,
  MetricChart,
  Pagination,
  RequestStatus,
  ResultsTable,
} from "../../components/UrbanDashboard/UrbanDashboard";
import { getTraffic } from "../../api/urbanData.api";
import usePagedData from "../../hooks/usePagedData";
import { DEFAULT_FROM, DEFAULT_TO, displayValue, formatDateTime, toUtcDateFilters } from "../../utils/dashboardDates";

const columns = [
  { label: "Fecha", render: (row) => formatDateTime(row.ts) },
  { label: "ID del punto de medida", render: (row) => displayValue(row.meta?.idelem) },
  { label: "Red de tráfico", render: (row) => displayValue(row.meta?.tipo_elem) },
  { label: "Intensidad (veh/h)", render: (row) => displayValue(row.intensidad) },
  { label: "Velocidad media (km/h)", render: (row) => displayValue(row.vmed) },
  { label: "Código de calidad", render: (row) => displayValue(row.error) },
];

export default function Traffic() {
  // Estos estados guardan lo que se escribe. El hook recibe los filtros al pulsar Aplicar.
  const [from, setFrom] = useState(DEFAULT_FROM);
  const [to, setTo] = useState(DEFAULT_TO);
  const [idelem, setIdelem] = useState("");
  const [tipoElem, setTipoElem] = useState("");
  // Cambiar la métrica vuelve a dibujar el gráfico con las filas que ya se cargaron.
  const [metric, setMetric] = useState("intensidad");
  const data = usePagedData(getTraffic);

  function applyFilters() {
    data.applyFilters({
      ...toUtcDateFilters(from, to),
      ...(idelem !== "" ? { idelem: Number(idelem) } : {}),
      ...(tipoElem.trim() ? { tipo_elem: tipoElem.trim() } : {}),
    });
  }

  function clearFilters() {
    setFrom("");
    setTo("");
    setIdelem("");
    setTipoElem("");
    setMetric("intensidad");
    data.clearFilters();
  }

  return (
    <section>
      <p className="eyebrow">Movilidad</p>
      <h2>Tráfico</h2>
      <p>Un punto de medida identifica el lugar donde se registra el tráfico. Su tipo indica si pertenece a la red urbana o a la M-30.</p>

      <FiltersPanel
        from={from}
        to={to}
        onDateChange={(name, value) => (name === "from" ? setFrom(value) : setTo(value))}
        onApply={applyFilters}
        onClear={clearFilters}
      >
        <FormField
          label="ID del punto"
          type="number"
          min="1"
          step="1"
          placeholder="Ej. 1001"
          value={idelem}
          onChange={(event) => setIdelem(event.target.value)}
        />
        <FormField
          label="Red de tráfico (tipo de punto)"
          placeholder="Ej. M30"
          value={tipoElem}
          onChange={(event) => setTipoElem(event.target.value)}
        />
        <div className="metricField">
          <label htmlFor="traffic-metric">Métrica del gráfico</label>
          <select id="traffic-metric" value={metric} onChange={(event) => setMetric(event.target.value)}>
            <option value="intensidad">Intensidad</option>
            <option value="vmed">Velocidad media</option>
          </select>
        </div>
      </FiltersPanel>

      <RequestStatus
        loading={data.loading}
        error={data.error}
        hasRows={data.rows.length > 0}
        onRetry={data.retry}
      />

      {data.filters.idelem !== undefined && !data.loading && !data.error ? (
        <MetricChart
          title={`${metric === "intensidad" ? "Intensidad" : "Velocidad media"} por fecha · punto ${data.filters.idelem}`}
          rows={data.rows}
          valueKey={metric}
        />
      ) : data.filters.idelem === undefined ? (
        <section className="chartHint">
          <h3>Explora la serie temporal</h3>
          <p>Selecciona un ID de punto y pulsa Aplicar para mostrar su métrica en el gráfico.</p>
        </section>
      ) : null}

      <section className="tableSection">
        <div className="tableHeading">
          <h3>Mediciones</h3>
          <span>Datos de la página actual</span>
        </div>
        <ResultsTable columns={columns} rows={data.rows} loading={data.loading} error={data.error} />
        <Pagination pagination={data.pagination} loading={data.loading} onPageChange={data.goToPage} />
      </section>
    </section>
  );
}
