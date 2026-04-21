const express = require('express');
const axios = require('axios');
const cheerio = require('cheerio'); // HTML থেকে ডাটা কাটার জন্য
const app = express();

const PORT = process.env.PORT || 3000;
const FIREBASE_URL = "https://utsho-campaign-manager-pro-default-rtdb.asia-southeast1.firebasedatabase.app/jobs.json";

// User's Login Cookie
const MW_COOKIE = "butter_rac=bf728eb236b6024e7227ab31132ff0e8; ScreenY=1018; ScreenX=1292; PHPSESSID=u9kh4fentobaqjhg1snva4epts"; 

app.get('/', (req, res) => {
    res.send('MW Cloud Scraper is running 24/7!');
});

app.listen(PORT, () => {
    console.log(`Server started on port ${PORT}`);
    startBot();
});

function startBot() {
    console.log("Bot timer started. Waiting for XX:XX:03 and XX:XX:33...");
    
    setInterval(() => {
        const seconds = new Date().getSeconds();
        if (seconds === 3 || seconds === 33) {
            console.log(`[Timer] Time matched! Fetching at ${seconds}s...`);
            fetchMicroworkersAndPush();
        }
    }, 1000);
}

async function fetchMicroworkersAndPush() {
    if (!MW_COOKIE || MW_COOKIE === "এখানে_কুকিটা_পেস্ট_করো") {
        console.log("[Error] Cookie is missing! Please paste your cookie in index.js");
        return;
    }

    try {
        console.log("Sending request to Microworkers...");
        const response = await axios.get('https://www.microworkers.com/jobs.php?Filter=no&Sort=NEWEST&Id_category=09', {
            headers: {
                'Cookie': MW_COOKIE,
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/147.0.0.0 Safari/537.36'
            }
        });

        // HTML থেকে ডাটা স্ক্র্যাপ
        const $ = cheerio.load(response.data);
        console.log("Page Title:", $('title').text().trim());
        
        let jobs = [];

        $('.table-responsive table tbody tr').each((index, element) => {
            const $tr = $(element);
            const $nameElem = $tr.find('td:nth-child(2) a');
            const $td3 = $tr.find('td:nth-child(3)');
            
            if ($nameElem.length) {
                let title = $nameElem.text().trim();
                let link = 'https://ttv.microworkers.com' + $nameElem.attr('href');
                let done = "0/0";
                
                const totalRaw = $td3.text();
                const doneMatch = totalRaw.match(/(\d+)\s*\/\s*(\d+)/);
                if (doneMatch) {
                    done = doneMatch[1] + '/' + doneMatch[2];
                }
                
                jobs.push({ title, link, done });
            }
        });

        // Firebase-এ পুশ
        if (jobs.length > 0) {
            const patchPayload = {};
            jobs.forEach(job => {
                const match = job.title.match(/-([a-zA-Z0-9]+)\)/);
                const code = match ? match[1] : Buffer.from(job.title).toString('base64').substring(0, 8);
                
                patchPayload[code] = {
                    title: job.title,
                    link: job.link,
                    done: job.done,
                    timestamp: Date.now()
                };
            });

            await axios.patch(FIREBASE_URL, patchPayload);
            console.log(`[✔ SUCCESS] Scraped ${jobs.length} jobs and pushed to Firebase instantly!`);
        } else {
            console.log("[!] No jobs found in HTML. Check if Cookie expired or Cloudflare blocked the IP - Status:", response.status);
        }
        
    } catch (error) {
        console.log("[X] Failed to fetch MW:", error.message);
    }
}
