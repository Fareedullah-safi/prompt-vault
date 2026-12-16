export default function Spinner({ label = "Loading", size = "md" }) {
  return (
    <span
      className={`app-spinner-wrap app-spinner-${size}`}
      role={label ? "status" : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
    >
      <span className="app-spinner" aria-hidden="true" />
      {label && <span className="sr-only">{label}</span>}
    </span>
  );
}
