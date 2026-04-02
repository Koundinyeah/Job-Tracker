import React from "react";
import axios from "axios";

export default function ApplyJob({ jobs }) {

  const apply = async (jobId) => {
    const name = prompt("Enter your name");

    try {
      await axios.post("http://localhost:5000/apply", {
        name,
        jobId
      });

      alert("Applied successfully!");
    } catch (err) {
      console.log(err);
      alert("Error applying");
    }
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2>Available Jobs</h2>

      {jobs.map(job => (
        <div key={job._id} style={{ border: "1px solid #ccc", margin: "10px", padding: "10px" }}>
          <h3>{job.title}</h3>
          <p>{job.company} | {job.location}</p>

          <button onClick={() => apply(job._id)}>Apply</button>
        </div>
      ))}
    </div>
  );
}