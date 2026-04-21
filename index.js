const express = require('express');
const axios = require('axios');
const app = express();

const PORT = process.env.PORT || 3000;
const FIREBASE_URL = "https://utsho-campaign-manager-pro-default-rtdb.asia-southeast1.firebasedatabase.app/jobs.json";

// 🔴 অত্যন্ত জরুরি: এখানে তোমার ডিভাইসের ব্রাউজারের লগইন Cookie দিতে হবে। 
// ব্রাউজারে F12 -> Network -> 'info' পেজে ক্লিক -> Request Headers থেকে 'cookie' কপি করে এখানে দাও।
const MW_COOKIE = "tomar_cookie_ekhane_dibe"; 

app.get('/', (req, res) => {
    res.send('MW Bot Server is running 24/7!');
});

app.listen(PORT, () => {
    console.log(`Server started on port ${PORT}`);
    startBot();
});

function startBot() {
    console.log("Bot timer started. Waiting for XX:XX:03 and XX:XX:33...");
    
    // প্রতি ১ সেকেন্ডে ঘড়ির সময় চেক করবে
    setInterval(() => {
        const seconds = new Date().getSeconds();
        if (seconds === 3 || seconds === 33) {
            console.log(`[Timer Trigger] Fetching data at ${seconds}s...`);
            fetchMicroworkers();
        }
    }, 1000);
}

async function fetchMicroworkers() {
    try {
        const response = await axios.get('https://ttv.microworkers.com/dotask/info/', {
            headers: {
                'Cookie': MW_COOKIE,
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0.0 Safari/537.36'
            }
        });
        console.log("Success! Data fetched length:", response.data.length);
        
        // এখানে ডাটা স্ক্র্যাপ করে Firebase এ পুশ করার কোড বসাতে হবে।
        
    } catch (error) {
        console.log("Error (Cloudflare might have blocked the IP!):", error.message);
    }
}
