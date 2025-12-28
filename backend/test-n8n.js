require('dotenv').config();

async function testConnection() {
    console.log("--- n8n Connectivity Test ---");
    const webhookUrl = process.env.WEBHOOK_URL;
    console.log(`WEBHOOK_URL from .env: '${webhookUrl}'`);

    if (!webhookUrl) {
        console.error("❌ ERROR: WEBHOOK_URL is missing or empty in .env");
        return;
    }

    const fullUrl = `${webhookUrl.trim()}/webhook/scraping`;
    console.log(`Target URL: ${fullUrl}`);

    try {
        console.log("Attempting POST request...");
        // Dynamic import for node-fetch if using CommonJS
        const fetch = (...args) => import('node-fetch').then(({ default: fetch }) => fetch(...args));

        const response = await fetch(fullUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ city: "Test City" })
        });

        console.log(`Response Status: ${response.status} ${response.statusText}`);

        if (response.ok) {
            console.log("✅ SUCCESS: Connected to n8n webhook successfully.");
        } else {
            console.log("❌ FAILURE: n8n returned an error.");
            const text = await response.text();
            console.log("Response Body:", text);
            if (response.status === 404) {
                console.log("Hint: 404 usually means the workflow is NOT active or the method/path is wrong.");
            }
        }
    } catch (error) {
        console.error("❌ ERROR: Could not connect to n8n.");
        console.error(`Details: ${error.message}`);
        if (error.code === 'ECONNREFUSED') {
            console.log("Hint: Connection refused. Is n8n running? Is the port correct?");
        }
    }
    console.log("-----------------------------");
}

testConnection();
