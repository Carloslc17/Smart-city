import { useEffect, useState } from "react";
import {
  RequestStatus,
  ResultsTable,
} from "../../components/UrbanDashboard/UrbanDashboard";
import { getScooterProviderTotals } from "../../api/urbanData.api";
import { displayValue } from "../../utils/dashboardDates";
import { getErrorMessage } from "../../utils/errors";

const columns = [
  { label: "Proveedor", render: (row) => displayValue(row.proveedor) },
  { label: "Total de patinetes", render: (row) => displayValue(row.total) },
];

export default function Scooters() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    getScooterProviderTotals(controller.signal)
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
  }, [retryKey]);

  function retry() {
    setLoading(true);
    setError("");
    setRetryKey((key) => key + 1);
  }

  return (
    <section>
      <p className="eyebrow">Movilidad</p>
      <h2>Patinetes</h2>
      <p>Consulta el total de patinetes disponibles por proveedor.</p>

      <RequestStatus
        loading={loading}
        error={error}
        hasRows={rows.length > 0}
        onRetry={retry}
      />

      <section className="tableSection">
        <div className="tableHeading">
          <h3>Total por proveedor</h3>
          <span>Datos actuales</span>
        </div>
        <ResultsTable columns={columns} rows={rows} loading={loading} error={error} />
      </section>
    </section>
  );
}
