import Button from "../Button/Button";
import styles from "./containers.module.css";

function displayValue(value) {
  return value === null || value === undefined || value === "" ? "Sin dato" : value;
}

function formatAddress(detail) {
  return [detail?.via?.tipo, detail?.via?.nombre, detail?.via?.numero]
    .map(displayValue)
    .join(" ");
}

/**
 * Componente para mostrar detalles de ubicaciones de contenedores. Muestra direccion y lista de contenedores.
 */
export default function ContainerDetail({
  detail,
  loading,
  error,
  onClose,
  onRetry,
}) {
  if (loading) return <p className={styles.status} role="status">Cargando detalle…</p>;
  if (error) {
    return (
      <section className={styles.detail} role="alert">
        <p className={styles.error}>{error}</p>
        <Button type="button" variant="ghost" onClick={onRetry}>Reintentar</Button>
      </section>
    );
  }
  if (!detail) return null;

  return (
    <section className={styles.detail} aria-labelledby="container-detail-title">
      <div className={styles.detailHeader}>
        <h3 id="container-detail-title">{formatAddress(detail)}</h3>
        <Button type="button" variant="ghost" onClick={onClose}>Cerrar</Button>
      </div>
      {(detail.contenedores ?? []).length === 0 ? (
        <p className={styles.empty}>Esta ubicación no tiene contenedores.</p>
      ) : (
        <ul className={styles.detailList}>
          {detail.contenedores.map((item, index) => (
            <li key={`${item.tipo ?? "tipo"}-${index}`}>
              <strong>{displayValue(item.tipo)}</strong>
              <span>Modelo: {displayValue(item.modelo)}</span>
              <span>Descripción: {displayValue(item.descripcion)}</span>
              <span>Cantidad: {displayValue(item.cantidad)}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
