const express = require('express');
const path = require('path');
const axios = require('axios');

const app = express();
const PORT = process.env.PORT || 3001;
const GHL_API_KEY = process.env.GHL_API_KEY; 

// Serve static files from the 'public' directory
app.use(express.static(path.join(__dirname, 'public')));

// 1. ROUTE TO GET EMAIL COUNT FOR YOUR DASHBOARD
app.get('/api/email-stats', async (req, res) => {
    try {
        const response = await axios.get('https://services.leadconnectorhq.com/emails/schedule', {
            params: { 
                locationId: 'location/vkYbMbFSNqqb0o9GbAc0', // Get this from GHL Settings
                showStats: true 
            },
            headers: {
                'Authorization': `Bearer ${GHL_API_KEY}`,
                'Version': '2021-07-28'
            }
        });

        // 1. If GHL doesn't provide data, fallback to an empty array []
        const emails = response.data.emails || [];

        let totalSent = 0;
        let totalOpened = 0;

        // 2. Loop through and add the counts (if there are 0 emails, the loop won't run, so totalSent remains 0)
        emails.forEach(email => {
            // Using Number() ensures safe addition even if the API returns the data as strings
            totalSent += Number(email.deliveredCount || 0);
            totalOpened += Number(email.openedCount || 0);
        });

        // Total Reached % logic
        let reachedPercentage = 0;
        if (totalSent > 0) {
            reachedPercentage = ((totalOpened / totalSent) * 100).toFixed(1);
        }
        
        // 3. Send the final data (if totalSent is 0, it will send 0)
        res.status(200).json({ 
            emailCount: totalSent,
            reachedPercent: reachedPercentage
        });

    } catch (error) {
        console.error("GHL Error:", error.message);
        // Even if there's an error, send 0 to prevent the frontend from crashing
        res.status(500).json({ emailCount: 0, reachedPercent: 0 });
    }
});

// 2. YOUR OLD SUBMIT ROUTE (Keep this if you still have a contact form)
app.post('/api/submit', async (req, res) => {
    // ... (Your existing contact form code stays here)
});

if (process.env.NODE_ENV !== 'production') {
    app.listen(PORT, () => {
        console.log(`Server is running at http://localhost:${PORT}`);
    });
}

module.exports = app;