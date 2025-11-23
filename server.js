const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 5000;

// ✅ FIX 1 — Allow Vite frontend to talk to backend
app.use(cors({
  origin: ["http://localhost:5173", "http://127.0.0.1:5173"],
  methods: ["POST", "GET"],
  allowedHeaders: ["Content-Type"]
}));

// Parse JSON body
app.use(express.json());

// CSV file path
const filePath = path.join(__dirname, "queries.csv");

// Create the CSV file with headers if not existing
if (!fs.existsSync(filePath)) {
  fs.writeFileSync(filePath, "name,email,message,timestamp\n");
}

// Contact API
app.post("/api/contact", (req, res) => {
  const { name, email, message } = req.body;

  if (!name || !email || !message) {
    return res.status(400).json({ success: false, message: "Missing fields" });
  }

  const line = `"${name}","${email}","${message}",${new Date().toISOString()}\n`;

  try {
    fs.appendFileSync(filePath, line);

    console.log("✔ New Query Saved:", name, email);

    return res.json({ success: true, message: "Message stored successfully" });

  } catch (error) {
    console.log("❌ Error writing file:", error);
    return res.status(500).json({ success: false, message: "Failed to write CSV" });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`✔ Backend running at http://localhost:${PORT}`);
});
