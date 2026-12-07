import { useEffect, useState } from 'react';
import { icon } from 'leaflet';
import { LayerGroup, LayersControl, MapContainer, Marker, Popup, TileLayer } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import markerImage from 'leaflet/dist/images/marker-icon.png';
import markerImageRetina from 'leaflet/dist/images/marker-icon-2x.png';
import { getStationsRequest } from '../../api/stations.api';
import Button from '../../components/Button/Button';
import styles from './CityMap.module.css';

const MADRID_CENTER = [40.4168, -3.7038];
const STATION_ICON = icon({
  iconUrl: markerImage,
  iconRetinaUrl: markerImageRetina,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [0, -36],
});

function getStationPosition(station) {
  const coordinates = station.location?.coordinates;
  if (!Array.isArray(coordinates) || coordinates.length < 2) return null;

  // GeoJSON guarda longitud primero. Leaflet recibe latitud primero.
  const [longitude, latitude] = coordinates;
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;
  if (Math.abs(latitude) > 90 || Math.abs(longitude) > 180) return null;
  return [latitude, longitude];
}

export default function CityMap() {
  const [stations, setStations] = useState([]);
  const [status, setStatus] = useState('loading');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadStations() {
      try {
        const result = await getStationsRequest(controller.signal);
        const locations = result.flatMap((station) => {
          const position = getStationPosition(station);
          return position ? [{ ...station, position }] : [];
        });
        if (controller.signal.aborted) return;
        setStations(locations);
        setStatus('ready');
      } catch {
        if (!controller.signal.aborted) setStatus('error');
      }
    }

    loadStations();
    return () => controller.abort();
  }, [attempt]);

  function retry() {
    setStatus('loading');
    setAttempt((previous) => previous + 1);
  }

  return (
    <section>
      <h2 className={styles.title}>Mapa de Madrid</h2>
      <p>Selecciona una estación para consultar su nombre, tipo e identificador.</p>

      <div className={styles.mapFrame}>
        <MapContainer center={MADRID_CENTER} zoom={12} scrollWheelZoom={false} className={styles.map}>
          <TileLayer
            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
            maxZoom={19}
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          />
          <LayersControl position="topright" collapsed={false}>
            <LayersControl.Overlay checked name="Estaciones">
              <LayerGroup>
                {stations.map((station) => {
                  const name = station.nombre || 'Estación';
                  return (
                    <Marker
                      key={station._id}
                      position={station.position}
                      icon={STATION_ICON}
                      alt={name}
                    >
                      <Popup>
                        <strong>{name}</strong>
                        <dl className={styles.details}>
                          <dt>Tipo</dt>
                          <dd>{station.tipo || 'Sin especificar'}</dd>
                          <dt>ID</dt>
                          <dd>{station._id}</dd>
                        </dl>
                      </Popup>
                    </Marker>
                  );
                })}
              </LayerGroup>
            </LayersControl.Overlay>
          </LayersControl>
        </MapContainer>
      </div>

      {status === 'loading' && <p role="status">Cargando estaciones…</p>}
      {status === 'ready' && stations.length === 0 && (
        <p role="status">No hay estaciones con ubicación disponible.</p>
      )}
      {status === 'error' && (
        <div className={styles.notice}>
          <p role="alert">No se pudo cargar la capa de estaciones.</p>
          <Button type="button" variant="ghost" onClick={retry}>Reintentar</Button>
        </div>
      )}
    </section>
  );
}
