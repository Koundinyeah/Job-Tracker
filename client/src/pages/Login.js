import React, { useState } from "react";
import { loginUser } from "../Services/authService";
import { useNavigate } from "react-router-dom";

export default function Login({ setUser }) {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: ""
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleLogin = async () => {
    try {
      const res = await loginUser(form);

      // SAVE USER IN LOCAL STORAGE
      localStorage.setItem("user", JSON.stringify(res.data));

      setUser(res.data);

      alert("Login Successful ✅");
      navigate("/dashboard");

    } catch (err) {
      console.log(err);
      alert("Login failed ❌");
    }
  };

  return (
    <div style={{ maxWidth: "400px", margin: "100px auto", background: "#fff", padding: "20px", borderRadius: "10px" }}>
      <h2>Login</h2>

      <input name="email" placeholder="Email" onChange={handleChange} style={{ width: "100%", margin: "10px 0", padding: "8px" }} />
      <input type="password" name="password" placeholder="Password" onChange={handleChange} style={{ width: "100%", margin: "10px 0", padding: "8px" }} />

      <button onClick={handleLogin} style={{ width: "100%", padding: "10px", background: "#007bff", color: "#fff" }}>
        Login
      </button>
      <p onClick={() => navigate("/register")} style={{ cursor: "pointer", color: "blue" }}>
  Don't have an account? Register
</p>
    </div>
  );
}