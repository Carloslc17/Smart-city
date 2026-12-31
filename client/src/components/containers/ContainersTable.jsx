import Button from "../Button/Button";
import styles from "./containers.module.css";

function displayValue(value) {
  return value === null || value === undefined || value === "" ? "Sin dato" : value;
}

function formatAddress(row) {
  return [row.via?.tipo, row.via?.nombre, row.via?.numero]
    .map(displayValue)
    .join(" ");
}

function totalContainers(row) {
  return (row.contenedores ?? []).reduce((total, item) => {
    const cantidad = Number(item?.cantidad);
    return Number.isFinite(cantidad) ? total + cantidad : total;
  }, 0);
}

function typeSummary(row) {
  const types = [...new Set((row.contenedores ?? []).map((item) => displayValue(item?.tipo)))];
  return types.length > 0 ? types.join(", ") : "Sin dato";
}

/** 
 * Componente para mostrar tabla de ubicaciones de contenedores. Muestra distrito, direccion, cantidad de contenedores y tipos presentes.
 */
export default function ContainersTable({
  rows,
  pagination,
  loading,
  error,
  selectedId,
  onPageChange,
  onSelect,
}) {
  if (loading) return <p className={styles.status} role="status">Cargando ubicaciones…</p>;
  if (error) return <p className={styles.error} role="alert">{error}</p>;
  if (rows.length === 0) return <p className={styles.empty}>No hay ubicaciones para estos filtros.</p>;

  const page = pagination?.page ?? 1;
  const total = pagination?.total ?? rows.length;

  return (
    <section className={styles.block} aria-labelledby="containers-table-title">
      <div className={styles.blockHeading}>
        <h3 id="containers-table-title">Ubicaciones</h3>
        <span>{total} resultados</span>
      </div>
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Distrito</th>
              <th>Dirección</th>
              <th>Nº contenedores</th>
              <th>Tipos presentes</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                key={row._id}
                tabIndex="0"
                aria-selected={selectedId === row._id}
                className={selectedId === row._id ? styles.selected : ""}
                onClick={() => onSelect(row._id)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") onSelect(row._id);
                }}
              >
                <td>{displayValue(row.distrito)}</td>
                <td>{formatAddress(row)}</td>
                <td>{totalContainers(row)}</td>
                <td>{typeSummary(row)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <nav className={styles.pagination} aria-label="Paginación de ubicaciones">
        <Button
          type="button"
          variant="ghost"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          Anterior
        </Button>
        <span>Página {page} de {Math.max(1, Math.ceil(total / (pagination?.limit ?? 20)))}</span>
        <Button
          type="button"
          variant="ghost"
          disabled={!pagination?.hasMore}
          onClick={() => onPageChange(page + 1)}
        >
          Siguiente
        </Button>
      </nav>
    </section>
  );
}
