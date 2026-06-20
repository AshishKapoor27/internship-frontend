import { useState, useCallback } from "react";

const SCORE_COLOR = (score) => {
  if (score >= 80) return { bg: "#dcfce7", text: "#16a34a", label: "Strong Match" };
  if (score >= 60) return { bg: "#fef9c3", text: "#ca8a04", label: "Good Match" };
  return { bg: "#fee2e2", text: "#dc2626", label: "Partial Match" };
};

const DOMAIN_ICONS = {
  "Software": "💻", "Data Science": "📊", "Marketing": "📣",
  "Design": "🎨", "Finance": "💰", "General": "🔍",
};

export default function App() {
  const [tab, setTab] = useState("upload");
  const [file, setFile] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState("");
  const [profile, setProfile] = useState(null);
  const [results, setResults] = useState([]);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const LOADING_STEPS = [
    "📄 Reading your CV...",
    "🤖 Extracting skills with AI...",
    "🔍 Searching internship portals...",
    "⭐ Scoring & ranking matches...",
    "✅ Almost done!",
  ];

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setDragging(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped?.type === "application/pdf") setFile(dropped);
    else setError("Please upload a PDF file.");
  }, []);

  const handleSubmit = async () => {
    if (!file) return;
    setLoading(true);
    setError("");
    setProfile(null);
    setResults([]);
    let step = 0;
    setLoadingStep(LOADING_STEPS[0]);
    const interval = setInterval(() => {
      step = Math.min(step + 1, LOADING_STEPS.length - 1);
      setLoadingStep(LOADING_STEPS[step]);
    }, 1800);
    try {
      const formData = new FormData();
      formData.append("cv", file);
      const res = await fetch("http://localhost:5000/recommend", { method: "POST", body: formData });
      const data = await res.json();
      clearInterval(interval);
      if (data.error) {
        setError(data.error);
      } else {
        setProfile(data.profile);
        setResults(data.results || []);
        setTab("results");
      }
    } catch (e) {
      clearInterval(interval);
      setError("Could not connect to backend. Is Flask running on port 5000?");
    }
    setLoading(false);
  };

  const filteredResults = results.filter((job) => {
    const matchesFilter =
      filter === "all" ||
      (filter === "strong" && job.score >= 80) ||
      (filter === "good" && job.score >= 60 && job.score < 80);
    const matchesSearch =
      !searchQuery ||
      job.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.description?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(135deg, #f0f4ff 0%, #faf5ff 50%, #f0fdf4 100%)", fontFamily: "'Inter', system-ui, sans-serif" }}>

      {/* Navbar */}
      <nav style={{ background: "rgba(255,255,255,0.85)", backdropFilter: "blur(12px)", borderBottom: "1px solid #e5e7eb", padding: "0 2rem", display: "flex", alignItems: "center", justifyContent: "space-between", height: 60, position: "sticky", top: 0, zIndex: 100 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 32, height: 32, borderRadius: 8, background: "linear-gradient(135deg, #6366f1, #8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, color: "#fff" }}>✓</div>
          <span style={{ fontWeight: 700, fontSize: 15, color: "#1e1b4b" }}>PM Internship Recommender</span>
        </div>
        <div style={{ display: "flex", gap: 4 }}>
          {["upload", "results", "browse"].map((t) => (
            <button key={t} onClick={() => setTab(t)}
              style={{ padding: "6px 16px", borderRadius: 20, border: "none", cursor: "pointer", fontSize: 13, fontWeight: 500, background: tab === t ? "linear-gradient(135deg, #6366f1, #8b5cf6)" : "transparent", color: tab === t ? "#fff" : "#6b7280" }}>
              {t === "upload" ? "Upload CV" : t === "results" ? `Results ${results.length > 0 ? `(${results.length})` : ""}` : "Browse"}
            </button>
          ))}
        </div>
      </nav>

      <div style={{ maxWidth: 960, margin: "0 auto", padding: "2rem 1rem" }}>

        {/* UPLOAD TAB */}
        {tab === "upload" && (
          <div>
            <div style={{ textAlign: "center", marginBottom: "2.5rem" }}>
              <div style={{ fontSize: 40, marginBottom: 12 }}>🎯</div>
              <h1 style={{ fontSize: "2rem", fontWeight: 800, color: "#1e1b4b", margin: "0 0 8px" }}>Find Your Perfect Internship</h1>
              <p style={{ color: "#6b7280", fontSize: 15, maxWidth: 480, margin: "0 auto" }}>Upload your CV and our AI will analyze your skills, then find and rank the best matching internships.</p>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "2rem" }}>
              {[
                ["🤖", "AI Skill Extraction", "Claude reads your CV and identifies your real skills"],
                ["🔍", "Smart Search", "Searches internship portals based on your actual profile"],
                ["⭐", "Relevance Scoring", "Every result is scored 0–100 for how well it matches you"],
                ["🏷️", "Skill Tags", "See which skills match each internship before applying"]
              ].map(([icon, title, desc]) => (
                <div key={title} style={{ background: "#fff", borderRadius: 12, padding: "1rem", border: "1px solid #e5e7eb", display: "flex", gap: 12 }}>
                  <div style={{ fontSize: 20 }}>{icon}</div>
                  <div>
                    <div style={{ fontWeight: 600, color: "#1e1b4b", fontSize: 13, marginBottom: 3 }}>{title}</div>
                    <div style={{ color: "#6b7280", fontSize: 12, lineHeight: 1.5 }}>{desc}</div>
                  </div>
                </div>
              ))}
            </div>

            <div style={{ background: "#fff", borderRadius: 16, padding: "2rem", border: "1px solid #e5e7eb", boxShadow: "0 4px 24px rgba(99,102,241,0.08)" }}>
              <h2 style={{ fontWeight: 700, fontSize: 18, color: "#1e1b4b", marginBottom: "1rem" }}>Upload Your CV</h2>

              <div
                onDrop={handleDrop}
                onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
                onClick={() => document.getElementById("cv-input").click()}
                style={{ border: `2px dashed ${dragging ? "#6366f1" : file ? "#10b981" : "#d1d5db"}`, borderRadius: 12, padding: "2.5rem", textAlign: "center", cursor: "pointer", background: dragging ? "#f0f4ff" : file ? "#f0fdf4" : "#fafafa", transition: "all 0.2s", marginBottom: "1rem" }}>
                <input id="cv-input" type="file" accept=".pdf" hidden onChange={(e) => setFile(e.target.files[0])} />
                <div style={{ fontSize: 36, marginBottom: 8 }}>{file ? "✅" : "📄"}</div>
                <div style={{ fontWeight: 600, color: "#1e1b4b", marginBottom: 4 }}>{file ? file.name : "Drop your CV here or click to browse"}</div>
                <div style={{ color: "#9ca3af", fontSize: 13 }}>{file ? `${(file.size / 1024).toFixed(1)} KB · PDF` : "PDF files only · Maximum 10MB"}</div>
                {file && <button onClick={(e) => { e.stopPropagation(); setFile(null); }} style={{ marginTop: 8, background: "none", border: "1px solid #fca5a5", color: "#ef4444", borderRadius: 6, padding: "2px 10px", fontSize: 12, cursor: "pointer" }}>Remove</button>}
              </div>

              {error && <div style={{ background: "#fef2f2", border: "1px solid #fca5a5", borderRadius: 8, padding: "10px 14px", color: "#dc2626", fontSize: 13, marginBottom: "1rem" }}>⚠️ {error}</div>}

              {loading ? (
                <div style={{ textAlign: "center", padding: "1rem" }}>
                  <div style={{ display: "inline-block", width: 36, height: 36, border: "3px solid #e5e7eb", borderTop: "3px solid #6366f1", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
                  <div style={{ marginTop: 12, color: "#6366f1", fontWeight: 600, fontSize: 14 }}>{loadingStep}</div>
                  <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
                </div>
              ) : (
                <button onClick={handleSubmit} disabled={!file}
                  style={{ width: "100%", padding: "12px", borderRadius: 10, border: "none", cursor: file ? "pointer" : "not-allowed", fontWeight: 600, fontSize: 15, background: file ? "linear-gradient(135deg, #6366f1, #8b5cf6)" : "#e5e7eb", color: file ? "#fff" : "#9ca3af" }}>
                  🚀 Analyze CV & Find Internships
                </button>
              )}
            </div>
          </div>
        )}

        {/* RESULTS TAB */}
        {tab === "results" && (
          <div>
            {profile && (
              <div style={{ background: "linear-gradient(135deg, #6366f1, #8b5cf6)", borderRadius: 16, padding: "1.5rem", color: "#fff", marginBottom: "1.5rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 }}>
                  <div>
                    <div style={{ fontSize: 11, opacity: 0.8, marginBottom: 4, textTransform: "uppercase", letterSpacing: 1 }}>Your Profile</div>
                    <div style={{ fontWeight: 700, fontSize: 18 }}>{profile.education || "Student"}</div>
                    <div style={{ opacity: 0.85, fontSize: 13, marginTop: 2 }}>
                      {(profile.domains || []).map(d => `${DOMAIN_ICONS[d] || "🔹"} ${d}`).join(" · ")} · {profile.experience_level}
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: 11, opacity: 0.8, marginBottom: 6 }}>Extracted Skills</div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                      {(profile.skills || []).slice(0, 8).map(skill => (
                        <span key={skill} style={{ background: "rgba(255,255,255,0.2)", borderRadius: 20, padding: "3px 10px", fontSize: 12, fontWeight: 500 }}>{skill}</span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div style={{ display: "flex", gap: 10, marginBottom: "1.2rem", flexWrap: "wrap", alignItems: "center" }}>
              <input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="🔍 Search results..."
                style={{ flex: 1, minWidth: 180, padding: "8px 14px", borderRadius: 8, border: "1px solid #d1d5db", fontSize: 14, outline: "none" }} />
              {["all", "strong", "good"].map(f => (
                <button key={f} onClick={() => setFilter(f)}
                  style={{ padding: "7px 16px", borderRadius: 20, border: "1px solid #d1d5db", cursor: "pointer", fontSize: 13, fontWeight: 500, background: filter === f ? "#6366f1" : "#fff", color: filter === f ? "#fff" : "#374151" }}>
                  {f === "all" ? `All (${results.length})` : f === "strong" ? `⭐ Strong (${results.filter(r => r.score >= 80).length})` : `✅ Good (${results.filter(r => r.score >= 60 && r.score < 80).length})`}
                </button>
              ))}
            </div>

            {filteredResults.length === 0 ? (
              <div style={{ textAlign: "center", padding: "3rem", color: "#9ca3af" }}>
                <div style={{ fontSize: 36, marginBottom: 8 }}>🔍</div>
                <div>No results match your filter. Try "All".</div>
              </div>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "1rem" }}>
                {filteredResults.map((job, i) => {
                  const scoreStyle = SCORE_COLOR(job.score);
                  return (
                    <div key={i} style={{ background: "#fff", borderRadius: 14, padding: "1.2rem", border: "1px solid #e5e7eb", boxShadow: "0 2px 12px rgba(0,0,0,0.05)", display: "flex", flexDirection: "column", gap: 10 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
                        <h3 style={{ fontWeight: 600, fontSize: 14, color: "#1e1b4b", margin: 0, lineHeight: 1.4, flex: 1 }}>{job.title}</h3>
                        <div style={{ background: scoreStyle.bg, color: scoreStyle.text, borderRadius: 20, padding: "2px 8px", fontSize: 11, fontWeight: 700, whiteSpace: "nowrap" }}>
                          {job.score}% · {scoreStyle.label}
                        </div>
                      </div>
                      <div style={{ fontSize: 12, color: "#6366f1", fontWeight: 500 }}>🌐 {job.source}</div>
                      <p style={{ color: "#6b7280", fontSize: 13, margin: 0, lineHeight: 1.5, display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{job.description}</p>
                      {job.match_reason && (
                        <div style={{ background: "#f0f4ff", borderRadius: 8, padding: "6px 10px", fontSize: 12, color: "#4f46e5" }}>💡 {job.match_reason}</div>
                      )}
                      {job.tags?.length > 0 && (
                        <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
                          {job.tags.map(tag => (
                            <span key={tag} style={{ background: "#f3f4f6", borderRadius: 20, padding: "2px 9px", fontSize: 11, color: "#374151", fontWeight: 500 }}>{tag}</span>
                          ))}
                        </div>
                      )}
                      <a href={job.link} target="_blank" rel="noopener noreferrer"
                        style={{ display: "block", textAlign: "center", padding: "8px", borderRadius: 8, background: "linear-gradient(135deg, #6366f1, #8b5cf6)", color: "#fff", textDecoration: "none", fontWeight: 600, fontSize: 13, marginTop: "auto" }}>
                        Apply Now →
                      </a>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* BROWSE TAB */}
        {tab === "browse" && (
          <div>
            <h2 style={{ fontWeight: 700, fontSize: 20, color: "#1e1b4b", margin: "0 0 6px" }}>Browse Internships</h2>
            <p style={{ color: "#6b7280", fontSize: 14, marginBottom: "1.5rem" }}>Curated internships across popular domains in India</p>
            <BrowseInternships />
          </div>
        )}

      </div>
    </div>
  );
}

function BrowseInternships() {
  const [selectedDomain, setSelectedDomain] = useState("All");

  const internships = [
    { company: "Tech Mahindra", position: "Full Stack Developer Intern", description: "Work on web applications using React, Node.js, and MongoDB.", skills: ["React", "Node.js", "JavaScript", "MongoDB"], location: "Pune", duration: "6 months", stipend: "₹25,000/month", domain: "Software" },
    { company: "Infosys", position: "Machine Learning Intern", description: "Build predictive models using Python and ML algorithms.", skills: ["Python", "Machine Learning", "Pandas", "TensorFlow"], location: "Bangalore", duration: "4 months", stipend: "₹30,000/month", domain: "Data Science" },
    { company: "Wipro Digital", position: "Marketing Analytics Intern", description: "Execute digital marketing campaigns and analyze performance.", skills: ["Digital Marketing", "Google Analytics", "SEO"], location: "Mumbai", duration: "3 months", stipend: "₹20,000/month", domain: "Marketing" },
    { company: "TCS", position: "Product Design Intern", description: "Design user interfaces for mobile and web applications.", skills: ["Figma", "Adobe XD", "User Research"], location: "Chennai", duration: "5 months", stipend: "₹22,000/month", domain: "Design" },
    { company: "HCL Technologies", position: "Security Analyst Intern", description: "Learn network security, vulnerability assessment, and incident response.", skills: ["Network Security", "Ethical Hacking", "Linux"], location: "Noida", duration: "6 months", stipend: "₹28,000/month", domain: "Software" },
    { company: "Accenture", position: "Business Analyst Intern", description: "Analyze business processes and identify improvements.", skills: ["Business Analysis", "Excel", "SQL"], location: "Hyderabad", duration: "4 months", stipend: "₹26,000/month", domain: "Finance" },
    { company: "IBM India", position: "DevOps Intern", description: "Work with AWS and Azure. Learn containerization and CI/CD.", skills: ["AWS", "Docker", "Kubernetes"], location: "Bangalore", duration: "6 months", stipend: "₹32,000/month", domain: "Software" },
    { company: "Deloitte", position: "Financial Planning Intern", description: "Support financial analysis and reporting for enterprise clients.", skills: ["Financial Modeling", "Excel", "PowerBI"], location: "Mumbai", duration: "4 months", stipend: "₹27,000/month", domain: "Finance" },
  ];

  const domains = ["All", ...new Set(internships.map(i => i.domain))];
  const filtered = selectedDomain === "All" ? internships : internships.filter(i => i.domain === selectedDomain);

  return (
    <div>
      <div style={{ display: "flex", gap: 8, marginBottom: "1.5rem", flexWrap: "wrap" }}>
        {domains.map(d => (
          <button key={d} onClick={() => setSelectedDomain(d)}
            style={{ padding: "6px 16px", borderRadius: 20, border: "1px solid #d1d5db", cursor: "pointer", fontSize: 13, fontWeight: 500, background: selectedDomain === d ? "#6366f1" : "#fff", color: selectedDomain === d ? "#fff" : "#374151" }}>
            {d}
          </button>
        ))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "1rem" }}>
        {filtered.map((job, i) => (
          <div key={i} style={{ background: "#fff", borderRadius: 14, padding: "1.2rem", border: "1px solid #e5e7eb" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: 14, color: "#1e1b4b" }}>{job.company}</div>
                <div style={{ color: "#6b7280", fontSize: 13 }}>{job.position}</div>
              </div>
              <span style={{ background: "#f0f4ff", color: "#6366f1", borderRadius: 20, padding: "2px 8px", fontSize: 11, fontWeight: 600 }}>{job.domain}</span>
            </div>
            <p style={{ color: "#6b7280", fontSize: 13, lineHeight: 1.5, margin: "0 0 10px" }}>{job.description}</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginBottom: 10 }}>
              {job.skills.map(s => <span key={s} style={{ background: "#f3f4f6", borderRadius: 20, padding: "2px 8px", fontSize: 11, color: "#374151" }}>{s}</span>)}
            </div>
            <div style={{ display: "flex", gap: 12, fontSize: 12, color: "#6b7280" }}>
              <span>📍 {job.location}</span>
              <span>⏱ {job.duration}</span>
              <span style={{ color: "#10b981", fontWeight: 600 }}>💰 {job.stipend}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}