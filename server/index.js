require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const User = require("./models/User"); // ✅ ADD THIS
const Job = require("./models/Job");
const Candidate = require("./models/Candidate");
const multer = require("multer"); 
const upload = multer({ dest: "uploads/" });
const Profile = require("./models/Profile");

const app = express();

app.use(cors());
app.use(express.json());

// Connect DB
connectDB();

// Home route
app.get("/", (req, res) => {
  res.send("Backend Running ✅");
});

// Test DB route
app.get("/test-db", async (req, res) => {
  try {
    await mongoose.connection.db.collection("test").insertOne({
      name: "Laxmi",
      role: "Developer",
      time: new Date()
    });

    res.send("Data inserted ✅");
  } catch (error) {
    console.log(error);
    res.send("Error ❌");
  }
});

// ✅ ADD THIS ROUTE
app.get("/create-user", async (req, res) => {
  try {
    await User.create({
      name: "Laxmi",
      email: "laxmi@gmail.com",
      password: "123456"
    });

    res.send("User created successfully ✅");
  } catch (error) {
    console.log(error);
    res.send("Error creating user ❌");
  }
});

app.get("/create-job", async (req, res) => {
  try {
    await Job.create({
      title: "Software Intern",
      company: "Google",
      location: "Remote"
    });

    res.send("Job created ✅");
  } catch (error) {
    console.log(error);
    res.send("Error ❌");
  }
});

app.get("/create-candidate", async (req, res) => {
  try {
    // Get any job from DB
    const job = await mongoose.connection.db.collection("jobs").findOne();

    if (!job) {
      return res.send("No job found ❌ Create job first");
    }

    await Candidate.create({
      name: "Rithik",
      email: "rithik@gmail.com",
      phone: "1234567890",
      job: job._id
    });

    res.send("Candidate created ✅");
  } catch (error) {
    console.log(error);
    res.send("Error ❌");
  }
});

app.get("/jobs", async (req, res) => {
  try {
    const jobs = await Job.find();
    res.json(jobs);
  } catch (error) {
    res.send("Error ❌");
  }
});

app.get("/candidates", async (req, res) => {
  try {
    const candidates = await Candidate.find().populate("job");
    res.json(candidates);
  } catch (error) {
    res.send("Error ❌");
  }
});

app.get("/candidates/:jobId", async (req, res) => {
  try {
    const candidates = await Candidate.find({ job: req.params.jobId });
    res.json(candidates);
  } catch (error) {
    res.send("Error ❌");
  }
});

app.get("/update-status/:id/:status", async (req, res) => {
  try {
    await Candidate.findByIdAndUpdate(req.params.id, {
      status: req.params.status
    });

    res.send("Status updated ✅");
  } catch (error) {
    res.send("Error ❌");
  }
});

app.post("/jobs", async (req, res) => {
  try {
    const { title, company, location } = req.body;
    const job = await Job.create({ title, company, location });
    res.json(job);
  } catch (error) {
    console.log(error);
    res.status(500).send("Error creating job ❌");
  }
});

app.get("/jobs-with-count", async (req, res) => {
  try {
    const jobs = await Job.find();
    const jobsWithCount = await Promise.all(
      jobs.map(async job => {
        const candidateCount = await Candidate.countDocuments({ job: job._id });
        return { ...job.toObject(), candidateCount };
      })
    );
    res.json(jobsWithCount);
  } catch (error) {
    console.log(error);
    res.status(500).send("Error fetching jobs with count ❌");
  }
});

app.get("/jobs-with-candidate-status", async (req, res) => {
  try {
    const jobs = await Job.find();
    const jobsWithStatus = await Promise.all(
      jobs.map(async (job) => {
        const candidates = await Candidate.find({ job: job._id });
        const statusCount = {
          Applied: 0,
          Interview: 0,
          Offered: 0,
          Rejected: 0,
        };
        candidates.forEach((c) => {
          if (statusCount[c.status]) statusCount[c.status]++;
        });
        return { ...job.toObject(), statusCount, candidates };
      })
    );
    res.json(jobsWithStatus);
  } catch (error) {
    console.log(error);
    res.status(500).send("Error fetching jobs with candidate status ❌");
  }
});

