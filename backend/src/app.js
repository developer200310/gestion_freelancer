const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");

const app = express();

// Serve static files
const path = require("path");
app.use(express.static(path.join(__dirname, "../../frontend")));
require("dotenv").config();

app.use(cors({
    origin: true,
    credentials: true
}));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use(cookieParser());

app.get("/", (req, res) => res.json({ status: "ok", time: new Date() }));
app.get("/health", (req, res) => res.json({ status: "ok" }));
app.get("/api/health", (req, res) => res.json({ status: "ok", environment: process.env.NODE_ENV }));

app.use("/api/auth", require("./routes/auth.routes"));
app.use("/api/freelancers", require("./routes/freelancers.routes"));
app.use("/api/favorites", require("./routes/favorites.routes"));
app.use("/api/scraping", require("./routes/scraping.routes"));
app.use("/api/chatbot", require("./routes/chatbot.routes"));


app.use("/api/chatbot", require("./routes/chatbot.routes"));

// Global Error Handler
app.use((err, req, res, next) => {
    const fs = require('fs');
    const path = require('path');
    const logPath = path.join(__dirname, '../backend_error.log');
    const logEntry = `[${new Date().toISOString()}] Unhandled Error: ${err.message}\nStack: ${err.stack}\nRequest Path: ${req.path}\n`;

    try { fs.appendFileSync(logPath, logEntry); } catch (e) { console.error("Logging failed:", e); }

    console.error("Unhandled Error:", err);
    res.status(500).json({ success: false, message: "Internal Server Error" });
});

module.exports = app;
