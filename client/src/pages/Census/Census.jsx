import { useEffect, useState } from "react";
import Button from "../../components/Button/Button";
import FormField from "../../components/FormField/FormField";
import {
  Pagination,
  RequestStatus,
  ResultsTable,
} from "../../components/UrbanDashboard/UrbanDashboard";
import styles from "../../components/UrbanDashboard/UrbanDashboard.module.css";
import { getCensus, getDistricts } from "../../api/urbanData.api";
import usePagedData from "../../hooks/usePagedData";
import { displayValue, formatDateTime } from "../../utils/dashboardDates";
import { getErrorMessage } from "../../utils/errors";

const columns = [
  { label: "Fecha", render: (row) => formatDateTime(row.fecha_extraccion) },
  { label: "Distrito", render: (row) => displayValue(row.distrito) },
  { label: "Barrio", render: (row) => displayValue(row.barrio) },
  { label: "Población", render: (row) => displayValue(row.total) },
];

export default function Census() {
  const [fecha, setFecha] = useState("2051-01-01");
  const [distritoCod, setDistritoCod] = useState("");
  const [poblacionMin, setPoblacionMin] = useState("");
  const [districts, setDistricts] = useState([]);
  const [districtError, setDistrictError] = useState("");
  const data = usePagedData(getCensus, {fecha: "2051-01-01"});

  useEffect(() => {
    const controller = new AbortController();

    getDistricts(controller.signal)
      .then((rows) => {
        if (!controller.signal.aborted) setDistricts(rows);
      })
      .catch((error) => {
        if (!controller.signal.aborted) setDistrictError(getErrorMessage(error));
      });

    return () => controller.abort();
  }, []);

  function applyFilters() {
    data.applyFilters({
      ...(fecha ? { fecha } : {}),
      ...(distritoCod !== "" ? { distrito_cod: Number(distritoCod) } : {}),
      ...(poblacionMin !== "" ? { poblacion_min: Number(poblacionMin) } : {}),
    });
  }

  function clearFilters() {
    setFecha("");
    setDistritoCod("");
    setPoblacionMin("");
    data.clearFilters();
  }

  return (
    <section>
      <p className="eyebrow">Población</p>
      <h2>Censo</h2>
      <p>Consulta la población total de cada barrio.</p>

      <form className={styles.filters} onSubmit={(event) => {
        event.preventDefault();
        applyFilters();
      }}>
        <div className={styles.filterFields}>
          <FormField
            label="Fecha"
            type="date"
            value={fecha}
            onChange={(event) => setFecha(event.target.value)}
          />
          <div className="metricField">
            <label htmlFor="census-district">Distrito</label>
            <select
              id="census-district"
              value={distritoCod}
              onChange={(event) => setDistritoCod(event.target.value)}
            >
              <option value="">Todos los distritos</option>
              {districts.map((district) => (
                <option key={district._id} value={district._id}>{district.nombre}</option>
              ))}
            </select>
          </div>
          <FormField
            label="Población mínima"
            type="number"
            min="0"
            step="1"
            value={poblacionMin}
            onChange={(event) => setPoblacionMin(event.target.value)}
          />
        </div>
        {districtError && <p className={styles.formError} role="alert">{districtError}</p>}
        <div className={styles.filterActions}>
          <Button type="submit">Aplicar filtros</Button>
          <Button type="button" variant="ghost" onClick={clearFilters}>Limpiar</Button>
        </div>
      </form>

      <RequestStatus
        loading={data.loading}
        error={data.error}
        hasRows={data.rows.length > 0}
        onRetry={data.retry}
      />

      <section className="tableSection">
        <div className="tableHeading">
          <h3>Censo por barrio</h3>
          <span>Datos de la página actual</span>
        </div>
        <ResultsTable columns={columns} rows={data.rows} loading={data.loading} error={data.error} />
        <Pagination pagination={data.pagination} loading={data.loading} onPageChange={data.goToPage} />
      </section>
    </section>
  );
}
