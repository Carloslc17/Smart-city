import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { divIcon } from 'leaflet';
import {
  LayerGroup, LayersControl, MapContainer, Marker, Popup, TileLayer, useMapEvents,
} from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { getStationsRequest } from '../../api/stations.api';
import Button from '../../components/Button/Button';
import TransportLayer from './TransportLayer';
import { getMapPosition } from './mapCoordinates';
import styles from './CityMap.module.css';

const MADRID_CENTER = [40.4168, -3.7038];
const TRAFFIC_MIN_ZOOM = 14;
const STATION_TYPES = {
  aire: 'Calidad del aire',
  trafico: 'Puntos de medida de tráfico',
};
const TRANSPORT_MODES = {
  autobus: 'Autobús urbano',
  interurbano: 'Autobús interurbano',
  metro: 'Metro',
  metroligero: 'Metro ligero',
  cercanias: 'Cercanías',
  taxi: 'Taxi',
};
const STATION_ICON = divIcon({
  className: styles.stationDot,
  iconSize: [20, 20],
  iconAnchor: [10, 10],
  popupAnchor: [0, -8],
});

function StationMarkers({ stations, type }) {
  const [bounds, setBounds] = useState(null);
  const map = useMapEvents({
    moveend(event) {
      setBounds(event.target.getBounds());
    },
  });
  if (type === 'trafico' && map.getZoom() < TRAFFIC_MIN_ZOOM) return null;

  const visibleBounds = bounds ?? map.getBounds();

  return stations
    .filter((station) => station.tipo === type && visibleBounds.contains(station.position))
    .map((station) => {
      const name = station.nombre || STATION_TYPES[type];
      return (
        <Marker key={station._id} position={station.position} icon={STATION_ICON} title={name}>
          <Popup>
            <strong>{name}</strong>
            <dl className={styles.details}>
              <dt>Tipo</dt>
              <dd>{STATION_TYPES[type]}</dd>
              {station.tipo_elem && (
                <>
                  <dt>Red</dt>
                  <dd>{station.tipo_elem === 'URB' ? 'Urbana' : station.tipo_elem}</dd>
                </>
              )}
              <dt>ID</dt>
              <dd>{station._id}</dd>
            </dl>
          </Popup>
        </Marker>
      );
    });
}

export default function CityMap() {
  const [stations, setStations] = useState([]);
  const [selectedType, setSelectedType] = useState('');
  const [transportMode, setTransportMode] = useState('');
  const [status, setStatus] = useState('loading');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadStations() {
      try {
        const result = await getStationsRequest(controller.signal);
        const locations = result.flatMap((station) => {
          if (!Object.hasOwn(STATION_TYPES, station.tipo)) return [];
          const position = getMapPosition(station.location);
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

  const hasSelectedStations = stations.some((station) => station.tipo === selectedType);

  return (
    <section>
      <h2 className={styles.title}>Mapa de Madrid</h2>
      <Link to="/mapa/accidentes">Mapa de calor de accidentes</Link>
      <div className={styles.filters}>
        <label htmlFor="station-type">Tipo de estación</label>
        <select
          id="station-type"
          value={selectedType}
          onChange={(event) => setSelectedType(event.target.value)}
        >
          <option value="">-------------</option>
          {Object.entries(STATION_TYPES).map(([type, label]) => (
            <option key={type} value={type}>{label}</option>
          ))}
        </select>
        <label htmlFor="transport-mode">Transporte</label>
        <select
          id="transport-mode"
          value={transportMode}
          onChange={(event) => setTransportMode(event.target.value)}
        >
          <option value="">-------------</option>
          {Object.entries(TRANSPORT_MODES).map(([mode, label]) => (
            <option key={mode} value={mode}>{label}</option>
          ))}
        </select>
      </div>
      {selectedType === 'trafico' && <p>Acerca el mapa para ver los puntos de tráfico de la zona.</p>}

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
                {selectedType && <StationMarkers stations={stations} type={selectedType} />}
              </LayerGroup>
            </LayersControl.Overlay>
          </LayersControl>
          {transportMode && (
            <TransportLayer key={transportMode} mode={transportMode} label={TRANSPORT_MODES[transportMode]} />
          )}
        </MapContainer>
      </div>

      {status === 'loading' && <p role="status">Cargando estaciones…</p>}
      {status === 'ready' && selectedType && !hasSelectedStations && (
        <p role="status">No hay estaciones de este tipo con ubicación disponible.</p>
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
