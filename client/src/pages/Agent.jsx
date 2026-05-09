import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function Agent() {
  const navigate = useNavigate();
  const [jdText, setJdText] = useState("");
  const [steps, setSteps] = useState([]);
  const [results, setResults] = useState(null);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState("");

  const stepLabels = {
    analyze_jd: "🔍 Analyzing job description...",
    tailor_resume: "✏️ Tailoring your resume...",
    research_company: "🏢 Researching the company...",
    draft_cold_email: "📧 Drafting cold email...",
    log_application: "💾 Saving application...",
    done: "✅ Done!",
  };

  const runAgent = () => {
    const userId = localStorage.getItem("userId");
    if (!userId || !jdText) {
      setError("Please paste a job description.");
      return;
    }
    setRunning(true);
    setSteps([]);
    setResults(null);
    setError("");

    const es = new EventSource(
      `http://localhost:5000/api/run-agent-stream?userId=${userId}&jdText=${encodeURIComponent(jdText)}`
    );

    es.onmessage = (e) => {
      const data = JSON.parse(e.data);
      if (data.error) {
        setError(data.error);
        setRunning(false);
        es.close();
      } else if (data.step === "done") {
        setResults(data.results);
        setSteps(prev => [...prev, "done"]);
        setRunning(false);
        es.close();
      } else {
        setSteps(prev => [...prev, data.step]);
      }
    };

    es.onerror = () => {
      setError("Connection lost. Please try again.");
      setRunning(false);
      es.close();
    };
  };

  const downloadPDF = () => {
    if (!results?.pdfBase64) return;
    const link = document.createElement("a");
    link.href = `data:application/pdf;base64,${results.pdfBase64}`;
    link.download = "tailored_resume.pdf";
    link.click();
  };

  return (
    <div style={styles.container}>
      <div style={styles.left}>
        <h2 style={styles.title}>Paste Job Description</h2>
        <textarea
          style={styles.textarea}
          placeholder="Paste the full job description here..."
          value={jdText}
          onChange={e => setJdText(e.target.value)}
        />
        {error && <p style={styles.error}>{error}</p>}
        <button style={styles.button} onClick={runAgent} disabled={running}>
          {running ? "Running..." : "Run ApplyAI →"}
        </button>
        <button style={styles.secondaryButton} onClick={() => navigate("/dashboard")}>
          View Dashboard
        </button>
      </div>

      <div style={styles.right}>
        <h2 style={styles.title}>Progress</h2>
        <div style={styles.steps}>
          {steps.map((step, i) => (
            <div key={i} style={styles.step}>
              {stepLabels[step] || step}
            </div>
          ))}
          {running && <div style={styles.stepPending}>⏳ Working...</div>}
        </div>

        {results && (
          <div style={styles.results}>
            <h3 style={styles.sectionTitle}>Cold Email</h3>
            <p style={styles.emailSubject}><strong>Subject:</strong> {results.cold_email?.subject}</p>
            <p style={styles.emailBody}>{results.cold_email?.body}</p>

            <h3 style={styles.sectionTitle}>Tailored Bullets</h3>
            <ul style={styles.bullets}>
              {results.tailored_bullets?.map((b, i) => (
                <li key={i} style={styles.bullet}>{b}</li>
              ))}
            </ul>

            <button style={styles.downloadButton} onClick={downloadPDF}>
              ⬇️ Download Tailored Resume PDF
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  container: {
    display: "flex",
    gap: "32px",
    padding: "48px",
    minHeight: "100vh",
    background: "#0f0f0f",
  },
  left: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
  right: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
  title: {
    fontSize: "22px",
    fontWeight: "600",
    color: "#fff",
  },
  textarea: {
    background: "#1a1a1a",
    border: "1px solid #2a2a2a",
    borderRadius: "8px",
    padding: "16px",
    color: "#fff",
    fontSize: "14px",
    height: "300px",
    resize: "vertical",
    outline: "none",
  },
  button: {
    background: "#6c63ff",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    padding: "14px",
    fontSize: "16px",
    fontWeight: "600",
  },
  secondaryButton: {
    background: "transparent",
    color: "#888",
    border: "1px solid #2a2a2a",
    borderRadius: "8px",
    padding: "12px",
    fontSize: "14px",
  },
  steps: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },
  step: {
    background: "#1a1a1a",
    border: "1px solid #2a2a2a",
    borderRadius: "8px",
    padding: "12px 16px",
    color: "#aaa",
    fontSize: "14px",
  },
  stepPending: {
    color: "#6c63ff",
    fontSize: "14px",
    padding: "8px 0",
  },
  results: {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
    marginTop: "16px",
  },
  sectionTitle: {
    fontSize: "16px",
    fontWeight: "600",
    color: "#fff",
    borderBottom: "1px solid #2a2a2a",
    paddingBottom: "8px",
  },
  emailSubject: {
    color: "#aaa",
    fontSize: "14px",
  },
  emailBody: {
    color: "#ccc",
    fontSize: "14px",
    lineHeight: "1.6",
    background: "#1a1a1a",
    padding: "16px",
    borderRadius: "8px",
  },
  bullets: {
    paddingLeft: "20px",
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },
  bullet: {
    color: "#ccc",
    fontSize: "14px",
    lineHeight: "1.5",
  },
  downloadButton: {
    background: "#1a1a1a",
    color: "#6c63ff",
    border: "1px solid #6c63ff",
    borderRadius: "8px",
    padding: "12px",
    fontSize: "14px",
    fontWeight: "600",
  },
  error: {
    color: "#ff6b6b",
    fontSize: "13px",
  },
};