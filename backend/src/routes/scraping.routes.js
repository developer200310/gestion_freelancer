const express = require("express");
const fs = require('fs');
const path = require('path');
const auth = require("../middleware/auth.middleware");
const db = require("../config/db");
// Dynamic import for node-fetch
const fetch = (...args) => import('node-fetch').then(({ default: fetch }) => fetch(...args));
const router = express.Router();

// Mock data for demonstration
const mockCoworkingSpaces = [
  { name: "WeWork Marrakech", address: "Av. Mohammed VI, Marrakech", rating: 4.5, reviews: 120, city: "Marrakech" },
  { name: "Coworking Casablanca Hub", address: "Boulevard Anfa, Casablanca", rating: 4.7, reviews: 85, city: "Casablanca" },
  { name: "Espace Coworking Rabat", address: "Agdal, Rabat", rating: 4.3, reviews: 65, city: "Rabat" },
  { name: "TechSpace Tanger", address: "Zone Franche, Tanger", rating: 4.6, reviews: 92, city: "Tanger" },
  { name: "Innovation Lab Fes", address: "Medina, Fes", rating: 4.4, reviews: 78, city: "Fes" },
  { name: "StartHub Agadir", address: "Marina, Agadir", rating: 4.2, reviews: 54, city: "Agadir" }
];

// Get scraped data (Filtered by User)
router.get("/", auth, async (req, res) => {
  try {
    // Check if user is admin or regular user? For now, assume strict ownership.
    // If you want everyone to see everything, remove "WHERE user_id = $1"
    // Requirement: "display just to that user scrappe it"
    const userId = req.user.id;

    // We filter by user_id. Items with NULL user_id (legacy) won't be shown to anyone.
    const { rows: data } = await db.query(
      "SELECT * FROM scraped_places WHERE user_id = $1 ORDER BY scraped_at DESC LIMIT 50",
      [userId]
    );
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Bulk delete selected items (Only Owner)
router.delete("/bulk", auth, async (req, res) => {
  try {
    const { ids } = req.body;
    const userId = req.user.id;

    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ success: false, message: "No items specified." });
    }

    // Ensure all IDs are integers
    const cleanIds = ids.map(id => parseInt(id)).filter(id => !isNaN(id));

    if (cleanIds.length === 0) {
      return res.status(400).json({ success: false, message: "No valid items selected." });
    }

    // Delete only items that belong to this user
    const placeholders = cleanIds.map((_, i) => `$${i + 2}`).join(',');
    const query = `DELETE FROM scraped_places WHERE user_id = $1 AND id IN (${placeholders}) RETURNING id`;

    console.log(`[Bulk Delete] User ${userId} deleting ${cleanIds.length} items.`);

    const result = await db.query(query, [userId, ...cleanIds]);

    res.json({
      success: true,
      message: `${result.rowCount} item(s) deleted successfully.`,
      deleted: result.rowCount
    });
  } catch (error) {
    console.error("Bulk Delete Error:", error);
    res.status(500).json({ success: false, message: "Server error during delete: " + error.message });
  }
});

