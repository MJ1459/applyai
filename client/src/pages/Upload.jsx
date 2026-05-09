import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

export default function Upload() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", targetRole: "" });
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    if (!file || !form.name || !form.email) {
      setError("Name, email and resume are required.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const formData = new FormData();
      formData.append("resume", file);
      formData.append("name", form.name);
      formData.append("email", form.email);
      formData.append("targetRole", form.targetRole);

      const res = await axios.post("http://localhost:5000/api/upload-resume", formData);
      localStorage.setItem("userId", res.data.userId);
      localStorage.setItem("userName", res.data.name);
      navigate("/agent");
    } catch (err) {
      setError(err.response?.data?.error || "Upload failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.title}>ApplyAI</h1>
        <p style={styles.subtitle}>Upload your resume to get started</p>

        <input
          style={styles.input}
          placeholder="Full Name"
          value={form.name}
          onChange={e => setForm({ ...form, name: e.target.value })}
        />
        <input
          style={styles.input}
          placeholder="Email"
          value={form.email}
          onChange={e => setForm({ ...form, email: e.target.value })}
        />
        <input
          style={styles.input}
          placeholder="Target Role (e.g. Product Manager)"
          value={form.targetRole}
          onChange={e => setForm({ ...form, targetRole: e.target.value })}
        />

        <label style={styles.fileLabel}>
          {file ? file.name : "Click to upload PDF resume"}
          <input
            type="file"
            accept=".pdf"
            style={{ display: "none" }}
            onChange={e => setFile(e.target.files[0])}
          />
        </label>

        {error && <p style={styles.error}>{error}</p>}

        <button style={styles.button} onClick={handleSubmit} disabled={loading}>
          {loading ? "Uploading..." : "Continue →"}
        </button>
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "#0f0f0f",
  },
  card: {
    background: "#1a1a1a",
    border: "1px solid #2a2a2a",
    borderRadius: "16px",
    padding: "48px",
    width: "100%",
    maxWidth: "480px",
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
  title: {
    fontSize: "32px",
    fontWeight: "700",
    color: "#fff",
  },
  subtitle: {
    color: "#888",
    marginBottom: "8px",
  },
  input: {
    background: "#111",
    border: "1px solid #2a2a2a",
    borderRadius: "8px",
    padding: "12px 16px",
    color: "#fff",
    fontSize: "14px",
    outline: "none",
  },
  fileLabel: {
    background: "#111",
    border: "1px dashed #444",
    borderRadius: "8px",
    padding: "16px",
    color: "#888",
    fontSize: "14px",
    cursor: "pointer",
    textAlign: "center",
  },
  button: {
    background: "#6c63ff",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    padding: "14px",
    fontSize: "16px",
    fontWeight: "600",
    marginTop: "8px",
  },
  error: {
    color: "#ff6b6b",
    fontSize: "13px",
  },
};