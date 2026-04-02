// App.jsx (complete)
import { useEffect, useState } from "react";
import { BrowserRouter as Router, Routes, Route, useNavigate } from "react-router-dom";
import axios from "axios";
import Dashboard from "./pages/Dashboard";
import ApplyJob from "./pages/ApplyJob";
import Profile from "./pages/Profile";
import Login from "./pages/Login";
import Register from "./pages/Register";
import { useLocation } from "react-router-dom";

// ---------- HOME PAGE ----------
function Home({ jobs, candidates }) {
  const countByStatus = (status) => candidates.filter(c => c.status === status).length;

  return (
    <div style={{ maxWidth: "900px", margin: "20px auto" }}>
      <h2 style={{ textAlign: "center", marginBottom: "20px" }}>Welcome, Admin! 👋</h2>
      <p style={{ textAlign: "center", color: "#555", marginBottom: "30px" }}>
        Manage all jobs and candidates from your dashboard. Add new jobs, view candidates, and update their status in real-time.
      </p>

      <div style={{ display: "flex", gap: "15px", flexWrap: "wrap", justifyContent: "center", marginBottom: "30px" }}>
        <Card title="Total Jobs" value={jobs.length} bgColor="#007bff" color="#fff" />
        <Card title="Total Candidates" value={candidates.length} bgColor="#28a745" color="#fff" />
        <Card title="Interviewing" value={countByStatus("Interview")} bgColor="#ffc107" color="#000" />
        <Card title="Offered" value={countByStatus("Offered")} bgColor="#17a2b8" color="#fff" />
      </div>

      <div style={{ backgroundColor: "#fff", padding: "20px", borderRadius: "10px", boxShadow: "0 2px 8px rgba(0,0,0,0.1)", marginBottom: "30px" }}>
        <h3>Quick Tips 📝</h3>
        <ul style={{ marginTop: "10px", color: "#555" }}>
          <li>Use <b>Add Job</b> to post new job openings.</li>
          <li>Go to <b>View Candidates</b> to check candidate applications and update status.</li>
          <li>Keep the candidate status updated for better tracking.</li>
          <li>Use the navigation bar to quickly move between pages.</li>
        </ul>
      </div>

      <div>
        <h3>Recent Jobs 📌</h3>
        {jobs.slice(-5).reverse().map(job => (
          <div key={job._id} style={{ backgroundColor: "#fff", padding: "10px", marginBottom: "10px", borderRadius: "8px", boxShadow: "0 1px 6px rgba(0,0,0,0.1)" }}>
            <h4>{job.title}</h4>
            <p><b>Company:</b> {job.company} | <b>Location:</b> {job.location}</p>
          </div>
        ))}
        {jobs.length === 0 && <p>No jobs added yet.</p>}
      </div>
    </div>
  );
}

// ---------- STAT CARD ----------
function Card({ title, value, bgColor, color }) {
  return (
    <div style={{ flex: "1", minWidth: "150px", padding: "15px", borderRadius: "10px", backgroundColor: bgColor, color, textAlign: "center", boxShadow: "0 2px 8px rgba(0,0,0,0.1)" }}>
      <h3>{title}</h3>
      <p style={{ fontSize: "24px", fontWeight: "bold" }}>{value}</p>
    </div>
  );
}