app.put("/update-candidate-status/:candidateId", async (req, res) => {
  try {
    const { status } = req.body;
    await Candidate.findByIdAndUpdate(req.params.candidateId, { status });
    res.json({ message: "Status updated ✅" });
  } catch (error) {
    console.log(error);
    res.status(500).send("Error updating status ❌");
  }
});

// Delete a job by ID
app.delete("/jobs/:id", async (req, res) => {
  try {
    const jobId = req.params.id;

    // First delete all candidates related to this job
    await Candidate.deleteMany({ job: jobId });

    // Then delete the job itself
    await Job.findByIdAndDelete(jobId);

    res.json({ message: "Job deleted successfully ✅" });
  } catch (error) {
    console.log(error);
    res.status(500).send("Error deleting job ❌");
  }
});

// Delete a candidate by ID
app.delete("/candidates/:id", async (req, res) => {
  try {
    const candidateId = req.params.id;

    await Candidate.findByIdAndDelete(candidateId);

    res.json({ message: "Candidate deleted successfully ✅" });
  } catch (error) {
    console.log(error);
    res.status(500).send("Error deleting candidate ❌");
  }
});

app.post("/apply", async (req, res) => {
  const { name, jobId } = req.body;

  const candidate = {
    name,
    status: "Applied"
  };

  await Job.findByIdAndUpdate(jobId, {
    $push: { candidates: candidate }
  });

  res.json({ message: "Applied" });
});

app.post("/ats-check", upload.single("resume"), (req, res) => {
  console.log("File:", req.file); // 👈 ADD
  console.log("Body:", req.body); // 👈 ADD

  if (!req.file) {
    return res.status(400).json({ error: "No file uploaded" });
  }

  const skills = req.body.skills?.toLowerCase() || "";

  let score = 40;
  let feedback = [];

  if (skills.includes("react")) {
    score += 20;
    feedback.push("Good: React found");
  } else {
    feedback.push("Add React skill");
  }

  if (skills.includes("node")) {
    score += 20;
    feedback.push("Good: Node.js found");
  }

  if (skills.includes("mongodb")) {
    score += 20;
    feedback.push("Good: MongoDB found");
  }

  console.log("ATS RESULT:", score, feedback); // 👈 ADD

  res.json({
    score: Math.min(score, 100),
    feedback: feedback.join(", ")
  });
});
  

let profiles = [];

app.post("/save-profile", async (req, res) => {
  try {
    const { name, email, skills, experience, education } = req.body;

    if (!name || !email) {
      return res.status(400).json({ error: "Name & Email required" });
    }

    // ✅ SAVE TO MONGODB
    const profile = await Profile.findOneAndUpdate(
      { email }, // unique user
      { name, email, skills, experience, education },
      { upsert: true, new: true }
    );

    res.json(profile);

  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "Failed to save profile ❌" });
  }
});

app.get("/get-profile/:email", async (req, res) => {
  try {
    const profile = await Profile.findOne({ email: req.params.email });
    res.json(profile);
  } catch (err) {
    console.log(err);
    res.status(500).send("Error fetching profile");
  }
});

// REGISTER
app.post("/register", async (req, res) => {
  try {
    const user = await User.create(req.body);
    res.json(user);
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "Registration failed" });
  }
});

//LOGIN
app.post("/login", async (req, res) => {
  try {
    let user = await User.findOne({ email: req.body.email });

    if (!user) {
      // AUTO CREATE USER
      user = await User.create(req.body);
    }

    res.json(user);
  } catch (err) {
    res.status(500).json({ error: "Login failed" });
  }
});




// Start server
app.listen(5000, () => {
  console.log("Server running on port 5000");
});