import React from "react";
import { useNavigate } from "react-router-dom";

export default function Dashboard({ user }) {
  const navigate = useNavigate();

  return (
    <div style={{ textAlign: "center", marginTop: "50px" }}>
      <h2>Welcome {user?.name} 👋</h2>

      <div style={{ marginTop: "30px" }}>
        <button onClick={() => navigate("/apply-job")} style={{ margin: "10px" }}>
          Apply for Job
        </button>

        <button onClick={() => navigate("/add-job")} style={{ margin: "10px" }}>
          Post Job
        </button>
      </div>
    </div>
  );
}