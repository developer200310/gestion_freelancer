const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth.middleware");
const db = require("../config/db");

// Public routes
router.get("/", async (req, res) => {
    try {
        const { page = 1, limit = 6, search = "", status = "" } = req.query;
        const offset = (page - 1) * limit;

        let query = "SELECT * FROM freelancers WHERE 1=1";
        const params = [];

        if (search) {
            query += " AND (name LIKE ? OR skill LIKE ? OR city LIKE ?)";
            params.push(`%${search}%`, `%${search}%`, `%${search}%`);
        }

        if (status) {
            query += " AND status = ?";
            params.push(status);
        }

        // specific sort or default? adhering to simple for now, maybe created_at desc
        query += " LIMIT ? OFFSET ?";
        params.push(parseInt(limit), parseInt(offset));

        const [data] = await db.query(query, params);

        // Count total for pagination
        let countQuery = "SELECT COUNT(*) as total FROM freelancers WHERE 1=1";
        const countParams = [];

        if (search) {
            countQuery += " AND (name LIKE ? OR skill LIKE ? OR city LIKE ?)";
            countParams.push(`%${search}%`, `%${search}%`, `%${search}%`);
        }

        if (status) {
            countQuery += " AND status = ?";
            countParams.push(status);
        }

        const [countResult] = await db.query(countQuery, countParams);
        const total = countResult[0].total;

        res.json({
            success: true,
            data,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                totalPages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

router.get("/:id", async (req, res) => {
    try {
        const [data] = await db.query("SELECT * FROM freelancers WHERE id = ?", [req.params.id]);
        if (data.length === 0) return res.status(404).json({ success: false, message: "Not found" });
        res.json({ success: true, data: data[0] });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Protected routes
router.post("/", auth, async (req, res) => {
    try {
        const { name, skill, rate, experience, city, status, photo } = req.body;

        await db.query(
            "INSERT INTO freelancers (name, skill, rate, experience, city, status, photo, user_id) VALUES (?,?,?,?,?,?,?,?)",
            [name, skill, rate, experience, city, status, photo, req.user.id]
        );

        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

router.put("/:id", auth, async (req, res) => {
    try {
        const { name, skill, rate, experience, city, status, photo } = req.body;

        // Check ownership
        const [item] = await db.query("SELECT * FROM freelancers WHERE id = ?", [req.params.id]);
        if (item.length === 0) return res.status(404).json({ success: false, message: "Not found" });
        if (item[0].user_id !== req.user.id) return res.status(403).json({ success: false, message: "Unauthorized" });

        // Build dynamic update query
        let fields = [];
        let params = [];
        if (name) { fields.push("name=?"); params.push(name); }
        if (skill) { fields.push("skill=?"); params.push(skill); }
        if (rate) { fields.push("rate=?"); params.push(rate); }
        if (experience) { fields.push("experience=?"); params.push(experience); }
        if (city) { fields.push("city=?"); params.push(city); }
        if (status) { fields.push("status=?"); params.push(status); }
        if (photo) { fields.push("photo=?"); params.push(photo); }

        if (fields.length === 0) return res.json({ success: true }); // Nothing to update

        params.push(req.params.id);
        await db.query(`UPDATE freelancers SET ${fields.join(", ")} WHERE id = ?`, params);

        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

router.delete("/:id", auth, async (req, res) => {
    try {
        const result = await db.query(
            "DELETE FROM freelancers WHERE id=? AND user_id=?",
            [req.params.id, req.user.id]
        );
        if (result[0].affectedRows === 0) return res.status(403).json({ success: false, message: "Unauthorized or not found" });
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;
