import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import styles from "./containers.module.css";

/**
 * Componente para mostrar gráfico de barras con tipos de contenedores y sus cantidades.
 */
export default function ContainerTypesChart({ types, loading, error }) {
  if (loading) return <p className={styles.status} role="status">Cargando gráfico de tipos…</p>;
  if (error) return <p className={styles.error} role="alert">{error}</p>;
  if (!types?.length) return <p className={styles.empty}>No hay tipos para estos filtros.</p>;

  const data = types.map((item) => ({
    tipo: item.tipo ?? "Sin dato",
    cantidad: Number(item.cantidad) || 0,
  }));

  return (
    <section className={styles.block} aria-label="Contenedores por tipo">
      <div className={styles.blockHeading}>
        <h3>Contenedores por tipo</h3>
      </div>
      <div className={styles.chartWrap}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 8, bottom: 8, left: 0 }}>
            <CartesianGrid stroke="var(--color-border)" strokeDasharray="4 4" />
            <XAxis dataKey="tipo" tick={{ fill: "var(--color-muted)", fontSize: 12 }} />
            <YAxis tick={{ fill: "var(--color-muted)", fontSize: 12 }} />
            <Tooltip
              cursor={{ fill: "rgba(18, 201, 236, 0.08)" }}
              contentStyle={{ background: "var(--color-surface)", borderColor: "var(--color-border)" }}
            />
            <Bar dataKey="cantidad" fill="var(--color-primary)" radius={[5, 5, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
