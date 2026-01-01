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


module.exports = app;
