import React, { useState } from "react";
import { registerUser } from "../Services/authService";
import { useNavigate } from "react-router-dom";

export default function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: ""
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleRegister = async () => {
    try {
      await registerUser(form);
      alert("Registered Successfully ✅");
      navigate("/login");
    } catch (err) {
      console.log(err);
      alert("Registration failed ❌");
    }
  };

  return (
    <div style={{ maxWidth: "400px", margin: "100px auto", background: "#fff", padding: "20px", borderRadius: "10px" }}>
      <h2>Register</h2>

      <input name="name" placeholder="Name" onChange={handleChange} style={{ width: "100%", margin: "10px 0", padding: "8px" }} />
      <input name="email" placeholder="Email" onChange={handleChange} style={{ width: "100%", margin: "10px 0", padding: "8px" }} />
      <input type="password" name="password" placeholder="Password" onChange={handleChange} style={{ width: "100%", margin: "10px 0", padding: "8px" }} />

      <button onClick={handleRegister} style={{ width: "100%", padding: "10px", background: "#28a745", color: "#fff" }}>
        Register
      </button>
    </div>
  );
}