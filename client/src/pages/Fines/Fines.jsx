import { useState } from "react";
import FormField from "../../components/FormField/FormField";
import {
  FiltersPanel,
  Pagination,
  RequestStatus,
  ResultsTable,
} from "../../components/UrbanDashboard/UrbanDashboard";
import { getFines } from "../../api/urbanData.api";
import usePagedData from "../../hooks/usePagedData";
import { DEFAULT_FROM, DEFAULT_TO, displayValue, formatMonthYear, toUtcDateFilters } from "../../utils/dashboardDates";

function formatBoolean(value) {
  if (value === null || value === undefined || value === "") return "—";
  return value ? "Sí" : "No";
}

const columns = [
  { label: "Mes", render: (row) => formatMonthYear(row.fecha_denuncia) },
  { label: "Hora", render: (row) => displayValue(row.hora) },
  { label: "Calificación", render: (row) => displayValue(row.calificacion) },
  { label: "Lugar", render: (row) => displayValue(row.lugar) },
  { label: "Importe", render: (row) => displayValue(row.importe_boletin) },
  { label: "Descuento", render: (row) => formatBoolean(row.descuento) },
  { label: "Puntos", render: (row) => displayValue(row.puntos) },
  { label: "Boletines", render: (row) => displayValue(row.num_boletines) },
];

export default function Fines() {
  const [from, setFrom] = useState(DEFAULT_FROM);
  const [to, setTo] = useState(DEFAULT_TO);
  const [calificacion, setCalificacion] = useState("");
  const data = usePagedData(getFines);

  function applyFilters() {
    data.applyFilters({
      ...toUtcDateFilters(from, to),
      ...(calificacion.trim() ? { calificacion: calificacion.trim() } : {}),
    });
  }

  function clearFilters() {
    setFrom("");
    setTo("");
    setCalificacion("");
    data.clearFilters();
  }

  return (
    <section>
      <p className="eyebrow">Seguridad vial</p>
      <h2>Multas</h2>
      <p>Consulta las multas por fecha de denuncia y calificación.</p>

      <FiltersPanel
        from={from}
        to={to}
        onDateChange={(name, value) => (name === "from" ? setFrom(value) : setTo(value))}
        onApply={applyFilters}
        onClear={clearFilters}
      >
        <FormField
          label="Calificación (gravedad)"
          placeholder="Valor registrado"
          value={calificacion}
          onChange={(event) => setCalificacion(event.target.value)}
        />
      </FiltersPanel>

      <RequestStatus
        loading={data.loading}
        error={data.error}
        hasRows={data.rows.length > 0}
        onRetry={data.retry}
      />

      <section className="tableSection">
        <div className="tableHeading">
          <h3>Multas registradas</h3>
          <span>Datos mensuales: 1/1/2051 = enero de 2051</span>
        </div>
        <ResultsTable columns={columns} rows={data.rows} loading={data.loading} error={data.error} />
        <Pagination pagination={data.pagination} loading={data.loading} onPageChange={data.goToPage} />
      </section>
    </section>
  );
}
