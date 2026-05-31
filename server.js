require("dotenv").config();
const express    = require("express");
const nodemailer = require("nodemailer");
const cors       = require("cors");

const app = express();
app.use(express.json());
app.use(cors({ origin: "*" }));

// ─── DATA ────────────────────────────────────────────────────
const PROFILE = {
  name:      "Happiness Respis Pasipaola",
  role:      "Data Science Student",
  tagline:   "I turn messy data into clear decisions.",
  bio:       "Passionate about statistical modelling, machine learning, and building full-stack tools that make data useful. Based in Dar es Salaam, Tanzania.",
  email:     "hpasipaola@gmail.com",
  github:    "https://github.com/johndoe",
  linkedin:  "https://linkedin.com/in/johndoe",
  location:  "Dar es Salaam, Tanzania",
  available: true,
};

const SKILLS = [
  { name: "Python",       level: 4, group: "Data"  },
  { name: "R",            level: 3, group: "Data"  },
  { name: "SQL",          level: 4, group: "Data"  },
  { name: "Pandas",       level: 3, group: "Data"  },
  { name: "Scikit-learn", level: 3, group: "Data"  },
  { name: "Matplotlib",   level: 3, group: "Data"  },
  { name: "NumPy",        level: 3, group: "Data"  },
  { name: "HTML & CSS",   level: 4, group: "Web"   },
  { name: "JavaScript",   level: 3, group: "Web"   },
  { name: "React",        level: 3, group: "Web"   },
  { name: "PHP",          level: 3, group: "Web"   },
  { name: "Laravel",      level: 2, group: "Web"   },
  { name: "Node.js",      level: 2, group: "Web"   },
  { name: "Git",          level: 3, group: "Tools" },
  { name: "Jupyter",      level: 4, group: "Tools" },
  { name: "MySQL",        level: 3, group: "Tools" },
  { name: "VS Code",      level: 4, group: "Tools" },
];

const PROJECTS = [
  {
    id:          "01",
    title:       "Customer Churn Prediction",
    category:    "Machine Learning",
    year:        "2024",
    description: "Supervised ML pipeline predicting telecom churn using logistic regression, random forest & XGBoost. Achieved 91% accuracy with actionable retention recommendations.",
    stack:       ["Python", "Scikit-learn", "XGBoost", "Pandas"],
    link:        "https://github.com/johndoe",
  },
  {
    id:          "02",
    title:       "COVID-19 Africa Dashboard",
    category:    "Data Visualisation",
    year:        "2024",
    description: "Interactive R Shiny dashboard visualising COVID-19 trends across 54 African countries with time-series analysis and comparative heat maps.",
    stack:       ["R", "Shiny", "ggplot2", "dplyr"],
    link:        "https://github.com/johndoe",
  },
  {
    id:          "03",
    title:       "Student Performance Analytics",
    category:    "Full-Stack",
    year:        "2024",
    description: "Full-stack web app collecting student data, running regression analysis on performance predictors, and surfacing results via a Laravel dashboard.",
    stack:       ["PHP", "Laravel", "MySQL", "Python"],
    link:        "https://github.com/johndoe",
  },
];

const EDUCATION = [
  {
    degree: "BSc Data Science",
    school: "University — Dar es Salaam",
    period: "2022 – Present",
    note:   "Statistical modelling · Machine learning · Data engineering",
  },
  {
    degree: "Web Development Certificate",
    school: "Self-directed / Online",
    period: "2023",
    note:   "HTML · CSS · JavaScript · React · PHP · Laravel",
  },
];

// ─── EMAIL TRANSPORTER ───────────────────────────────────────
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// ─── ROUTES ──────────────────────────────────────────────────

// Health check
app.get("/", (_, res) => {
  res.json({
    status:  "running",
    message: "Happiness Pasipaola — Portfolio API",
    version: "1.0.0",
    endpoints: [
      "GET  /api/profile",
      "GET  /api/skills",
      "GET  /api/skills/:group",
      "GET  /api/projects",
      "GET  /api/projects/:id",
      "GET  /api/education",
      "POST /api/contact",
    ],
  });
});

// Profile
app.get("/api/profile", (_, res) => {
  res.json({ success: true, data: PROFILE });
});

