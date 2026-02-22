# Deploying Agri-Connect Backend to Render

## Quick Deploy Steps

1. Push current code to GitHub:
   ```bash
   git add -A
   git commit -m "Add Render deployment config"
   git push
   ```

2. Go to https://render.com and sign up (free)

3. Click "New +" -> "Web Service"

4. Connect your GitHub repo: `Agri-Connect-Cross-Platform-Mobile-App`

5. Configure:
   - **Name:** agri-connect-api
   - **Root Directory:** server
   - **Environment:** Node
   - **Build Command:** `npm install --ignore-scripts`
   - **Start Command:** `node server.js`
   - **Plan:** Free

6. Add Environment Variable:
   - Key: `PORT` -> Value: `10000`

7. Click "Create Web Service"

8. Wait ~3 minutes for first deploy. Your URL will be:
   `https://agri-connect-api.onrender.com` (or similar)

9. Test it: visit `https://your-url.onrender.com/api/health`
   Should return: `{"status":"ok","message":"Server is running"}`

10. Update the frontend .env file:
    ```
    EXPO_PUBLIC_API_URL=https://your-url.onrender.com
    ```

## Important Notes
- Free tier sleeps after 15 mins of inactivity (first request takes ~30s)
- Use https://uptimerobot.com (free) to ping `/api/health` every 5 minutes to keep it awake
- SQLite database resets on redeploy -- run demo setup on pitch day
- The .db file in the repo has seed data that auto-loads on fresh start
