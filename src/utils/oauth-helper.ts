import { QuickBooksAPI } from '../services/quickbooks-api';
import { QBOAuthConfig, QBAccessToken } from '../types/quickbooks';
import * as readline from 'readline';

export class OAuthHelper {
    private config: QBOAuthConfig;

    constructor(config: QBOAuthConfig) {
        this.config = config;
    }

    /**
     * Interactive OAuth flow to get access token and realm ID
     */
    async performOAuthFlow(): Promise<{ accessToken: string; refreshToken: string; realmId: string }> {
        console.log('Starting QuickBooks OAuth flow...\n');

        // Step 1: Get authorization URL
        const tempApi = new QuickBooksAPI(this.config, '', '');
        const authUrl = tempApi.getAuthorizationUrl('migration-tool');

        console.log('Please follow these steps:');
        console.log('1. Open the following URL in your browser:');
        console.log(`   ${authUrl}\n`);
        console.log('2. Log in to your QuickBooks account');
        console.log('3. Authorize the application');
        console.log('4. Copy the authorization code from the redirect URL\n');

        // Step 2: Get authorization code from user
        const authCode = await this.promptForInput('Enter the authorization code: ');

        // Step 3: Exchange code for tokens
        console.log('\nExchanging authorization code for access token...');
        const tokenResponse = await tempApi.exchangeCodeForToken(authCode);

        console.log('✅ Successfully obtained access token!');
        console.log(`   Access Token: ${tokenResponse.access_token.substring(0, 20)}...`);
        console.log(`   Refresh Token: ${tokenResponse.refresh_token.substring(0, 20)}...`);
        console.log(`   Expires in: ${tokenResponse.expires_in} seconds\n`);

        // Step 4: Get realm ID
        console.log('Now we need to get your company (realm) ID...');
        const realmId = await this.promptForInput('Enter your QuickBooks company ID (realm ID): ');

        return {
            accessToken: tokenResponse.access_token,
            refreshToken: tokenResponse.refresh_token,
            realmId: realmId.trim()
        };
    }

    /**
     * Validate existing tokens and refresh if necessary
     */
    async validateAndRefreshTokens(
        accessToken: string,
        refreshToken: string,
        realmId: string
    ): Promise<{ accessToken: string; refreshToken: string; realmId: string }> {
        console.log('Validating existing tokens...');

        try {
            // Try to make a simple API call to validate the token
            const api = new QuickBooksAPI(this.config, accessToken, realmId);
            await api.getCompanyInfo();

            console.log('✅ Access token is valid!');
            return { accessToken, refreshToken, realmId };
        } catch (error) {
            console.log('❌ Access token is invalid or expired. Attempting to refresh...');

            try {
                const api = new QuickBooksAPI(this.config, accessToken, realmId);
                const tokenResponse = await api.refreshAccessToken(refreshToken);

                console.log('✅ Successfully refreshed access token!');
                return {
                    accessToken: tokenResponse.access_token,
                    refreshToken: tokenResponse.refresh_token,
                    realmId
                };
            } catch (refreshError) {
                console.log('❌ Failed to refresh token. You may need to re-authenticate.');
                throw new Error('Token refresh failed. Please run the OAuth flow again.');
            }
        }
    }

    /**
     * Helper method to prompt user for input
     */
    private async promptForInput(question: string): Promise<string> {
        const rl = readline.createInterface({
            input: process.stdin,
            output: process.stdout
        });

        return new Promise((resolve) => {
            rl.question(question, (answer) => {
                rl.close();
                resolve(answer);
            });
        });
    }

    /**
     * Save tokens to environment file
     */
    async saveTokensToEnv(
        accessToken: string,
        refreshToken: string,
        realmId: string
    ): Promise<void> {
        const envContent = `
# QuickBooks Online API Configuration
QB_CLIENT_ID=${this.config.clientId}
QB_CLIENT_SECRET=${this.config.clientSecret}
QB_REDIRECT_URI=${this.config.redirectUri}
QB_ENVIRONMENT=${this.config.environment}

# Company/Realm ID
QB_REALM_ID=${realmId}

# Access Tokens
QB_ACCESS_TOKEN=${accessToken}
QB_REFRESH_TOKEN=${refreshToken}
`;

        const fs = require('fs');
        const path = require('path');

        const envPath = path.join(process.cwd(), '.env');

        try {
            fs.writeFileSync(envPath, envContent);
            console.log(`✅ Tokens saved to ${envPath}`);
            console.log('⚠️  Make sure to add .env to your .gitignore file!');
        } catch (error) {
            console.log('❌ Failed to save tokens to .env file:', error);
        }
    }
}
