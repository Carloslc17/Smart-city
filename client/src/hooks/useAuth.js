import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";

// Lee la sesión del AuthProvider más cercano en el árbol de componentes.
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth debe usarse dentro de <AuthProvider>");
  return context;
}