const express = require('express');
const axios = require('axios');
const path = require('path');

const app = express();
const PORT = 3000;

// Uses Docker service URL when inside Docker, or localhost when testing locally
const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:5000';

// Middleware to parse form data
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Serve the HTML form
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Handle form submission and forward it to Flask
app.post('/submit', async (req, res) => {
    try {
        const { name, email } = req.body;

        // Forward data to Flask backend (bypass system HTTP_PROXY for local/Docker service calls)
        const response = await axios.post(
            `${BACKEND_URL}/submit`,
            { name, email },
            { proxy: false }
        );

        // Display Flask's response in the browser
        res.send(`
            <h2>Response from Flask Backend:</h2>
            <pre>${JSON.stringify(response.data, null, 2)}</pre>
            <a href="/">Go Back</a>
        `);
    } catch (error) {
        console.error('Error connecting to Flask:', error.message);
        res.status(500).send(`
            <h2>Error connecting to Flask Backend</h2>
            <p>${error.message}</p>
            <a href="/">Go Back</a>
        `);
    }
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Express Frontend running on http://localhost:${PORT}`);
});