// ---------- ADD JOB PAGE ----------
function AddJob({ jobs, setJobs }) {
  const [newJob, setNewJob] = useState({ title: "", company: "", location: "" });
  const [searchTerm, setSearchTerm] = useState("");

  const handleChange = (e) => setNewJob({ ...newJob, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newJob.title || !newJob.company || !newJob.location) return alert("Please fill all fields");

    try {
      const res = await axios.post("http://localhost:5000/jobs", newJob);
      const addedJob = { ...res.data, statusCount: { Applied: 0, Interview: 0, Offered: 0, Rejected: 0 }, candidates: [] };
      const updatedJobs = [...jobs, addedJob];
      setJobs(updatedJobs);
      localStorage.setItem("jobs", JSON.stringify(updatedJobs));
      setNewJob({ title: "", company: "", location: "" });
    } catch (err) {
      console.log("Error adding job:", err);
      alert("Failed to add job.");
    }
  };

  const deleteJob = async (jobId) => {
    if (!window.confirm("Are you sure you want to delete this job?")) return;

    try {
      await axios.delete(`http://localhost:5000/jobs/${jobId}`);
      const updatedJobs = jobs.filter(job => job._id !== jobId);
      setJobs(updatedJobs);
      localStorage.setItem("jobs", JSON.stringify(updatedJobs));
    } catch (err) {
      console.log("Error deleting job:", err);
      alert("Failed to delete job.");
    }
  };

  const filteredJobs = jobs.filter(job =>
    job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    job.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
    job.location.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div style={{ maxWidth: "800px", margin: "20px auto", padding: "15px", backgroundColor: "#fff", borderRadius: "10px", boxShadow: "0 2px 8px rgba(0,0,0,0.1)" }}>
      <h2>Add New Job</h2>
      <form onSubmit={handleSubmit} style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
        <input type="text" name="title" placeholder="Job Title" value={newJob.title} onChange={handleChange} style={{ flex: "1", padding: "8px", borderRadius: "5px", border: "1px solid #ccc" }} />
        <input type="text" name="company" placeholder="Company" value={newJob.company} onChange={handleChange} style={{ flex: "1", padding: "8px", borderRadius: "5px", border: "1px solid #ccc" }} />
        <input type="text" name="location" placeholder="Location" value={newJob.location} onChange={handleChange} style={{ flex: "1", padding: "8px", borderRadius: "5px", border: "1px solid #ccc" }} />
        <button type="submit" style={{ padding: "8px 15px", borderRadius: "5px", border: "none", backgroundColor: "#28a745", color: "#fff", cursor: "pointer" }}>Add Job</button>
      </form>

      <div style={{ marginTop: "20px" }}>
        <input
          type="text"
          placeholder="Search jobs..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{ width: "100%", padding: "8px", marginBottom: "15px", borderRadius: "5px", border: "1px solid #ccc" }}
        />

        {filteredJobs.length > 0 ? filteredJobs.map(job => (
          <div key={job._id} style={{ backgroundColor: "#f8f9fa", padding: "10px", marginBottom: "10px", borderRadius: "8px", border: "1px solid #ddd", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <h4>{job.title}</h4>
              <p><b>Company:</b> {job.company} | <b>Location:</b> {job.location}</p>
            </div>
            <button onClick={() => deleteJob(job._id)} style={{ padding: "5px 10px", borderRadius: "5px", border: "none", backgroundColor: "#dc3545", color: "#fff", cursor: "pointer" }}>Delete</button>
          </div>
        )) : <p>No jobs found.</p>}
      </div>
    </div>
  );
}

// ---------- VIEW CANDIDATES ----------
function ViewCandidates({ jobs, setJobs }) {
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => fetchJobs(), []);

  const fetchJobs = () => {
    axios.get("http://localhost:5000/jobs-with-candidate-status")
      .then(res => {
        setJobs(res.data);
        localStorage.setItem("jobs", JSON.stringify(res.data));
      })
      .catch(err => console.log("Error fetching jobs:", err));
  };

  const statusColors = { Applied: "#e2e3e5", Interview: "#cfe2ff", Offered: "#d1e7dd", Rejected: "#f8d7da" };

  const updateStatus = async (candidateId, newStatus) => {
    try {
      await axios.put(`http://localhost:5000/update-candidate-status/${candidateId}`, { status: newStatus });
      fetchJobs();
    } catch (err) {
      console.log("Error updating candidate status:", err);
      alert("Failed to update status");
    }
  };

  const deleteCandidate = async (candidateId) => {
    if (!window.confirm("Are you sure you want to delete this candidate?")) return;
    try {
      await axios.delete(`http://localhost:5000/candidates/${candidateId}`);
      fetchJobs();
    } catch (err) {
      console.log("Error deleting candidate:", err);
      alert("Failed to delete candidate");
    }
  };

  const filteredJobs = jobs.map(job => ({
    ...job,
    candidates: job.candidates.filter(c => c.name.toLowerCase().includes(searchTerm.toLowerCase()))
  }));

  return (
    <div style={{ maxWidth: "1000px", margin: "20px auto", padding: "20px" }}>
      <input
        type="text"
        placeholder="Search candidates..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        style={{ width: "100%", padding: "8px", marginBottom: "15px", borderRadius: "5px", border: "1px solid #ccc" }}
      />

      <div style={{ display: "flex", flexWrap: "wrap", gap: "20px", justifyContent: "center" }}>
        {filteredJobs.map(job => (
          <div key={job._id} style={{ width: "300px", backgroundColor: "#fff", borderRadius: "10px", padding: "15px", boxShadow: "0 4px 12px rgba(0,0,0,0.1)" }}>
            <h3>{job.title}</h3>
            <p><b>Company:</b> {job.company}</p>
            <p><b>Location:</b> {job.location}</p>
            <div style={{ display: "flex", gap: "5px", flexWrap: "wrap", margin: "10px 0" }}>
              {Object.keys(job.statusCount).map(status => (
                <span key={status} style={{ padding: "5px 10px", borderRadius: "20px", backgroundColor: statusColors[status], fontSize: "12px", fontWeight: "bold" }}>
                  {status}: {job.statusCount[status]}
                </span>
              ))}
            </div>
            {job.candidates.map(candidate => (
              <div key={candidate._id} style={{ marginTop: "8px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span>{candidate.name} - {candidate.status}</span>
                <div>
                  {["Applied","Interview","Offered","Rejected"].map(s => (
                    <button key={s} onClick={() => updateStatus(candidate._id, s)} style={{ marginLeft: "3px", padding: "3px 6px", fontSize: "10px", borderRadius: "5px", border: "none", cursor: "pointer", backgroundColor: statusColors[s], color: "#000" }}>{s}</button>
                  ))}
                  <button onClick={() => deleteCandidate(candidate._id)} style={{ marginLeft: "3px", padding: "3px 6px", fontSize: "10px", borderRadius: "5px", border: "none", cursor: "pointer", backgroundColor: "#dc3545", color: "#fff" }}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

// ---------- AI CHATBOT ----------
function Chatbot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");

  const sendMessage = async () => {
    if (!input) return;

    const userMsg = { sender: "user", text: input };
    setMessages([...messages, userMsg]);
    setInput("");

    try {
      const res = await axios.post("http://localhost:5000/chat", { message: input });
      const botMsg = { sender: "bot", text: res.data.reply };
      setMessages(prev => [...prev, botMsg]);
    } catch (err) {
      console.log(err);
      const botMsg = { sender: "bot", text: "Error connecting to AI." };
      setMessages(prev => [...prev, botMsg]);
    }
  };

  return (
    <div style={{ position: "fixed", bottom: "20px", right: "20px", width: "300px", zIndex: 999 }}>
      <button onClick={() => setOpen(!open)} style={{ padding: "10px", borderRadius: "50%", backgroundColor: "#007bff", color: "#fff", border: "none", cursor: "pointer" }}>
        💬
      </button>

      {open && (
        <div style={{ marginTop: "10px", backgroundColor: "#fff", borderRadius: "10px", boxShadow: "0 2px 10px rgba(0,0,0,0.2)", maxHeight: "400px", overflowY: "auto" }}>
          <div style={{ padding: "10px" }}>
            {messages.map((m, i) => (
              <div key={i} style={{ textAlign: m.sender === "user" ? "right" : "left", margin: "5px 0" }}>
                <span style={{ display: "inline-block", padding: "5px 10px", borderRadius: "10px", backgroundColor: m.sender === "user" ? "#007bff" : "#f1f1f1", color: m.sender === "user" ? "#fff" : "#000" }}>{m.text}</span>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", borderTop: "1px solid #ccc" }}>
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === "Enter" && sendMessage()}
              style={{ flex: 1, padding: "8px", border: "none", borderRadius: "0 0 0 10px" }}
              placeholder="Ask me anything..."
            />
            <button onClick={sendMessage} style={{ padding: "8px 12px", border: "none", backgroundColor: "#007bff", color: "#fff", borderRadius: "0 0 10px 0" }}>Send</button>
          </div>
        </div>
      )}
    </div>
  );
}

// ---------- NAV BUTTON ----------
function NavButton({ onClick, bgColor, textColor = "#fff", children }) {
  return (
    <button
      onClick={onClick}
      style={{
        padding: "5px 12px",
        borderRadius: "5px",
        border: "none",
        backgroundColor: bgColor,
        color: textColor,
        fontWeight: "bold",
        cursor: "pointer"
      }}
    >
      {children}
    </button>
  );
}

// ---------- MAIN APP ----------
function App() {
  const navigate = useNavigate();
  const location = useLocation();

  const [jobs, setJobs] = useState(() => {
    const saved = localStorage.getItem("jobs");
    return saved ? JSON.parse(saved) : [];
  });

  const [candidates, setCandidates] = useState(() => {
    const saved = localStorage.getItem("candidates");
    return saved ? JSON.parse(saved) : [];
  });

  // ✅ ADD THIS HERE (REPLACE OLD USER STATE)
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("user");
    return saved ? JSON.parse(saved) : null;
  });
  const [currentPage, setCurrentPage] = useState(() => localStorage.getItem("currentPage") || "/");

  useEffect(() => {
    navigate(currentPage, { replace: true });
  }, []);

  useEffect(() => {
  const publicRoutes = ["/login", "/register"];

  if (!user && !publicRoutes.includes(location.pathname)) {
    navigate("/login", { replace: true });
  }
}, [user, location.pathname]);

  useEffect(() => {
    let allCandidates = [];
    jobs.forEach(job => allCandidates = [...allCandidates, ...job.candidates]);
    setCandidates(allCandidates);
    localStorage.setItem("jobs", JSON.stringify(jobs));
    localStorage.setItem("candidates", JSON.stringify(allCandidates));
  }, [jobs]);

  const handleLogout = () => {
  // ❌ remove user from storage
  localStorage.removeItem("user");

  // ❌ clear state
  setUser(null);

  // ✅ redirect to login
  navigate("/login");
};
  const handleNavigate = (path) => {
    navigate(path);
    setCurrentPage(path);
    localStorage.setItem("currentPage", path);
  };

  return (
    <div style={{ fontFamily: "Arial, sans-serif", backgroundColor: "#f5f5f5", minHeight: "100vh" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 20px", backgroundColor: "#343a40", color: "#fff", flexWrap: "wrap" }}>
        <div style={{ fontWeight: "bold", fontSize: "20px" }}>Job Tracker Dashboard 🚀</div>
        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
  <NavButton onClick={() => handleNavigate("/")} bgColor="#007bff">Home</NavButton>
  <NavButton onClick={() => handleNavigate("/add-job")} bgColor="#28a745">Add Job</NavButton>
  <NavButton onClick={() => handleNavigate("/view-candidates")} bgColor="#ffc107" textColor="#000">View Candidates</NavButton>
  <NavButton onClick={() => handleNavigate("/dashboard")} bgColor="#17a2b8">Dashboard</NavButton>
  <NavButton onClick={() => handleNavigate("/profile")} bgColor="#6f42c1">Profile</NavButton>
  <NavButton onClick={handleLogout} bgColor="#dc3545">Logout</NavButton>
</div>
      </div>

      <Routes>
        <Route path="/" element={<Home jobs={jobs} candidates={candidates} />} />
        <Route path="/add-job" element={<AddJob jobs={jobs} setJobs={setJobs} />} />
        <Route path="/view-candidates" element={<ViewCandidates jobs={jobs} setJobs={setJobs} />} />
        <Route path="/dashboard" element={<Dashboard user={user} />} />
        <Route path="/apply-job" element={<ApplyJob jobs={jobs} />} />
        <Route path="/profile" element={<Profile user={user} />} />
        <Route path="/login" element={<Login setUser={setUser} />} />
        <Route path="/register" element={<Register />} />
      </Routes>

      {/* AI Chatbot */}
      <Chatbot />
    </div>
  );
}

// ---------- EXPORT WITH ROUTER ----------
export default function WrappedApp() {
  return (
    <Router>
      <App />
    </Router>
  );
}