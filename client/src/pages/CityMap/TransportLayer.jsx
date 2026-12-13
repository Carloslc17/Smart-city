import { useEffect, useState } from 'react';
import { divIcon } from 'leaflet';
import { LayerGroup, Marker, Popup, useMap, useMapEvents } from 'react-leaflet';
import { getTransportRequest } from '../../api/transport.api';
import { getMapPosition } from './mapCoordinates';
import styles from './CityMap.module.css';

const MIN_ZOOM = 15;
const MAX_POINTS = 300;
const TRANSPORT_ICON = divIcon({
  className: `${styles.stationDot} ${styles.transportDot}`,
  iconSize: [20, 20],
  iconAnchor: [10, 10],
  popupAnchor: [0, -8],
});

function getVisibleArea(map) {
  const bounds = map.getBounds();
  const [west, south, east, north] = [
    Math.max(-180, bounds.getWest()),
    Math.max(-90, bounds.getSouth()),
    Math.min(180, bounds.getEast()),
    Math.min(90, bounds.getNorth()),
  ];
  return {
    zoom: map.getZoom(),
    bbox: west < east && south < north ? [west, south, east, north].join(',') : '',
  };
}

export default function TransportLayer({ mode, label }) {
  const map = useMap();
  const [{ bbox, zoom }, setArea] = useState(() => getVisibleArea(map));
  const [result, setResult] = useState(null);
  const [attempt, setAttempt] = useState(0);

  useMapEvents({
    moveend: () => setArea(getVisibleArea(map)),
  });

  useEffect(() => {
    if (map.getZoom() < MIN_ZOOM) map.setZoom(MIN_ZOOM);
  }, [map]);

  const canLoad = zoom >= MIN_ZOOM && Boolean(bbox);

  useEffect(() => {
    if (!canLoad) return;
    const controller = new AbortController();

    async function loadPoints() {
      try {
        const points = await getTransportRequest(mode, bbox, MAX_POINTS + 1, controller.signal);
        if (!Array.isArray(points)) throw new Error('Respuesta de transporte no válida');
        if (!controller.signal.aborted) setResult({ bbox, attempt, points });
      } catch {
        if (!controller.signal.aborted) setResult({ bbox, attempt, error: true });
      }
    }

    loadPoints();
    return () => controller.abort();
  }, [mode, bbox, attempt, canLoad]);

  const currentResult = result?.bbox === bbox && result?.attempt === attempt ? result : null;

  if (zoom < MIN_ZOOM) return <div className={styles.transportStatus} role="status">Acerca el mapa para ver los puntos de transporte.</div>;
  if (!bbox) return null;
  if (currentResult?.error) {
    return (
      <div className={styles.transportStatus}>
        <span role="alert">No se pudo cargar el transporte.</span>
        <button type="button" onClick={() => setAttempt((previous) => previous + 1)}>Reintentar</button>
      </div>
    );
  }
  if (currentResult?.points.length === 0) {
    return <div className={styles.transportStatus} role="status">No hay puntos de este modo en la zona visible.</div>;
  }
  const visiblePoints = result?.points ?? [];
  return (
    <>
      {!currentResult && <div className={styles.transportStatus} role="status">Cargando transporte…</div>}
      {currentResult && visiblePoints.length > MAX_POINTS && (
        <div className={styles.transportStatus}>
          <span role="status">Mostrando {MAX_POINTS} puntos. Acerca el mapa para acotar la zona.</span>
          <button type="button" onClick={() => map.zoomIn()} disabled={zoom >= map.getMaxZoom()}>
            Acercar mapa
          </button>
        </div>
      )}
      <LayerGroup>
        {visiblePoints.slice(0, MAX_POINTS).map((point) => {
          const position = getMapPosition(point.location);
          if (!position) return null;
          const name = point.nombre || label;
          return (
            <Marker key={point._id} position={position} icon={TRANSPORT_ICON} title={name}>
              <Popup>
                <strong>{name}</strong>
                <dl className={styles.details}>
                  <dt>Modo</dt>
                  <dd>{label}</dd>
                  {point.descripcion && <><dt>Descripción</dt><dd>{point.descripcion}</dd></>}
                </dl>
              </Popup>
            </Marker>
          );
        })}
      </LayerGroup>
    </>
  );
}
