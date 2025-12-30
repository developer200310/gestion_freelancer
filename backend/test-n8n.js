require('dotenv').config();

async function testConnection() {
    console.log("--- n8n Connectivity Test ---");
    const webhookUrl = process.env.WEBHOOK_URL;
    console.log(`WEBHOOK_URL from .env: '${webhookUrl}'`);

    if (!webhookUrl) {
        console.error("❌ ERROR: WEBHOOK_URL is missing or empty in .env");
        return;
    }

    let fullUrl = webhookUrl.trim();
    if (!fullUrl.includes('/webhook')) {
        fullUrl = fullUrl.replace(/\/$/, '') + '/webhook/scraping';
    }
    console.log(`Target URL: ${fullUrl}`);

    try {
        const fetch = (...args) => import('node-fetch').then(({ default: fetch }) => fetch(...args));

        async function tryMethod(method) {
            console.log(`\nTesting ${method} request...`);
            try {
                const options = {
                    method: method,
                    headers: { 'Content-Type': 'application/json' }
                };
                if (method === 'POST') {
                    options.body = JSON.stringify({
                        city: "Test City",
                        keyword: "test",
                        serpapiKey: process.env.SERPAPI_KEY || "missing"
                    });
                }

                const response = await fetch(fullUrl, options);
                console.log(`${method} Status: ${response.status} ${response.statusText}`);

                if (response.ok) {
                    console.log(`✅ ${method} SUCCESS!`);
                    return true;
                } else {
                    console.log(`❌ ${method} FAILURE. (Status ${response.status})`);
                    const text = await response.text();
                    if (text) console.log("Response:", text.substring(0, 100));
                    return false;
                }
            } catch (e) {
                console.error(`❌ ${method} ERROR: ${e.message}`);
                return false;
            }
        }

        const postOk = await tryMethod('POST');
        const getOk = await tryMethod('GET');

        if (getOk && !postOk) {
            console.log("\n💡 HINT: Your n8n Webhook node seems to be set to GET. Please change it to 'POST' in the n8n Webhook node parameters.");
        } else if (!getOk && !postOk) {
            console.log("\n💡 HINT: Both methods failed. Check if the URL is correct and the workflow is 'Listening' if using a Test URL.");
        } else if (postOk) {
            console.log("\n✅ POST is working! Your backend Should be able to trigger the workflow now.");
        }
    } catch (outerError) {
        console.error(`❌ CRITICAL ERROR: ${outerError.message}`);
    }
    console.log("-----------------------------");
}

testConnection();
