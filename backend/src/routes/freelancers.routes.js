const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth.middleware");
const db = require("../config/db");

// Get all freelancer names (for chatbot suggestions)
router.get("/suggestions/names", async (req, res) => {
    try {
        const { rows } = await db.query(
            "SELECT DISTINCT id, name, skill, city FROM freelancers ORDER BY name ASC"
        );
        res.json({
            success: true,
            names: rows.map(r => ({
                id: r.id,
                name: r.name,
                skill: r.skill,
                city: r.city
            }))
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Search freelancer by name (for chatbot verification)
router.get("/search/byname", async (req, res) => {
    try {
        const searchName = req.query.name?.trim();
        if (!searchName) {
            return res.json({ success: true, found: false, message: "Please provide a name" });
        }

        const { rows } = await db.query(
            "SELECT id, name, skill, rate, experience, city, status FROM freelancers WHERE LOWER(name) = LOWER($1)",
            [searchName]
        );

        if (rows.length === 0) {
            return res.json({
                success: true,
                found: false,
                message: `No freelancer named "${searchName}" found in our database.`
            });
        }

        res.json({
            success: true,
            found: true,
            freelancer: rows[0]
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Public routes
router.get("/", async (req, res) => {
    try {
        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 6;
        const search = req.query.search?.trim();
        const status = req.query.status?.trim();

        const offset = (page - 1) * limit;

        const conditions = [];
        const params = [];

        if (search) {
            params.push(`%${search}%`);
            conditions.push(`name ILIKE $${params.length}`); // Postgres ILIKE for case-insensitive
        }

        if (status) {
            params.push(status);
            conditions.push(`status = $${params.length}`);
        }

        const whereClause = conditions.length
            ? `WHERE ${conditions.join(" AND ")}`
            : "";

        // PostgreSQL needs explicit numbering for LIMIT and OFFSET too
        params.push(limit);
        const limitIndex = params.length;
        params.push(offset);
        const offsetIndex = params.length;

        const dataQuery = `
            SELECT *
            FROM freelancers
            ${whereClause}
            LIMIT $${limitIndex} OFFSET $${offsetIndex}
        `;

        const { rows: data } = await db.query(dataQuery, params);

        const countQuery = `
            SELECT COUNT(*) AS total
            FROM freelancers
            ${whereClause}
        `;

        // We need to use only the filtering params for count, not limit/offset
        const countParams = params.slice(0, conditions.length);
        const { rows: countRows } = await db.query(countQuery, countParams);

        const total = parseInt(countRows[0].total);

        res.json({
            success: true,
            data,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});


router.get("/:id", async (req, res) => {
    try {
        const { rows } = await db.query("SELECT * FROM freelancers WHERE id = $1", [req.params.id]);
        if (rows.length === 0) return res.status(404).json({ success: false, message: "Not found" });
        res.json({ success: true, data: rows[0] });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Protected routes
router.post("/", auth, async (req, res) => {
    try {
        const { name, skill, rate, experience, city, status, photo } = req.body;

        await db.query(
            "INSERT INTO freelancers (name, skill, rate, experience, city, status, photo, user_id) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)",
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
        const { rows: items } = await db.query("SELECT * FROM freelancers WHERE id = $1", [req.params.id]);
        if (items.length === 0) return res.status(404).json({ success: false, message: "Not found" });
        if (items[0].user_id !== req.user.id) return res.status(403).json({ success: false, message: "Unauthorized" });

        // Build dynamic update query
        let fields = [];
        let params = [];
        if (name) { params.push(name); fields.push(`name=$${params.length}`); }
        if (skill) { params.push(skill); fields.push(`skill=$${params.length}`); }
        if (rate) { params.push(rate); fields.push(`rate=$${params.length}`); }
        if (experience) { params.push(experience); fields.push(`experience=$${params.length}`); }
        if (city) { params.push(city); fields.push(`city=$${params.length}`); }
        if (status) { params.push(status); fields.push(`status=$${params.length}`); }
        if (photo) { params.push(photo); fields.push(`photo=$${params.length}`); }

        if (fields.length === 0) return res.json({ success: true }); // Nothing to update

        params.push(req.params.id);
        await db.query(`UPDATE freelancers SET ${fields.join(", ")} WHERE id = $${params.length}`, params);

        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

router.delete("/:id", auth, async (req, res) => {
    try {
        const { rowCount } = await db.query(
            "DELETE FROM freelancers WHERE id=$1 AND user_id=$2",
            [req.params.id, req.user.id]
        );
        if (rowCount === 0) return res.status(403).json({ success: false, message: "Unauthorized or not found" });
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;
