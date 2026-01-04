const express = require("express");
const router = express.Router();
const db = require("../config/db");

// Get chat history for a user (last 3 messages)
router.get("/history/:userId", async (req, res) => {
    try {
        //Reads userId from the URL parameters
        const { userId } = req.params;

        const result = await db.query(
            `SELECT id, user_id, sender, message, user_data, created_at 
       FROM chat_messages 
       WHERE user_id = $1 
       ORDER BY created_at DESC 
       LIMIT 3`,
            [userId]
        );

        res.json({
            success: true,
            messages: result.rows.reverse() // Return in chronological order
        });
    } catch (error) {
        console.error("Error fetching chat history:", error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// Save a chat message and extract user data
router.post("/message", async (req, res) => {
    try {
        const { userId, userName, message, sender } = req.body;

        // Extract user data from message (email, phone, etc.)
        const userDataPatterns = {
            email: /([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9_-]+)/gi,
            phone: /(\+?\d{1,3}[-.\s]?\(?\d{1,4}\)?[-.\s]?\d{1,4}[-.\s]?\d{1,9})/gi,
            website: /(https?:\/\/[^\s]+)/gi
        };
        
        //Object that will store detected user data from message.
        const extractedData = {};
        for (const [key, pattern] of Object.entries(userDataPatterns)) {
            const matches = message.match(pattern);
            if (matches) {
                extractedData[key] = matches;
            }
        }

        // Save message to database
        const result = await db.query(
            `INSERT INTO chat_messages (user_id, sender, message, user_data, created_at)
       VALUES ($1, $2, $3, $4, NOW())
       RETURNING id, user_id, sender, message, user_data, created_at`,
            [userId, sender, message, JSON.stringify(extractedData)]
        );

        res.json({
            success: true,
            message: result.rows[0]
        });
    } catch (error) {
        console.error("Error saving chat message:", error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// Send message to n8n chatbot and get response
router.post("/send", async (req, res) => {
    try {
        const { userId, userName, userMessage } = req.body;

        // Save user message
        await db.query(
            `INSERT INTO chat_messages (user_id, sender, message, created_at)
       VALUES ($1, $2, $3, NOW())`,
            [userId, 'user', userMessage]
        );

        // Send to n8n webhook
        const webhookUrl = process.env.N8N_CHATBOT_WEBHOOK || "http://localhost:5678/webhook/chatbot";
        console.log("Sending to n8n webhook:", webhookUrl);

        const n8nResponse = await fetch(webhookUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                userId,
                userName,
                message: userMessage
            }),
            timeout: 30000
        });

        if (!n8nResponse.ok) {
            throw new Error(`n8n webhook returned status ${n8nResponse.status}: ${n8nResponse.statusText}`);
        }

        const botResponse = await n8nResponse.json();
        console.log("n8n response:", botResponse);

        const reply = botResponse.message || botResponse.text || botResponse.output || "I'm processing your request...";

        // Save bot response
        await db.query(
            `INSERT INTO chat_messages (user_id, sender, message, created_at)
       VALUES ($1, $2, $3, NOW())`,
            [userId, 'bot', reply]
        );

        res.json({
            success: true,
            reply: reply
        });
    } catch (error) {
        console.error("Error sending message to chatbot:", error);
        console.error("Error details:", {
            message: error.message,
            stack: error.stack,
            webhookUrl: process.env.N8N_CHATBOT_WEBHOOK
        });
        res.status(500).json({
            success: false,
            error: "Failed to get response from chatbot service. Please check if n8n is running and the webhook URL is correct.",
            details: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
});

// Get extracted user data
router.get("/data/:userId", async (req, res) => {
    try {
        const { userId } = req.params;

        const result = await db.query(
            `SELECT DISTINCT user_data FROM chat_messages 
       WHERE user_id = $1 AND user_data IS NOT NULL`,
            [userId]
        );

        const allData = {};
        result.rows.forEach(row => {
            const data = typeof row.user_data === 'string' ? JSON.parse(row.user_data) : row.user_data;
            Object.assign(allData, data);
        });

        res.json({
            success: true,
            userData: allData
        });
    } catch (error) {
        console.error("Error fetching user data:", error);
        res.status(500).json({ success: false, error: error.message });
    }
});

module.exports = router;
