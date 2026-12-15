import { NavLink } from 'react-router-dom';
import styles from './CityMap.module.css';

export default function MapNavigation() {
  return (
    <nav className={styles.mapNavigation} aria-label="Vistas del mapa">
      <NavLink to="/mapa" end>Mapa de Madrid</NavLink>
      <NavLink to="/mapa/accidentes">Mapa de calor</NavLink>
    </nav>
  );
}
