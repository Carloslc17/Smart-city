import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import ProtectedRoute from "../components/ProtectedRoute/ProtectedRoute";
import PublicOnlyRoute from "../components/PublicOnlyRoute/PublicOnlyRoute";
import AppLayout from "../components/AppLayout/AppLayout";
import Login from "../pages/Login/Login";
import Register from "../pages/Register/Register";
import Dashboard from "../pages/Dashboard/Dashboard";
import Traffic from "../pages/Traffic/Traffic";
import AirQuality from "../pages/AirQuality/AirQuality";
import Accidents from "../pages/Accidents/Accidents";
import Census from "../pages/Census/Census";
import ContainersDashboard from "../pages/Containers/ContainersDashboard";
import Fines from "../pages/Fines/Fines";
import Scooters from "../pages/Scooters/Scooters";
import Aforos from "../pages/Aforos/Aforos";
import NotFound from "../pages/NotFound/NotFound";

const CityMap = lazy(() => import("../pages/CityMap/CityMap"));
const AccidentHeatMap = lazy(() => import("../pages/CityMap/AccidentHeatMap"));

export default function AppRouter() {
  return (
    <Routes>
      {/* Solo para no autenticados */}
      <Route element={<PublicOnlyRoute />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Route>

      {/* Solo para autenticados */}
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/trafico" element={<Traffic />} />
          <Route path="/aire" element={<AirQuality />} />
          <Route path="/seguridad-vial" element={<Accidents />} />
          <Route path="/censo" element={<Census />} />
          <Route path="/containers" element={<ContainersDashboard />} />
          <Route path="/multas" element={<Fines />} />
          <Route path="/patinetes" element={<Scooters />} />
          <Route path="/aforos" element={<Aforos />} />
          <Route path="/mapa" element={
            <Suspense fallback={<p role="status">Cargando mapa…</p>}>
              <CityMap />
            </Suspense>
          } />
          <Route path="/mapa/accidentes" element={
            <Suspense fallback={<p role="status">Cargando mapa.</p>}>
              <AccidentHeatMap />
            </Suspense>
          } />
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