// All skills
app.get("/api/skills", (req, res) => {
  const { group } = req.query;
  const data = group
    ? SKILLS.filter(s => s.group.toLowerCase() === group.toLowerCase())
    : SKILLS;
  res.json({ success: true, count: data.length, data });
});

// Skills by group param
app.get("/api/skills/:group", (req, res) => {
  const data = SKILLS.filter(
    s => s.group.toLowerCase() === req.params.group.toLowerCase()
  );
  if (!data.length) return res.status(404).json({ success: false, error: "Group not found. Try: Data, Web, Tools" });
  res.json({ success: true, count: data.length, data });
});

// All projects
app.get("/api/projects", (_, res) => {
  res.json({ success: true, count: PROJECTS.length, data: PROJECTS });
});

// Single project
app.get("/api/projects/:id", (req, res) => {
  const project = PROJECTS.find(p => p.id === req.params.id);
  if (!project) return res.status(404).json({ success: false, error: "Project not found" });
  res.json({ success: true, data: project });
});

// Education
app.get("/api/education", (_, res) => {
  res.json({ success: true, count: EDUCATION.length, data: EDUCATION });
});

// Contact form — sends email
app.post("/api/contact", async (req, res) => {
  const { name, email, message } = req.body;

  if (!name || !email || !message) {
    return res.status(400).json({
      success: false,
      error: "All fields required: name, email, message",
    });
  }

  // Basic email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ success: false, error: "Invalid email address" });
  }

  try {
    await transporter.sendMail({
      from:    `"Portfolio Contact" <${process.env.EMAIL_USER}>`,
      to:      process.env.EMAIL_USER,
      subject: `📬 New message from ${name}`,
      html: `
        <div style="font-family: sans-serif; max-width: 500px; margin: 0 auto; padding: 32px; border: 1px solid #eee; border-radius: 8px;">
          <h2 style="color: #c8401e; margin-bottom: 24px;">New Portfolio Contact</h2>
          <table style="width:100%; border-collapse: collapse;">
            <tr><td style="padding: 8px 0; color: #999; width: 80px;">Name</td><td style="padding: 8px 0; font-weight: 600;">${name}</td></tr>
            <tr><td style="padding: 8px 0; color: #999;">Email</td><td style="padding: 8px 0;"><a href="mailto:${email}">${email}</a></td></tr>
          </table>
          <div style="margin-top: 24px; padding: 16px; background: #f9f9f9; border-radius: 4px;">
            <p style="color: #999; font-size: 12px; margin-bottom: 8px;">MESSAGE</p>
            <p style="line-height: 1.7; color: #333;">${message.replace(/\n/g, "<br/>")}</p>
          </div>
          <p style="margin-top: 24px; font-size: 12px; color: #999;">Sent from your portfolio contact form</p>
        </div>
      `,
      replyTo: email,
    });

    // Also send confirmation to the person who contacted
    await transporter.sendMail({
      from:    `"Happiness Pasipaola" <${process.env.EMAIL_USER}>`,
      to:      email,
      subject: `Thanks for reaching out, ${name}!`,
      html: `
        <div style="font-family: sans-serif; max-width: 500px; margin: 0 auto; padding: 32px;">
          <h2 style="color: #c8401e;">Thanks for reaching out!</h2>
          <p style="line-height: 1.7; color: #333;">Hi ${name},<br/><br/>
          I received your message and will get back to you as soon as possible.<br/><br/>
          Best regards,<br/>
          <strong>Happiness Respis Pasipaola</strong><br/>
          <span style="color: #999; font-size: 13px;">Data Science Student · Dar es Salaam, Tanzania</span>
          </p>
        </div>
      `,
    });

    res.json({ success: true, message: "Message sent! You'll receive a confirmation email shortly." });

  } catch (err) {
    console.error("Email error:", err);
    res.status(500).json({ success: false, error: "Failed to send email. Please try again." });
  }
});

// 404 handler
app.use((_, res) => {
  res.status(404).json({ success: false, error: "Route not found" });
});

// ─── START ───────────────────────────────────────────────────
app.listen(process.env.PORT || 3001, () =>
  console.log(`✅ API running on port ${process.env.PORT || 3001}`)
);