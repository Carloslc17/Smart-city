import { useId } from "react";
import styles from "./FormField.module.css";

/**
 * Componente para mostrar un campo de formulario con etiqueta y mensaje de error.
 * - label: Texto de la etiqueta del campo.
 * - error: Mensaje de error a mostrar debajo del campo.
 * - inputProps: Propiedades adicionales para el elemento input.
 */

export default function FormField({ label, error, ...inputProps }) {
  const id = useId();
  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>{label}</label>
      <input id={id} className={styles.input} aria-invalid={!!error} {...inputProps} />
      {error && <span className={styles.error}>{error}</span>}
    </div>
  );
}