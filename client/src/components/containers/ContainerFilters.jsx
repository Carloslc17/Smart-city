import styles from "./containers.module.css";

export default function ContainerFilters({
  filters,
  options,
  loading,
  error,
  onChange,
}) {
  const tipos = options?.tipos_contenedor ?? [];

  return (
    <section className={styles.block} aria-labelledby="container-filters-title">
      <div className={styles.blockHeading}>
        <h3 id="container-filters-title">Filtros</h3>
      </div>
      {loading && <p className={styles.status} role="status">Cargando filtros…</p>}
      {error && <p className={styles.error} role="alert">{error}</p>}
      <div className={styles.filterGrid}>
        <div className={styles.field}>
          <label htmlFor="container-type">Tipo de contenedor</label>
          <select
            id="container-type"
            value={filters.tipo}
            placeholder="Ej. ENVASES"
            disabled={loading}
            onChange={(event) => onChange("tipo", event.target.value)}
          >
            <option value="">Todos</option>
            {tipos.map((tipo) => (
              <option key={tipo} value={tipo}>{tipo}</option>
            ))}
          </select>
        </div>
        <div className={styles.field}>
          <label htmlFor="district-code">Código de distrito</label>
          <input
            id="district-code"
            type="number"
            min="1"
            step="1"
            placeholder="Ej. 1"
            value={filters.distrito_cod}
            onChange={(event) => onChange("distrito_cod", event.target.value)}
          />
        </div>
        <div className={styles.field}>
          <label htmlFor="street-name">Calle</label>
          <input
            id="street-name"
            type="search"
            placeholder="Ej. Toledo"
            value={filters.calle}
            onChange={(event) => onChange("calle", event.target.value)}
          />
        </div>
      </div>
      {!loading && !error && tipos.length === 0 && (
        <p className={styles.empty}>No hay opciones de filtro disponibles.</p>
      )}
    </section>
  );
}
