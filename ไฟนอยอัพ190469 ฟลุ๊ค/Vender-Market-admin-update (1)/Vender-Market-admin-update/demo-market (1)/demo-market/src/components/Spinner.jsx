export default function Spinner({ text = "Loading..." }) {
  return (
    <div className="spinner-overlay">
      <div className="spinner-content">
        <div className="spinner"></div>
        <p className="spinner-text">{text}</p>
      </div>
    </div>
  );
}
