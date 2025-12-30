const express = require("express");
const auth = require("../middleware/auth.middleware");
const db = require("../config/db");
const router = express.Router();

router.post("/:id", auth, async (req, res) => {
    try {
        await db.query(
            "INSERT INTO favorites (user_id, freelancer_id) VALUES ($1, $2) ON CONFLICT (user_id, freelancer_id) DO NOTHING",
            [req.user.id, req.params.id]
        );
        res.json({ success: true, message: "Added to favorites" });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

router.delete("/:id", auth, async (req, res) => {
    try {
        await db.query(
            "DELETE FROM favorites WHERE user_id=$1 AND freelancer_id=$2",
            [req.user.id, req.params.id]
        );
        res.json({ success: true, message: "Removed from favorites" });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

router.get("/my-favorites", auth, async (req, res) => {
    try {
        const { rows: data } = await db.query(`
            SELECT f.* FROM freelancers f
            JOIN favorites fav ON fav.freelancer_id=f.id
            WHERE fav.user_id=$1`,
            [req.user.id]
        );
        res.json({ success: true, data });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;
