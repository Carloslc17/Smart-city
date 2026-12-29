import { Link } from "react-router-dom";
import styles from "./Dashboard.module.css";

const categories = [
  {
    title: "Movilidad",
    description: "Datos de movilidad urbana y transporte.",
    accent: "mobility",
    links: [
      { title: "Tráfico", path: "/trafico", detail: "Intensidad y velocidad" },
      { title: "Aforos", path: "/aforos", detail: "Conteo por hora" },
      { title: "Patinetes", path: "/patinetes", detail: "Disponibilidad" },
    ],
  },
  {
    title: "Medio Ambiente",
    description: "Información ambiental de la ciudad.",
    accent: "environment",
    links: [
      { title: "Calidad del aire", path: "/aire", detail: "Estaciones y magnitudes" },
      { title: "Contenedores", path: "/containers", detail: "Ubicación y capacidad" },
    ],
  },
  {
    title: "Seguridad",
    description: "Incidencias y seguridad vial.",
    accent: "security",
    links: [
      { title: "Seguridad vial", path: "/seguridad-vial", detail: "Accidentes registrados" },
      { title: "Multas", path: "/multas", detail: "Denuncias y calificaciones" },
      { title: "Mapa de calor", path: "/mapa/accidentes", detail: "Distribución de accidentes" },
    ],
  },
  {
    title: "Población",
    description: "Información demográfica municipal.",
    accent: "population",
    links: [
      { title: "Censo", path: "/censo", detail: "Datos de población" },
    ],
  },
  {
    title: "Mapa",
    description: "Mapa de la ciudad.",
    accent: "map",
    links: [
      { title: "Mapa de Madrid", path: "/mapa", detail: "Explorar la ciudad" },
    ],
  },
];

export default function Dashboard() {
  return (
    <section className={styles.home}>
      <div className={styles.heading}>
        <div>
          <p className="eyebrow">Panel de ciudad</p>
          <h2>Resumen urbano</h2>
          <p className={styles.subtitle}>Selecciona una categoría para consultar los datos de la ciudad.</p>
        </div>

      </div>

      <div className={styles.categories}>
        {categories.map((category) => (
          <article className={`${styles.category} ${styles[category.accent]}`} key={category.title}>
            <header className={styles.categoryHeader}>
              <div>
                <h3>{category.title}</h3>
                <p>{category.description}</p>
              </div>
              <span className={styles.categoryMark} aria-hidden="true" />
            </header>
            <div className={styles.links}>
              {category.links.map((link) => (
                <Link className={styles.linkCard} to={link.path} key={link.path}>
                  <span>
                    <strong>{link.title}</strong>
                    <small>{link.detail}</small>
                  </span>
                  <b aria-hidden="true">→</b>
                </Link>
              ))}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
