import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import Button from "../Button/Button";
import styles from "./AppLayout.module.css";

// Diseno principal de las paginas de la aplicacion. Contiene la barra de navegacion y el contenedor principal de contenido.
export default function AppLayout() {
  const { user, logout } = useAuth();
  return (
    <div className={styles.shell}>
      <header className={styles.navbar}>
        <div className={styles.brandGroup}>
          <strong>Smart City</strong>
          <nav className={styles.navigation} aria-label="Navegación principal">
            <NavLink to="/" end>Resumen</NavLink>
            <NavLink to="/trafico">Tráfico</NavLink>
            <NavLink to="/aire">Aire</NavLink>
            <NavLink to="/seguridad-vial">Seguridad vial</NavLink>
            <NavLink to="/censo">Censo</NavLink>
            <NavLink to="/containers">Contenedores</NavLink>
            <NavLink to="/multas">Multas</NavLink>
            <NavLink to="/patinetes">Patinetes</NavLink>
            <NavLink to="/aforos">Aforos</NavLink>
            <NavLink to="/mapa">Mapa</NavLink>
          </nav>
        </div>
        <div className={styles.right}>
          <span>{user.username}</span>
          <Button variant="ghost" onClick={logout}>Salir</Button>
        </div>
      </header>
      <main className={styles.content}>
        <Outlet />
      </main>
    </div>
  );
}
