const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const router = express.Router();
const db = require("../config/db");

router.post("/register", async (req, res) => {
    try {
        const { username, email, password } = req.body;
        const hash = await bcrypt.hash(password, 10);

        const result = await db.query(
            "INSERT INTO users (name, email, password) VALUES ($1, $2, $3) RETURNING id",
            [username, email, hash]
        );

        const user = { id: result.rows[0].id, username, email };
        const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET);

        res.cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict",
            maxAge: 30 * 24 * 60 * 60 * 1000 // 30 days
        });

        res.json({ success: true, user });
    } catch (error) {
        if (error.code === '23505') {
            return res.status(400).json({ success: false, message: "This email is already registered. Please login instead." });
        }
        console.error("Register Error:", error);
        res.status(500).json({ success: false, message: "Registration failed: " + error.message });
    }
});

router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;
        const { rows } = await db.query("SELECT * FROM users WHERE email=$1", [email]);
        const user = rows[0];

        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(401).json({ success: false, message: "Invalid credentials" });
        }

        const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET);
        // Don't send password back
        const { password: _, ...userWithoutPassword } = user;

        res.cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict",
            maxAge: 30 * 24 * 60 * 60 * 1000 // 30 days
        });

        res.json({ success: true, token, user: userWithoutPassword });
    } catch (error) {
        console.error("Login Error:", error);
        res.status(500).json({ success: false, message: "Login error: " + error.message });
    }
});

router.post("/logout", (req, res) => {
    res.clearCookie("token");
    res.json({ success: true, message: "Logged out" });
});

router.get("/me", require("../middleware/auth.middleware"), async (req, res) => {
    const { rows } = await db.query("SELECT id, name as username, email, created_at FROM users WHERE id=$1", [req.user.id]);
    res.json({ success: true, user: rows[0] });
});

module.exports = router;
