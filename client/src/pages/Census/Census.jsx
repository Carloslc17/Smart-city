import {
  Pagination,
  RequestStatus,
  ResultsTable,
} from "../../components/UrbanDashboard/UrbanDashboard";
import { getCensus } from "../../api/urbanData.api";
import usePagedData from "../../hooks/usePagedData";
import { displayValue, formatDateTime } from "../../utils/dashboardDates";

const columns = [
  { label: "Fecha", render: (row) => formatDateTime(row.fecha_extraccion) },
  { label: "Distrito", render: (row) => displayValue(row.distrito) },
  { label: "Barrio", render: (row) => displayValue(row.barrio) },
  { label: "Sección", render: (row) => displayValue(row.seccion_cod) },
  { label: "Total", render: (row) => displayValue(row.total) },
];

export default function Census() {
  // El censo no usa filtros de fecha, por eso empieza con filtros vacíos.
  const data = usePagedData(getCensus, {});

  return (
    <section>
      <p className="eyebrow">Población</p>
      <h2>Censo</h2>
      <p>Consulta los datos censales por sección.</p>

      <RequestStatus
        loading={data.loading}
        error={data.error}
        hasRows={data.rows.length > 0}
        onRetry={data.retry}
      />

      <section className="tableSection">
        <div className="tableHeading">
          <h3>Secciones censales</h3>
          <span>Datos de la página actual</span>
        </div>
        <ResultsTable columns={columns} rows={data.rows} loading={data.loading} error={data.error} />
        <Pagination pagination={data.pagination} loading={data.loading} onPageChange={data.goToPage} />
      </section>
    </section>
  );
}