// Delete a scraped place (Only Owner)
router.delete("/:id", auth, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const result = await db.query(
      "DELETE FROM scraped_places WHERE id = $1 AND user_id = $2 RETURNING id",
      [id, userId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ success: false, message: "Item not found or unauthorized." });
    }

    res.json({ success: true, message: "Item deleted successfully." });
  } catch (error) {
    console.error("Delete Error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// Clear all scraped data for this user
router.delete("/clear-all", auth, async (req, res) => {
  try {
    const userId = req.user.id;

    const result = await db.query(
      "DELETE FROM scraped_places WHERE user_id = $1 RETURNING id",
      [userId]
    );

    res.json({
      success: true,
      message: `All data cleared. ${result.rowCount} item(s) deleted.`,
      deleted: result.rowCount
    });
  } catch (error) {
    console.error("Clear All Error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get platform statistics
router.get("/stats", auth, async (req, res) => {
  try {
    const { rows: freelancerCountRows } = await db.query("SELECT COUNT(*) as freelancerscount FROM freelancers");
    const { rows: placesCountRows } = await db.query("SELECT COUNT(*) as placescount FROM scraped_places");
    const { rows: avgRateRows } = await db.query("SELECT AVG(rate) as avgrate FROM freelancers");

    const freelancersCount = parseInt(freelancerCountRows[0].freelancerscount);
    const placesCount = parseInt(placesCountRows[0].placescount);
    const avgRate = parseFloat(avgRateRows[0].avgrate);

    // Aggregations for charts
    const { rows: cityDistribution } = await db.query("SELECT city, COUNT(*) as count FROM freelancers GROUP BY city ORDER BY count DESC LIMIT 5");

    // Better Skill Distribution: Split comma-separated skills
    const { rows: allSkillsRows } = await db.query("SELECT skill FROM freelancers");
    const skillCounts = {};
    allSkillsRows.forEach(row => {
      if (row.skill) {
        const skills = row.skill.split(',').map(s => s.trim().toUpperCase()).filter(s => s);
        skills.forEach(s => {
          skillCounts[s] = (skillCounts[s] || 0) + 1;
        });
      }
    });

    const skillDistribution = Object.entries(skillCounts)
      .map(([skill, count]) => ({ skill, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8); // Top 8 skills

    res.json({
      success: true,
      data: {
        totalFreelancers: freelancersCount,
        totalPlaces: placesCount,
        avgRate: Math.round(avgRate || 0),
        cityDistribution,
        skillDistribution
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Trigger scraping workflow (ACTUAL n8n INTEGRATION)
router.post("/trigger", auth, async (req, res) => {
  try {
    const { city, keyword } = req.body;
    let n8nWebhookUrl = (process.env.WEBHOOK_URL || "").trim();

    if (n8nWebhookUrl.startsWith('http')) {
      // Use as is
    } else if (n8nWebhookUrl) {
      n8nWebhookUrl = n8nWebhookUrl.replace(/\/$/, '') + '/webhook/scraping';
    }

    console.log(`Triggering n8n workflow for city: ${city}, keyword: ${keyword} at ${n8nWebhookUrl}`);

    const response = await fetch(n8nWebhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        city,
        keyword: keyword || "coworking space",
        businessType: keyword || "coworking space",
        country: "Morocco",
        userEmail: req.user.email,
        userId: req.user.id, // PASS userId to n8n
        serpapiKey: process.env.SERPAPI_KEY
      }),
    });

    if (!response.ok) {
      throw new Error(`n8n responded with status: ${response.status}`);
    }

    let sheetUrl = null;
    try {
      const n8nData = await response.json();
      sheetUrl = n8nData.sheetUrl || n8nData.sheet_url || null;
    } catch (e) { }

    res.json({
      success: true,
      message: `✅ Scraping workflow triggered for ${keyword || 'coworking space'} in ${city || 'all cities'}! Data will appear shortly.`,
      sheetUrl
    });
  } catch (error) {
    console.error("Scraping error:", error.message);
    let userMessage = "Failed to connect to n8n.";
    res.status(500).json({ success: false, message: userMessage, error: error.message });
  }
});

// Save scraped data from n8n
router.post("/save", async (req, res) => {
  try {
    let results = req.body.results;

    // Attempt to extract userId from body (passed back from n8n)
    let userIdValue = req.body.userId || req.body.user_id || null;
    let userId = null;

    if (userIdValue) {
      // Check if it's a valid integer
      const parsed = parseInt(userIdValue);
      if (!isNaN(parsed)) {
        userId = parsed;
      } else {
        console.warn(`Invalid userId received from n8n: "${userIdValue}". It should be an integer but got a string or expression. Results will be saved without a specific user owner.`);
      }
    }

    if (Array.isArray(req.body)) {
      results = req.body;
    } else if (req.body && Array.isArray(req.body.results)) {
      results = req.body.results;
    } else if (req.body && req.body.business_name) {
      results = [req.body];
    } else if (typeof results === 'string') {
      try { results = JSON.parse(results); } catch (e) { }
    }

    // Fallback: If req.body is an object with numeric keys (array-like) or just values are the items
    if ((!results || !Array.isArray(results)) && req.body && typeof req.body === 'object') {
      // If the body itself is the item or contains items not in 'results'
      if (req.body.business_name || req.body.name) {
        results = [req.body];
      } else {
        const potentialItems = Object.values(req.body);
        // Filter out non-object values or verify structure if needed
        if (potentialItems.length > 0 && (potentialItems[0].business_name || potentialItems[0].name)) {
          results = potentialItems;
        }
      }
    }

    if (!results || !Array.isArray(results)) {
      return res.status(400).json({ success: false, message: "Invalid format." });
    }

    console.log(`Received ${results.length} scraped items from n8n for user ${userId}.`);

    let successCount = 0;
    let errors = [];

    for (const item of results) {
      const name = item.business_name || item.title || item.name;
      const url = item.website || item.link || item.url;
      const rating = item.rating || 0;
      const reviews = item.reviews || 0;

      // Extract city from search_location if city field is not present
      let city = item.city;
      if (!city && item.search_location) {
        // search_location format: "coworking space in Fes, Morocco"
        // Extract city name (between "in" and comma)
        const match = item.search_location.match(/in\s+([^,]+)/i);
        if (match) {
          city = match[1].trim();
        }
      }
      if (!city) city = "Unknown";

      const phone = item.phone || item.phone_number || null;

      if (!name) {
        console.warn("Skipping item with no name:", item);
        continue;
      }

      try {
        // Check if item already exists to prevent duplicates
        // Note: Duplicate check should probably scope to user now? Or global?
        // If global: one user scraping it prevents others from seeing it if we link it to that first user.
        // For now, let's allow duplicates if different users scrape it? Or keep it global unique?
        // Requirement: "user scrappe it" -> implies ownership.
        // If we want multiple users to "have" the same place, we'd need a join table or allow duplicates with different user_id.
        // Let's assume we allow duplicates for different users OR we just update the user_id if it's null?
        // Safest approach for "my list": allow duplicates for different users, or simple check:
        // Let's check if THIS user already has it.

        // Use ON CONFLICT to handle duplicates efficiently
        // NOTE: This targets the (business_name, user_id) unique constraint.
        // If user_id is NULL, ON CONFLICT won't trigger for duplicates due to standard SQL NULL behavior.
        // However, for authenticated users, this is robust.
        const query = `
          INSERT INTO scraped_places (business_name, address, phone, rating, website, city, search_location, user_id) 
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
          ON CONFLICT (business_name, user_id) DO NOTHING
          RETURNING id;
        `;

        const result = await db.query(query, [
          name,
          item.address,
          phone,
          rating,
          url,
          city,
          item.search_location || null,
          userId
        ]);

        if (result.rowCount > 0) {
          successCount++;
        } else {
          console.log(`Skipped duplicate for user ${userId}: ${name}`);
        }
      } catch (err) {
        console.error(`Failed to insert item ${name}:`, err.message);
        errors.push({ name, error: err.message });
      }
    }

    res.json({
      success: true,
      message: `Processed ${results.length} items. Saved: ${successCount}, Failed: ${errors.length}`,
      details: errors.length > 0 ? errors : undefined
    });
  } catch (error) {
    console.error("Error saving scraped data:", error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
