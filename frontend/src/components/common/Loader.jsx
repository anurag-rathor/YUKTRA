export default function Loader({ fullPage = false, text = "Loading…" }) {
  return (
    <div className={fullPage ? "loader full-page" : "loader"} role="status">
      <span className="spinner" aria-hidden="true" />
      <span>{text}</span>
    </div>
  );
}
