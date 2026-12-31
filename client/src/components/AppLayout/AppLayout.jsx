import { NavLink, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import logo from "../../assets/logo.webp";
import Button from "../Button/Button";
import styles from "./AppLayout.module.css";

const navigationGroups = [
  {
    title: "Movilidad",
    links: [
      { label: "Tráfico", to: "/trafico", icon: "traffic" },
      { label: "Aforos", to: "/aforos", icon: "people" },
      { label: "Patinetes", to: "/patinetes", icon: "scooter" },
    ],
  },
  {
    title: "Medio Ambiente",
    links: [
      { label: "Calidad del aire", to: "/aire", icon: "air" },
      { label: "Contenedores", to: "/containers", icon: "container" },
    ],
  },
  {
    title: "Seguridad",
    links: [
      { label: "Seguridad vial", to: "/seguridad-vial", icon: "shield" },
      { label: "Multas", to: "/multas", icon: "fine" },
      { label: "Mapa de accidentes", to: "/mapa/accidentes", icon: "heat" },
    ],
  },
  {
    title: "Población",
    links: [{ label: "Censo", to: "/censo", icon: "population" }],
  },
];

function NavigationIcon({ name }) {
  const paths = {
    summary: <><path d="M3 11.5 12 4l9 7.5" /><path d="M5 10v10h14V10" /><path d="M9 20v-6h6v6" /></>,
    map: <><path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3Z" /><path d="M9 3v15M15 6v15" /></>,
    traffic: <><path d="M7 4h10l3 16H4Z" /><path d="M12 8v3M12 15v1" /></>,
    people: <><circle cx="9" cy="7" r="3" /><path d="M3 21v-2a6 6 0 0 1 12 0v2" /><path d="M16 4a3 3 0 0 1 0 6M17 13a5 5 0 0 1 4 5v3" /></>,
    scooter: <><circle cx="6" cy="18" r="3" /><circle cx="18" cy="18" r="3" /><path d="M9 18h6l-3-9h4l3 9M12 9 9 5H6" /></>,
    air: <><path d="M3 8h11a3 3 0 1 0-3-3M3 12h16a3 3 0 1 1-3 3M3 16h8a3 3 0 1 1-3 3" /></>,
    container: <><path d="M5 7h14l-1 14H6Z" /><path d="M3 7h18M9 7V4h6v3M9 11v6M15 11v6" /></>,
    shield: <><path d="M12 3 20 6v5c0 5-3.4 8.2-8 10-4.6-1.8-8-5-8-10V6Z" /><path d="m8.5 12 2.2 2.2 4.8-5" /></>,
    fine: <><path d="M5 3h14v18H5Z" /><path d="M8 8h8M8 12h8M8 16h5" /></>,
    heat: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1" /></>,
    population: <><circle cx="8" cy="8" r="3" /><circle cx="17" cy="9" r="2.5" /><path d="M2 21v-2a6 6 0 0 1 12 0v2M14 15a5 5 0 0 1 8 4v2" /></>,
  };

  return (
    <svg className={styles.navIcon} viewBox="0 0 24 24" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}

/**
 * Barra de navegacion lateral y cabecera de la aplicación.
 * Contienen enlaces a las diferentes secciones de la aplicación.
 */
export default function AppLayout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const isDashboard = location.pathname === "/";

  return (
    <div className={styles.shell}>
      <header className={styles.topbar}>
        <NavLink to="/" className={styles.brand} aria-label="Ir al resumen de Smart City">
          <img src={logo} alt="" />
          <span>Smart City</span>
        </NavLink>
        <div className={styles.topbarActions}>
          <span className={styles.user}>
            <span className={styles.avatar} aria-hidden="true">{user?.username?.charAt(0)?.toUpperCase() || "U"}</span>
            <span>{user?.username || "Usuario"}</span>
          </span>
          <Button variant="ghost" onClick={logout}>Cerrar Sesion</Button>
        </div>
      </header>

      <div className={styles.workspace}> 
        <aside className={styles.sidebar}>
          <nav aria-label="Navegación principal">
            <NavLink to="/" end className={({ isActive }) => `${styles.navItem} ${isActive ? styles.active : ""}`}>
              <NavigationIcon name="summary" />
              <span>Resumen</span>
            </NavLink>
            <NavLink to="/mapa" className={({ isActive }) => `${styles.navItem} ${isActive ? styles.active : ""}`}>
              <NavigationIcon name="map" />
              <span>Mapa</span>
            </NavLink>

            {navigationGroups.map((group) => (
              <section className={styles.navGroup} key={group.title}>
                <h2>{group.title}</h2>
                {group.links.map((link) => (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    className={({ isActive }) => `${styles.navItem} ${isActive ? styles.active : ""}`}
                  >
                    <NavigationIcon name={link.icon} />
                    <span>{link.label}</span>
                  </NavLink>
                ))}
              </section>
            ))}
          </nav>
        </aside>

        <main className={`${styles.content} ${isDashboard ? styles.dashboardContent : ""}`}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
