import styles from "./containers.module.css";

/**
 * Componente para mostrar resumen de ubicaciones y contenedores. 
 */
export default function SummaryCards({ summary, loading, error }) {
  if (loading) return <p className={styles.status} role="status">Cargando resumen…</p>;
  if (error) return <p className={styles.error} role="alert">{error}</p>;
  if (!summary || (summary.ubicaciones === 0 && summary.contenedores === 0)) {
    return <p className={styles.empty}>No hay datos para estos filtros.</p>;
  }

  return (
    <div className={styles.summaryGrid}>
      <article className={styles.summaryCard}>
        <span>Ubicaciones</span>
        <strong>{summary.ubicaciones}</strong>
      </article>
      <article className={styles.summaryCard}>
        <span>Contenedores</span>
        <strong>{summary.contenedores}</strong>
      </article>
    </div>
  );
}
