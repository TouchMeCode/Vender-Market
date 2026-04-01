import { useState } from "react";
import { mockPendingShops } from "../data/mockData";
import ToastContainer, { useToast } from "../components/Toast";
import Spinner from "../components/Spinner";

export default function AdminPanel() {
  const [shops, setShops] = useState(mockPendingShops);
  const [loading, setLoading] = useState(false);
  const { toasts, addToast } = useToast();

  const handleApprove = (id) => {
    setLoading(true);
    const shop = shops.find((s) => s.id === id);
    console.log("✅ Approving shop:", shop?.name);
    setTimeout(() => {
      setShops((prev) =>
        prev.map((s) => (s.id === id ? { ...s, status: "approved" } : s))
      );
      setLoading(false);
      addToast(`Shop "${shop?.name}" approved! ✅`);
    }, 1200);
  };

  const handleReject = (id) => {
    setLoading(true);
    const shop = shops.find((s) => s.id === id);
    console.log("❌ Rejecting shop:", shop?.name);
    setTimeout(() => {
      setShops((prev) =>
        prev.map((s) => (s.id === id ? { ...s, status: "rejected" } : s))
      );
      setLoading(false);
      addToast(`Shop "${shop?.name}" rejected`, "error");
    }, 1200);
  };

  const pending = shops.filter((s) => s.status === "pending");
  const approved = shops.filter((s) => s.status === "approved");
  const rejected = shops.filter((s) => s.status === "rejected");

  return (
    <div className="page-container">
      {loading && <Spinner text="Processing..." />}
      <ToastContainer toasts={toasts} />

      <div className="page-header animate-fade-in">
        <div>
          <h1 className="page-title">Admin Panel</h1>
          <p className="page-subtitle">Manage marketplace shops and approvals</p>
        </div>
      </div>

      {/* Stats */}
      <div className="stats-grid animate-fade-in">
        <div className="stat-card">
          <div className="stat-icon">⏳</div>
          <div className="stat-info">
            <span className="stat-value">{pending.length}</span>
            <span className="stat-label">Pending</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">✅</div>
          <div className="stat-info">
            <span className="stat-value">{approved.length}</span>
            <span className="stat-label">Approved</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">❌</div>
          <div className="stat-info">
            <span className="stat-value">{rejected.length}</span>
            <span className="stat-label">Rejected</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🏪</div>
          <div className="stat-info">
            <span className="stat-value">{shops.length}</span>
            <span className="stat-label">Total Shops</span>
          </div>
        </div>
      </div>

      {/* Pending */}
      <div className="card animate-fade-in" style={{ animationDelay: ".1s" }}>
        <div className="card-header">
          <h2>Pending Approval</h2>
          <span className="item-count">{pending.length} shop(s)</span>
        </div>
        {pending.length === 0 ? (
          <div className="empty-state-inline">
            <p>No pending shops right now 🎉</p>
          </div>
        ) : (
          <div className="shop-cards-grid">
            {pending.map((shop) => (
              <div key={shop.id} className="shop-card">
                <div className="shop-card-header">
                  <h3>{shop.name}</h3>
                  <span className="status-badge status-pending">Pending</span>
                </div>
                <div className="shop-card-body">
                  <p>👤 {shop.owner}</p>
                  <p>✉️ {shop.email}</p>
                  <p>📁 {shop.category}</p>
                  <p className="shop-desc">{shop.description}</p>
                  <p>📅 {shop.requestDate}</p>
                </div>
                <div className="shop-card-actions">
                  <button className="btn btn-success btn-sm" onClick={() => handleApprove(shop.id)}>
                    ✅ Approve
                  </button>
                  <button className="btn btn-danger btn-sm" onClick={() => handleReject(shop.id)}>
                    ✕ Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Approved */}
      {approved.length > 0 && (
        <div className="card animate-fade-in" style={{ animationDelay: ".2s" }}>
          <div className="card-header"><h2>Approved Shops</h2></div>
          <div className="shop-cards-grid">
            {approved.map((shop) => (
              <div key={shop.id} className="shop-card shop-card-approved">
                <div className="shop-card-header">
                  <h3>{shop.name}</h3>
                  <span className="status-badge status-active">Approved</span>
                </div>
                <div className="shop-card-body">
                  <p>👤 {shop.owner}</p>
                  <p>📁 {shop.category}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Rejected */}
      {rejected.length > 0 && (
        <div className="card animate-fade-in" style={{ animationDelay: ".3s" }}>
          <div className="card-header"><h2>Rejected Shops</h2></div>
          <div className="shop-cards-grid">
            {rejected.map((shop) => (
              <div key={shop.id} className="shop-card shop-card-rejected">
                <div className="shop-card-header">
                  <h3>{shop.name}</h3>
                  <span className="status-badge status-inactive">Rejected</span>
                </div>
                <div className="shop-card-body">
                  <p>👤 {shop.owner}</p>
                  <p>📁 {shop.category}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
