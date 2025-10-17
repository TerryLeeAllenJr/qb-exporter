#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const readline = require('readline');

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

function question(prompt) {
    return new Promise((resolve) => {
        rl.question(prompt, resolve);
    });
}

async function setup() {
    console.log('🚀 QuickBooks Migration Tool Setup');
    console.log('==================================\n');

    // Check if .env already exists
    const envPath = path.join(__dirname, '.env');
    if (fs.existsSync(envPath)) {
        const overwrite = await question('⚠️  .env file already exists. Overwrite? (y/N): ');
        if (overwrite.toLowerCase() !== 'y' && overwrite.toLowerCase() !== 'yes') {
            console.log('Setup cancelled.');
            rl.close();
            return;
        }
    }

    console.log('Please provide your QuickBooks Online API credentials:');
    console.log('(You can get these from https://developer.intuit.com/)\n');

    const clientId = await question('Client ID: ');
    const clientSecret = await question('Client Secret: ');
    const environment = await question('Environment (sandbox/production) [sandbox]: ') || 'sandbox';
    const redirectUri = await question('Redirect URI [http://localhost:3000/callback]: ') || 'http://localhost:3000/callback';

    const envContent = `# QuickBooks Online API Configuration
QB_CLIENT_ID=${clientId}
QB_CLIENT_SECRET=${clientSecret}
QB_REDIRECT_URI=${redirectUri}
QB_ENVIRONMENT=${environment}

# Company/Realm ID (will be set after OAuth)
QB_REALM_ID=

# Access Tokens (will be set after OAuth)
QB_ACCESS_TOKEN=
QB_REFRESH_TOKEN=
`;

    try {
        fs.writeFileSync(envPath, envContent);
        console.log('\n✅ Configuration saved to .env file');
        console.log('\nNext steps:');
        console.log('1. Run: pnpm run dev oauth');
        console.log('2. Follow the OAuth flow to authenticate');
        console.log('3. Run: pnpm run dev test (to verify connection)');
        console.log('4. Run: pnpm run dev export --all (to export data)');
    } catch (error) {
        console.error('❌ Failed to save configuration:', error.message);
    }

    rl.close();
}

setup().catch(console.error);
