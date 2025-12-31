const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");

// Serve static files
const path = require("path");
app.use(express.static(path.join(__dirname, "../../frontend")));
require("dotenv").config();

const app = express();
app.use(cors({
    origin: true,
    credentials: true
}));
app.use(express.json());
app.use(cookieParser());

app.get("/", (req, res) => res.json({ status: "API is working", time: new Date() }));
app.get("/health", (req, res) => res.json({ status: "ok" }));
app.get("/api/health", (req, res) => res.json({ status: "ok_v2_debug", environment: process.env.NODE_ENV }));

app.use("/api/auth", require("./routes/auth.routes"));
app.use("/api/freelancers", require("./routes/freelancers.routes"));
app.use("/api/favorites", require("./routes/favorites.routes"));
app.use("/api/scraping", require("./routes/scraping.routes"));


module.exports = app;
