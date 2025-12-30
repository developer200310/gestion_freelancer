const express = require("express");
const auth = require("../middleware/auth.middleware");
const db = require("../config/db");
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

// Get scraped data
router.get("/", auth, async (req, res) => {
  try {
    const [data] = await db.query("SELECT * FROM scraped_places ORDER BY created_at DESC LIMIT 50");
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get platform statistics
router.get("/stats", auth, async (req, res) => {
  try {
    const [[{ freelancersCount }]] = await db.query("SELECT COUNT(*) as freelancersCount FROM freelancers");
    const [[{ placesCount }]] = await db.query("SELECT COUNT(*) as placesCount FROM scraped_places");
    const [[{ avgRate }]] = await db.query("SELECT AVG(rate) as avgRate FROM freelancers");

    // Aggregations for charts
    const [cityDistribution] = await db.query("SELECT city, COUNT(*) as count FROM freelancers GROUP BY city ORDER BY count DESC LIMIT 5");

    // Better Skill Distribution: Split comma-separated skills
    const [allSkillsRows] = await db.query("SELECT skill FROM freelancers");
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

    // Simplest logic: If it's a full URL, use it as is. 
    // This allows the user to paste EXACTLY what n8n gives them.
    if (n8nWebhookUrl.startsWith('http')) {
      // Use as is
    } else if (n8nWebhookUrl) {
      // Fallback for old style base URLs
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
        serpapiKey: process.env.SERPAPI_KEY
      }),
    });

    if (!response.ok) {
      throw new Error(`n8n responded with status: ${response.status}`);
    }

    // Try to get sheetUrl from n8n response
    let sheetUrl = null;
    try {
      const n8nData = await response.json();
      sheetUrl = n8nData.sheetUrl || n8nData.sheet_url || null;
    } catch (e) {
      // n8n might not return JSON, that's ok
    }

    res.json({
      success: true,
      message: `✅ Scraping workflow triggered for ${keyword || 'coworking space'} in ${city || 'all cities'}! Data will appear shortly.`,
      sheetUrl
    });
  } catch (error) {
    console.error("Scraping error:", error.message);

    let userMessage = "Failed to connect to n8n. Please ensure n8n is running and accessible.";

    if (error.message.includes('status: 404')) {
      userMessage = "n8n returned 404 (Not Found). If using a Test URL, you MUST click 'Execute Workflow' in n8n BEFORE clicking the button here.";
    } else if (error.message.includes('status: 401')) {
      userMessage = "n8n returned 401 (Unauthorized). Please check your n8n credentials or API keys.";
    }

    res.status(500).json({
      success: false,
      message: userMessage,
      error: error.message
    });
  }
});

// Save scraped data from n8n
router.post("/save", async (req, res) => {
  try {
    let results = req.body.results;

    // Case 1: Body is the array itself
    if (Array.isArray(req.body)) {
      results = req.body;
    }
    // Case 2: Body is the results object { results: [...] }
    else if (req.body && Array.isArray(req.body.results)) {
      results = req.body.results;
    }
    // Case 3: Body is a single item (has business_name)
    else if (req.body && req.body.business_name) {
      results = [req.body];
    }
    // Case 4: Results is a stringified JSON
    else if (typeof results === 'string') {
      try { results = JSON.parse(results); } catch (e) { }
    }

    if (!results || !Array.isArray(results)) {
      console.error("DEBUG ERROR: Invalid format. Body keys:", Object.keys(req.body));
      return res.status(400).json({
        success: false,
        message: "Invalid format. Expected array or object with 'results' array.",
        received_keys: Object.keys(req.body)
      });
    }

    console.log(`Received ${results.length} scraped items from n8n.`);

    for (const item of results) {
      // Handle different naming conventions (n8n vs DB)
      const name = item.business_name || item.title || item.name;
      const url = item.website || item.link || item.url;
      const rating = item.rating || 0;
      const reviews = item.reviews || 0;

      // Try to extract city from address if not provided
      let city = item.city;
      if (!city && item.address) {
        // Try Moroccan format: "Fès 30050, Morocco" or "Fes, Morocco"
        const moroccanMatch = item.address.match(/,?\s*([A-Za-zÀ-ÿ\s]+?)\s*\d*,?\s*Morocco/i);
        if (moroccanMatch) {
          city = moroccanMatch[1].trim();
        } else {
          // Try US format: "Brooklyn, NY 11201"
          const usMatch = item.address.match(/,\s*([^,]+),\s*[A-Z]{2}/);
          if (usMatch) {
            city = usMatch[1].trim();
          }
        }
      }
      city = city || "Unknown";

      // Extract phone number
      const phone = item.phone || item.phone_number || null;

      if (!name) continue; // Skip if no name

      await db.query(
        "INSERT INTO scraped_places (name, address, phone, rating, reviews, url, city) VALUES (?, ?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE rating=VALUES(rating), reviews=VALUES(reviews), url=VALUES(url), phone=VALUES(phone)",
        [
          name,
          item.address,
          phone,
          rating,
          reviews,
          url,
          city
        ]
      );
    }

    res.json({ success: true, message: "Data saved successfully" });
  } catch (error) {
    console.error("Error saving scraped data:", error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
