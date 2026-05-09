import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

export default function Dashboard() {
  const navigate = useNavigate();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  const statusColors = {
    draft: "#888",
    applied: "#6c63ff",
    followed_up: "#f0a500",
    replied: "#00c896",
    rejected: "#ff6b6b",
  };

  useEffect(() => {
    const userId = localStorage.getItem("userId");
    if (!userId) { navigate("/"); return; }
    axios.get(`http://localhost:5000/api/applications/${userId}`)
      .then(res => setApplications(res.data.applications))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const updateStatus = async (id, status) => {
    await axios.patch(`http://localhost:5000/api/applications/${id}`, { status });
    setApplications(prev =>
      prev.map(a => a._id === id ? { ...a, status } : a)
    );
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>My Applications</h1>
        <button style={styles.button} onClick={() => navigate("/agent")}>
          + New Application
        </button>
      </div>

      {loading && <p style={styles.empty}>Loading...</p>}
      {!loading && applications.length === 0 && (
        <p style={styles.empty}>No applications yet. Run the agent to get started.</p>
      )}

      <div style={styles.grid}>
        {applications.map(app => (
          <div key={app._id} style={styles.card}>
            <div style={styles.cardHeader}>
              <div>
                <p style={styles.company}>{app.company || "Unknown Company"}</p>
                <p style={styles.role}>{app.role || "Unknown Role"}</p>
              </div>
              <span style={{ ...styles.badge, background: statusColors[app.status] }}>
                {app.status}
              </span>
            </div>

            {app.coldEmail && (
              <p style={styles.preview}>
                {app.coldEmail.slice(0, 100)}...
              </p>
            )}

            <select
              style={styles.select}
              value={app.status}
              onChange={e => updateStatus(app._id, e.target.value)}
            >
              <option value="draft">Draft</option>
              <option value="applied">Applied</option>
              <option value="followed_up">Followed Up</option>
              <option value="replied">Replied</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
        ))}
      </div>
    </div>
  );
}

const styles = {
  container: {
    padding: "48px",
    minHeight: "100vh",
    background: "#0f0f0f",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "32px",
  },
  title: {
    fontSize: "28px",
    fontWeight: "700",
    color: "#fff",
  },
  button: {
    background: "#6c63ff",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    padding: "12px 20px",
    fontSize: "14px",
    fontWeight: "600",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
    gap: "20px",
  },
  card: {
    background: "#1a1a1a",
    border: "1px solid #2a2a2a",
    borderRadius: "12px",
    padding: "24px",
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  cardHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  company: {
    fontSize: "16px",
    fontWeight: "600",
    color: "#fff",
  },
  role: {
    fontSize: "13px",
    color: "#888",
    marginTop: "4px",
  },
  badge: {
    fontSize: "11px",
    fontWeight: "600",
    color: "#fff",
    padding: "4px 10px",
    borderRadius: "20px",
    textTransform: "uppercase",
  },
  preview: {
    fontSize: "13px",
    color: "#666",
    lineHeight: "1.5",
  },
  select: {
    background: "#111",
    border: "1px solid #2a2a2a",
    borderRadius: "6px",
    padding: "8px",
    color: "#aaa",
    fontSize: "13px",
    marginTop: "4px",
  },
  empty: {
    color: "#555",
    fontSize: "15px",
  },
};