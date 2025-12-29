const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const router = express.Router();
const db = require("../config/db");

router.post("/register", async (req, res) => {
    try {
        const { username, email, password } = req.body;
        const hash = await bcrypt.hash(password, 10);

        const [result] = await db.query(
            "INSERT INTO users (username, email, password) VALUES (?, ?, ?)",
            [username, email, hash]
        );

        const user = { id: result.insertId, username, email };
        const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET);

        res.cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict",
            maxAge: 30 * 24 * 60 * 60 * 1000 // 30 days
        });

        res.json({ success: true, user });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ success: false, message: "This email is already registered. Please login instead." });
        }
        res.status(500).json({ success: false, message: "Registration failed. Please try again." });
    }
});

router.post("/login", async (req, res) => {
    const { email, password } = req.body;
    const [users] = await db.query("SELECT * FROM users WHERE email=?", [email]);
    const user = users[0];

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

    res.json({ success: true,token, user: userWithoutPassword });
});

router.post("/logout", (req, res) => {
    res.clearCookie("token");
    res.json({ success: true, message: "Logged out" });
});

router.get("/me", require("../middleware/auth.middleware"), async (req, res) => {
    const [users] = await db.query("SELECT id, username, email, created_at FROM users WHERE id=?", [req.user.id]);
    res.json({ success: true, user: users[0] });
});

module.exports = router;
