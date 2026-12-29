import { Link } from "react-router-dom";
import styles from "./Dashboard.module.css";

const areas = [
  {
    title: "Tráfico",
    description: "Consulta mediciones de intensidad y velocidad por punto y periodo.",
    path: "/trafico",
    label: "Abrir tráfico",
  },
  {
    title: "Calidad del aire",
    description: "Explora registros horarios por estación y magnitud.",
    path: "/aire",
    label: "Abrir calidad del aire",
  },
  {
    title: "Seguridad vial",
    description: "Revisa los accidentes registrados y su distribución diaria.",
    path: "/seguridad-vial",
    label: "Abrir seguridad vial",
  },
  {
    title: "Multas",
    description: "Consulta las multas por fecha de denuncia y calificación.",
    path: "/multas",
    label: "Abrir multas",
  },
  {
    title: "Patinetes",
    description: "Consulta el total de patinetes disponibles por proveedor.",
    path: "/patinetes",
    label: "Abrir patinetes",
  },
  {
    title: "Aforos",
    description: "Consulta el conteo medio de personas y bicicletas por hora.",
    path: "/aforos",
    label: "Abrir aforos",
  },
];

const areas2 = [
  {
    title: "Contenedores",
    description: "Consulta la ubicación y numero de los contenedores de residuos.",
    path: "/containers",
    label: "Abrir contenedores",
  }
]

export default function Dashboard() {
  return (
    <section className={styles.home}>
      <p className="eyebrow">Panel de ciudad</p>
      <h2 className={styles.title}>Resumen urbano</h2>
      <p>Elige un área para consultar sus datos y aplicar filtros.</p>
      <div className={styles.cards}>
        {areas.map((area) => (
          <article className={styles.card} key={area.path}>
            <span className={styles.cardAccent} aria-hidden="true" />
            <h3>{area.title}</h3>
            <p>{area.description}</p>
            <Link to={area.path}>{area.label} <span aria-hidden="true">→</span></Link>
          </article>
        ))}
        <Link className={styles.mapLink} to="/mapa">
          Mapa de Madrid <span aria-hidden="true">→</span>
        </Link>
        {areas2.map((area) => (
          <article className={styles.card} key={area.path}>
            <span className={styles.cardAccent} aria-hidden="true" />
            <h3>{area.title}</h3>
            <p>{area.description}</p>
            <Link to={area.path}>{area.label} <span aria-hidden="true">→</span></Link>
          </article>
        ))}
      </div>
    </section>
  );
}
