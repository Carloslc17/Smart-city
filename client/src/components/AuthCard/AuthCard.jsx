import styles from "./AuthCard.module.css";

/**
 * Componente para mostrar tarjeta de autenticación:
 * - title: Título de la tarjeta
 * - subtitle: Subtítulo de la tarjeta (opcional)
 * - children: Contenido de la tarjeta (formulario, botones, etc.)
 * - footer: Pie de la tarjeta (opcional)
 * 
 */
export default function AuthCard({ title, subtitle, children, footer }) {
  return (
    <main className={styles.wrapper}>
      <section className={styles.card}>
        <h1 className={styles.title}>{title}</h1>
        {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
        {children}
        {footer && <p className={styles.footer}>{footer}</p>}
      </section>
    </main>
  );
}