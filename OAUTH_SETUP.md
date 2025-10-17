# QuickBooks OAuth Setup Guide

## The Problem
QuickBooks Online API doesn't allow `localhost` URLs for security reasons. You need a publicly accessible URL for the OAuth redirect.

## Solution: Using ngrok (Recommended)

### Step 1: Start the Callback Server
In one terminal window, start the callback server:
```bash
pnpm run callback-server
```
This will start a server on `http://localhost:3000` that can receive OAuth callbacks.

### Step 2: Start ngrok
In a **second terminal window**, start ngrok:
```bash
pnpm run ngrok
```

You'll see output like:
```
Session Status                online
Account                       your-email@example.com
Version                       3.30.0
Region                        United States (us)
Latency                       45ms
Web Interface                 http://127.0.0.1:4040
Forwarding                    https://abc123.ngrok.io -> http://localhost:3000
```

**Copy the forwarding URL** (e.g., `https://abc123.ngrok.io`)

### Step 3: Configure QuickBooks App
1. Go to [Intuit Developer Dashboard](https://developer.intuit.com/)
2. Sign in and go to "My Apps"
3. Select your app
4. Go to "Keys & OAuth" section
5. In "Redirect URIs", add:
   ```
   https://abc123.ngrok.io/callback
   ```
   (Replace `abc123` with your actual ngrok subdomain)
6. Save the changes

### Step 4: Update Environment
Update your `.env` file with the ngrok URL:
```env
QB_REDIRECT_URI=https://abc123.ngrok.io/callback
```

### Step 5: Run OAuth Flow
Now you can run the OAuth authentication:
```bash
pnpm run dev oauth
```

## Alternative Solutions

### Option 1: Use a Free Hosting Service
Create a simple HTML page on:
- **Vercel**: https://vercel.com
- **Netlify**: https://netlify.com
- **Heroku**: https://heroku.com

The page just needs to display the authorization code from the URL parameters.

### Option 2: Use Your Own Domain
If you have a domain, create a simple callback page at:
```
https://yourdomain.com/qb-callback
```

### Option 3: Use a Different Public URL
You can use any publicly accessible URL, such as:
- A GitHub Pages site
- A simple web server you control
- Any other public endpoint

## Important Notes

1. **ngrok URLs change** each time you restart ngrok (unless you have a paid account)
2. **Keep both terminals open** during the OAuth process
3. **The callback server** will display a nice web page with your authorization code
4. **Copy the code** from the web page and paste it into your terminal

## Troubleshooting

### "ngrok not found"
Install ngrok:
```bash
brew install ngrok
```

### "Port 3000 already in use"
Use a different port:
```bash
# Start callback server on port 3001
PORT=3001 node callback-server.js

# Start ngrok on port 3001
ngrok http 3001
```

### "Invalid redirect URI"
Make sure the URL in your QuickBooks app matches exactly:
- No trailing slashes
- Correct protocol (https)
- Exact path (/callback)

## Complete Workflow

1. **Terminal 1**: `pnpm run callback-server`
2. **Terminal 2**: `pnpm run ngrok`
3. **Copy ngrok URL** and add to QuickBooks app
4. **Update .env** with the ngrok URL
5. **Terminal 3**: `pnpm run dev oauth`
6. **Follow the OAuth flow** in your browser
7. **Copy the code** from the callback page
8. **Paste the code** into your terminal

That's it! Your OAuth setup is complete.
