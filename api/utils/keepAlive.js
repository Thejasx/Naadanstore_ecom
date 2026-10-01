/**
 * Self-ping mechanism to keep free-tier hosting (e.g., Render, Koyeb, Glitch) awake.
 * Render free web services spin down after 15 minutes of inactivity.
 * This utility sends a ping request to /api/health every 14 minutes.
 */

export const startSelfPing = () => {
    const serverUrl = process.env.SERVER_URL || process.env.RENDER_EXTERNAL_URL;

    if (!serverUrl) {
        console.log('[Keep-Alive] No SERVER_URL or RENDER_EXTERNAL_URL specified. Self-ping disabled.');
        return;
    }

    const cleanUrl = serverUrl.replace(/\/$/, '');
    const healthUrl = `${cleanUrl}/api/health`;

    console.log(`[Keep-Alive] Service started. Target URL: ${healthUrl}`);

    // Ping every 14 minutes (14 * 60 * 1000 ms)
    const FOURTEEN_MINUTES = 14 * 60 * 1000;

    setInterval(async () => {
        try {
            const response = await fetch(healthUrl);
            if (response.ok) {
                console.log(`[Keep-Alive Ping Success] ${new Date().toISOString()} - Status: ${response.status}`);
            } else {
                console.warn(`[Keep-Alive Ping Warning] ${new Date().toISOString()} - Status: ${response.status}`);
            }
        } catch (error) {
            console.error(`[Keep-Alive Ping Error] ${new Date().toISOString()} - Error: ${error.message}`);
        }
    }, FOURTEEN_MINUTES);
};
