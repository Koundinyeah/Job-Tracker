import React, { useState, useEffect } from "react";
import axios from "axios";

export default function Profile({ user }) {

  const [form, setForm] = useState({
    name: "",
    email: "",
    skills: "",
    experience: "",
    education: ""
  });

  const [resume, setResume] = useState(null);
  const [atsScore, setAtsScore] = useState(null);
  const [feedback, setFeedback] = useState("");

  const [savedProfile, setSavedProfile] = useState(null);
  const [isEditing, setIsEditing] = useState(true); // ✅ controls UI

  // LOAD PROFILE
  useEffect(() => {
  const fetchProfile = async () => {
    try {
      console.log("Fetching profile..."); // DEBUG

      const res = await axios.get(
        `http://localhost:5000/get-profile/${user.email}`
      );

      console.log("PROFILE DATA:", res.data); // DEBUG

      if (res.data) {
        setSavedProfile(res.data);
        setForm(res.data);
        setIsEditing(false);
      } else {
        setIsEditing(true);
      }

    } catch (err) {
      console.log("ERROR FETCHING PROFILE:", err);
    }
  };

  fetchProfile();
}, [user]); // ✅ important


  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    setResume(e.target.files[0]);
  };

  // SAVE PROFILE
  const saveProfile = async () => {
    try {
      await axios.post("http://localhost:5000/save-profile", form);

      localStorage.setItem("profile", JSON.stringify(form));
      setSavedProfile(form);

      setIsEditing(false); // 👉 switch to view mode

      alert("Profile saved successfully ✅");

    } catch (err) {
      console.log(err);
      alert("Error saving profile");
    }
  };

  // ATS CHECK
  const checkATS = async () => {
    if (!resume) return alert("Upload resume first!");

    const data = new FormData();
    data.append("resume", resume);
    data.append("skills", form.skills);

    try {
      const res = await axios.post("http://localhost:5000/ats-check", data, {
        headers: { "Content-Type": "multipart/form-data" }
      });

      setAtsScore(res.data.score);
      setFeedback(res.data.feedback);

    } catch (err) {
      console.log(err);
      alert("ATS check failed");
    }
  };

  return (
    <div style={{ maxWidth: "600px", margin: "20px auto", background: "#fff", padding: "20px", borderRadius: "10px" }}>
      <h2>User Profile 👤</h2>

      {/* ================= VIEW MODE ================= */}
      {!isEditing && savedProfile && (
        <div style={{ padding: "15px", background: "#f8f9fa", borderRadius: "8px" }}>
          
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h3>Profile Details</h3>

            {/* ✏️ EDIT BUTTON */}
            <button
              onClick={() => setIsEditing(true)}
              style={{
                padding: "6px 10px",
                borderRadius: "5px",
                border: "none",
                background: "#ffc107",
                cursor: "pointer"
              }}
            >
              ✏️ Edit
            </button>
          </div>

          <p><b>Name:</b> {savedProfile.name}</p>
          <p><b>Email:</b> {savedProfile.email}</p>
          <p><b>Skills:</b> {savedProfile.skills}</p>
          <p><b>Experience:</b> {savedProfile.experience}</p>
          <p><b>Education:</b> {savedProfile.education}</p>
        </div>
      )}

      {/* ================= EDIT MODE ================= */}
      {isEditing && (
        <>
          <input name="name" value={form.name} onChange={handleChange} placeholder="Name" style={{ width: "100%", margin: "5px 0", padding: "8px" }} />
          <input name="email" value={form.email} onChange={handleChange} placeholder="Email" style={{ width: "100%", margin: "5px 0", padding: "8px" }} />
          <input name="skills" value={form.skills} onChange={handleChange} placeholder="Skills" style={{ width: "100%", margin: "5px 0", padding: "8px" }} />
          <input name="experience" value={form.experience} onChange={handleChange} placeholder="Experience" style={{ width: "100%", margin: "5px 0", padding: "8px" }} />
          <input name="education" value={form.education} onChange={handleChange} placeholder="Education" style={{ width: "100%", margin: "5px 0", padding: "8px" }} />

          <input type="file" onChange={handleFileChange} style={{ marginTop: "10px" }} />

          <div style={{ marginTop: "15px" }}>
            <button
              onClick={saveProfile}
              style={{ marginRight: "10px", padding: "10px", background: "#28a745", color: "#fff", border: "none", borderRadius: "5px" }}
            >
              Save
            </button>

            <button
              onClick={() => setIsEditing(false)}
              style={{ padding: "10px", background: "#6c757d", color: "#fff", border: "none", borderRadius: "5px" }}
            >
              Cancel
            </button>
          </div>
        </>
      )}

      {/* ATS SECTION (always visible) */}
      <div style={{ marginTop: "20px" }}>
        <button onClick={checkATS} style={{ padding: "10px", background: "#007bff", color: "#fff", border: "none", borderRadius: "5px" }}>
          Check ATS Score
        </button>

        {atsScore !== null && (
          <div style={{ marginTop: "15px" }}>
            <h3>ATS Score: {atsScore}/100</h3>
            <p>{feedback}</p>
          </div>
        )}
      </div>
    </div>
  );
}