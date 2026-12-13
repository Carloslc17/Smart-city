import { useEffect, useState } from 'react';
import * as leaflet from 'leaflet';
import { MapContainer, TileLayer, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { getAccidentHeatPoints } from '../../api/urbanData.api';
import Button from '../../components/Button/Button';
import FormField from '../../components/FormField/FormField';
import { DEFAULT_FROM, toUtcDateFilters } from '../../utils/dashboardDates';
import MapNavigation from './MapNavigation';
import styles from './CityMap.module.css';

const INITIAL_PERIOD = { from: DEFAULT_FROM, to: '2051-01-31' };
const MADRID_CENTER = [40.4168, -3.7038];
const HEAT_GRADIENT = { 0.25: '#2563eb', 0.5: '#20c997', 0.75: '#ffcf36', 1: '#dc2626' };

function AccidentHeatLayer({ points, onError }) {
  const map = useMap();

  useEffect(() => {
    let active = true;
    let layer;

    // Leaflet.heat registra su capa en el objeto global de Leaflet.
    window.L ??= { ...leaflet };
    import('leaflet.heat')
      .then(() => {
        if (!active) return;
        layer = window.L.heatLayer(points, {
          radius: 25,
          blur: 16,
          maxZoom: 14,
          max: 4,
          gradient: HEAT_GRADIENT,
        }).addTo(map);
      })
      .catch(() => {
        if (active) onError(true);
      });

    return () => {
      active = false;
      layer?.remove();
    };
  }, [map, points, onError]);

  return null;
}

export default function AccidentHeatMap() {
  const [period, setPeriod] = useState(INITIAL_PERIOD);
  const [result, setResult] = useState(null);
  const [heatError, setHeatError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    getAccidentHeatPoints(toUtcDateFilters(period.from, period.to), controller.signal)
      .then((points) => {
        if (!Array.isArray(points)) throw new Error('Respuesta de accidentes no válida');
        if (!controller.signal.aborted) setResult({ period, points });
      })
      .catch(() => {
        if (!controller.signal.aborted) setResult({ period, error: true });
      });
    return () => controller.abort();
  }, [period]);

  function applyDates(event) {
    event.preventDefault();
    const dates = new FormData(event.currentTarget);
    setHeatError(false);
    setPeriod({ from: dates.get('from'), to: dates.get('to') });
  }

  const current = result?.period === period ? result : null;
  const points = current?.points ?? [];

  return (
    <section>
      <h2 className={styles.title}>Mapa de calor de accidentes</h2>
      <MapNavigation />
      <p>Los tonos cálidos indican una mayor concentración de accidentes registrados en el periodo.</p>

      <form className={styles.dateFilters} onSubmit={applyDates}>
        <FormField type="date" name="from" label="Desde" defaultValue={INITIAL_PERIOD.from} required />
        <FormField type="date" name="to" label="Hasta" defaultValue={INITIAL_PERIOD.to} required />
        <Button type="submit">Aplicar fechas</Button>
      </form>
      <p>Fechas en UTC. Puedes consultar hasta 366 días.</p>

      <div className={styles.mapFrame}>
        <MapContainer center={MADRID_CENTER} zoom={12} scrollWheelZoom={false} className={styles.map}>
          <TileLayer
            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
            maxZoom={19}
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          />
          {points.length > 0 && <AccidentHeatLayer points={points} onError={setHeatError} />}
        </MapContainer>
      </div>

      <div className={styles.heatLegend}>
        <span>Menor concentración</span>
        <span className={styles.heatScale} aria-hidden="true" />
        <span>Mayor concentración</span>
      </div>
      {!current && <p role="status">Cargando accidentes.</p>}
      {current?.error && (
        <p role="alert">No se pudieron cargar los accidentes. Revisa las fechas o vuelve a aplicarlas.</p>
      )}
      {heatError && <p role="alert">No se pudo dibujar la capa de calor.</p>}
      {current?.points && (
        <p role="status">
          {points.length > 0
            ? `${points.length.toLocaleString('es-ES')} accidentes con ubicación`
            : 'No hay accidentes con ubicación para esas fechas.'}
        </p>
      )}
    </section>
  );
}
