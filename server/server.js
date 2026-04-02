// server.js
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const app = express();
app.use(cors());
app.use(express.json());

// ---------------- MONGODB ----------------
mongoose.connect("mongodb://127.0.0.1:27017/jobtracker")
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.log(err));

// ---------------- SCHEMAS ----------------
const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String,
  role: { type: String, enum: ["admin", "candidate"] }
});

const jobSchema = new mongoose.Schema({
  title: String,
  company: String,
  location: String,
  candidates: [{
    name: String,
    email: String,
    status: { type: String, enum: ["Applied", "Interview", "Offered", "Rejected"], default: "Applied" }
  }]
});

const User = mongoose.model("User", userSchema);
const Job = mongoose.model("Job", jobSchema);

// ---------------- JWT SECRET ----------------
const JWT_SECRET = "your_jwt_secret_key";

// ---------------- ADMIN & CANDIDATE REGISTER ----------------
app.post("/candidate/register", async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) return res.status(400).send("All fields required");

  const existing = await User.findOne({ email });
  if (existing) return res.status(400).send("User already exists");

  const hashed = await bcrypt.hash(password, 10);
  const user = new User({ name, email, password: hashed, role: "candidate" });
  await user.save();
  res.json({ message: "Candidate registered successfully" });
});

// ---------------- ADMIN & CANDIDATE LOGIN ----------------
app.post("/candidate/login", async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user) return res.status(400).send("Invalid credentials");

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) return res.status(400).send("Invalid credentials");

  const token = jwt.sign({ id: user._id, role: user.role, name: user.name }, JWT_SECRET, { expiresIn: "1d" });
  res.json({ token, role: user.role, name: user.name, email: user.email });
});

// ---------------- PROTECTED PROFILE ----------------
app.get("/profile", async (req, res) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).send("Unauthorized");

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decoded.id).select("-password");
    res.json(user);
  } catch (err) {
    res.status(401).send("Invalid token");
  }
});

// ---------------- JOBS ----------------
app.get("/jobs", async (req, res) => {
  const jobs = await Job.find();
  res.json(jobs);
});

app.post("/jobs", async (req, res) => {
  const { title, company, location } = req.body;
  const job = new Job({ title, company, location, candidates: [] });
  await job.save();
  res.json(job);
});

app.delete("/jobs/:id", async (req, res) => {
  await Job.findByIdAndDelete(req.params.id);
  res.json({ message: "Job deleted" });
});

// ---------------- CANDIDATE STATUS ----------------
app.put("/update-candidate-status/:jobId/:candidateId", async (req, res) => {
  const { jobId, candidateId } = req.params;
  const { status } = req.body;
  const job = await Job.findById(jobId);
  if (!job) return res.status(404).send("Job not found");

  const candidate = job.candidates.id(candidateId);
  if (!candidate) return res.status(404).send("Candidate not found");

  candidate.status = status;
  await job.save();
  res.json(candidate);
});

// ---------------- APPLY FOR JOB ----------------
app.post("/jobs/:id/apply", async (req, res) => {
  const { id } = req.params;
  const { name, email } = req.body;

  const job = await Job.findById(id);
  if (!job) return res.status(404).send("Job not found");

  job.candidates.push({ name, email });
  await job.save();
  res.json({ message: "Applied successfully" });
});

// ---------------- START SERVER ----------------
app.listen(5000, () => console.log("Server running on port 5000"));