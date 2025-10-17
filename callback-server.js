#!/usr/bin/env node

const http = require('http');
const url = require('url');

const PORT = 3000;

const server = http.createServer((req, res) => {
    const parsedUrl = url.parse(req.url, true);

    if (parsedUrl.pathname === '/callback') {
        const { code, state, realmId } = parsedUrl.query;

        if (code) {
            res.writeHead(200, { 'Content-Type': 'text/html' });
            res.end(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>QuickBooks OAuth Callback</title>
          <style>
            body { 
              font-family: Arial, sans-serif; 
              max-width: 600px; 
              margin: 50px auto; 
              padding: 20px;
              background-color: #f5f5f5;
            }
            .container {
              background: white;
              padding: 30px;
              border-radius: 8px;
              box-shadow: 0 2px 10px rgba(0,0,0,0.1);
            }
            .success { color: #28a745; }
            .code { 
              background: #f8f9fa; 
              padding: 10px; 
              border-radius: 4px; 
              font-family: monospace;
              word-break: break-all;
              margin: 10px 0;
            }
            .instructions {
              background: #e3f2fd;
              padding: 15px;
              border-radius: 4px;
              margin: 20px 0;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <h1 class="success">✅ QuickBooks OAuth Successful!</h1>
            <p>Your authorization code has been received.</p>
            
            <div class="instructions">
              <h3>Next Steps:</h3>
              <ol>
                <li>Copy the authorization code below</li>
                <li>Paste it into your terminal where the migration tool is waiting</li>
                <li>The tool will complete the authentication process</li>
              </ol>
            </div>
            
            <h3>Authorization Code:</h3>
            <div class="code">${code}</div>
            
            <h3>Company ID (Realm ID):</h3>
            <div class="code">${realmId || 'Not provided'}</div>
            
            <p><strong>Note:</strong> You can close this browser window after copying the code.</p>
          </div>
        </body>
        </html>
      `);

            console.log(`\n🎉 OAuth callback received!`);
            console.log(`Authorization Code: ${code}`);
            if (realmId) {
                console.log(`Company ID (Realm ID): ${realmId}`);
            }
            console.log(`\nCopy the authorization code and paste it into your terminal.`);

        } else {
            res.writeHead(400, { 'Content-Type': 'text/html' });
            res.end(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>QuickBooks OAuth Error</title>
          <style>
            body { 
              font-family: Arial, sans-serif; 
              max-width: 600px; 
              margin: 50px auto; 
              padding: 20px;
              background-color: #f5f5f5;
            }
            .container {
              background: white;
              padding: 30px;
              border-radius: 8px;
              box-shadow: 0 2px 10px rgba(0,0,0,0.1);
            }
            .error { color: #dc3545; }
          </style>
        </head>
        <body>
          <div class="container">
            <h1 class="error">❌ OAuth Error</h1>
            <p>No authorization code received. Please try the OAuth flow again.</p>
          </div>
        </body>
        </html>
      `);
        }
    } else {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('Not Found');
    }
});

server.listen(PORT, () => {
    console.log(`🚀 Callback server running on http://localhost:${PORT}`);
    console.log(`📡 Ready to receive QuickBooks OAuth callbacks`);
});

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('\n👋 Shutting down callback server...');
    server.close(() => {
        process.exit(0);
    });
});
