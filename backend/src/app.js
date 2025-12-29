const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
require("dotenv").config();

const app = express();
app.use(cors({
    origin: true,
    credentials: true
}));
app.use(express.json());
app.use(cookieParser());

app.use("/api/auth", require("./routes/auth.routes"));
app.use("/api/freelancers", require("./routes/freelancers.routes"));
app.use("/api/favorites", require("./routes/favorites.routes"));
app.use("/api/scraping", require("./routes/scraping.routes"));

// Serve static files
const path = require("path");
app.use(express.static(path.join(__dirname, "../../frontend")));

module.exports = app;
