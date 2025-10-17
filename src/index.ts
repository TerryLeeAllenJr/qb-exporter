#!/usr/bin/env node

import { Command } from 'commander';
import * as dotenv from 'dotenv';
import { QuickBooksAPI } from './services/quickbooks-api';
import { DataExporter, ExportOptions } from './services/data-exporter';
import { OAuthHelper } from './utils/oauth-helper';
import { ErrorHandler, QBError } from './utils/error-handler';
import { logger, LogLevel } from './utils/logger';
import { QBOAuthConfig } from './types/quickbooks';
import * as path from 'path';

// Load environment variables
dotenv.config();

const program = new Command();

program
    .name('qb-migration')
    .description('QuickBooks Online API data migration tool')
    .version('1.0.0');

// Global options
program
    .option('-v, --verbose', 'Enable verbose logging')
    .option('-q, --quiet', 'Suppress output except errors')
    .option('--log-level <level>', 'Set log level (debug, info, warn, error)', 'info');

// OAuth command
program
    .command('oauth')
    .description('Perform OAuth authentication flow')
    .option('--client-id <id>', 'QuickBooks client ID')
    .option('--client-secret <secret>', 'QuickBooks client secret')
    .option('--redirect-uri <uri>', 'OAuth redirect URI', 'http://localhost:3000/callback')
    .option('--environment <env>', 'Environment (sandbox or production)', 'sandbox')
    .action(async (options) => {
        try {
            const config: QBOAuthConfig = {
                clientId: options.clientId || process.env.QB_CLIENT_ID || '',
                clientSecret: options.clientSecret || process.env.QB_CLIENT_SECRET || '',
                redirectUri: options.redirectUri,
                environment: options.environment as 'sandbox' | 'production'
            };

            if (!config.clientId || !config.clientSecret) {
                console.error('❌ Error: Client ID and Client Secret are required');
                console.log('You can provide them via command line options or environment variables:');
                console.log('  --client-id <id> or QB_CLIENT_ID');
                console.log('  --client-secret <secret> or QB_CLIENT_SECRET');
                process.exit(1);
            }

            const oauthHelper = new OAuthHelper(config);
            const tokens = await oauthHelper.performOAuthFlow();

            await oauthHelper.saveTokensToEnv(tokens.accessToken, tokens.refreshToken, tokens.realmId);

            console.log('\n🎉 OAuth setup completed successfully!');
            console.log('You can now use the export command to migrate your data.');

        } catch (error) {
            const qbError = ErrorHandler.handle(error);
            console.error(ErrorHandler.formatForUser(qbError));
            process.exit(1);
        }
    });

// Export command
program
    .command('export')
    .description('Export data from QuickBooks Online')
    .option('-o, --output <dir>', 'Output directory', './export')
    .option('--format <format>', 'Export format (json or csv)', 'json')
    .option('--customers', 'Export customers')
    .option('--invoices', 'Export invoices')
    .option('--items', 'Export items')
    .option('--vendors', 'Export vendors')
    .option('--company-info', 'Export company information')
    .option('--all', 'Export all data types')
    .action(async (options) => {
        try {
            // Validate environment
            ErrorHandler.validateEnvironment();

            // Set up logging
            if (options.verbose) {
                logger.setLogLevel(LogLevel.DEBUG);
            } else if (options.quiet) {
                logger.setLogLevel(LogLevel.ERROR);
            }

            // Build export options
            const exportOptions: ExportOptions = {
                outputDir: path.resolve(options.output),
                format: options.format as 'json' | 'csv',
                includeCustomers: options.customers || options.all,
                includeInvoices: options.invoices || options.all,
                includeItems: options.items || options.all,
                includeVendors: options.vendors || options.all,
                includeCompanyInfo: options.companyInfo || options.all
            };

            // If no specific options are selected, export all
            if (!options.customers && !options.invoices && !options.items && !options.vendors && !options.companyInfo && !options.all) {
                exportOptions.includeCustomers = true;
                exportOptions.includeInvoices = true;
                exportOptions.includeItems = true;
                exportOptions.includeVendors = true;
                exportOptions.includeCompanyInfo = true;
            }

            // Create QuickBooks API client
            const config: QBOAuthConfig = {
                clientId: process.env.QB_CLIENT_ID!,
                clientSecret: process.env.QB_CLIENT_SECRET!,
                redirectUri: process.env.QB_REDIRECT_URI || 'http://localhost:3000/callback',
                environment: (process.env.QB_ENVIRONMENT as 'sandbox' | 'production') || 'sandbox'
            };

            ErrorHandler.validateQBConfig(config);

            // Validate and refresh tokens if needed
            const oauthHelper = new OAuthHelper(config);
            const tokens = await oauthHelper.validateAndRefreshTokens(
                process.env.QB_ACCESS_TOKEN!,
                process.env.QB_REFRESH_TOKEN!,
                process.env.QB_REALM_ID!
            );

            // Create API client
            const api = new QuickBooksAPI(config, tokens.accessToken, tokens.realmId);

            // Test connection
            logger.info('Testing QuickBooks connection...');
            const companyInfo = await api.getCompanyInfo();
            logger.info(`Connected to: ${companyInfo.CompanyName}`);

            // Create data exporter
            const exporter = new DataExporter(api, exportOptions);

            // Perform export
            const result = await exporter.exportAll();

            if (result.success) {
                console.log('\n🎉 Migration completed successfully!');
                console.log(`📁 Files exported to: ${exportOptions.outputDir}`);
                if (logger.getLogFile()) {
                    console.log(`📝 Log file: ${logger.getLogFile()}`);
                }
            } else {
                console.log('\n⚠️ Migration completed with errors:');
                result.errors.forEach(error => console.log(`  - ${error}`));
                process.exit(1);
            }

        } catch (error) {
            const qbError = ErrorHandler.handle(error);
            console.error(ErrorHandler.formatForUser(qbError));
            if (logger.getLogFile()) {
                console.log(`📝 Check log file for details: ${logger.getLogFile()}`);
            }
            process.exit(1);
        }
    });

// Test command
program
    .command('test')
    .description('Test QuickBooks API connection')
    .action(async () => {
        try {
            ErrorHandler.validateEnvironment();

            const config: QBOAuthConfig = {
                clientId: process.env.QB_CLIENT_ID!,
                clientSecret: process.env.QB_CLIENT_SECRET!,
                redirectUri: process.env.QB_REDIRECT_URI || 'http://localhost:3000/callback',
                environment: (process.env.QB_ENVIRONMENT as 'sandbox' | 'production') || 'sandbox'
            };

            const oauthHelper = new OAuthHelper(config);
            const tokens = await oauthHelper.validateAndRefreshTokens(
                process.env.QB_ACCESS_TOKEN!,
                process.env.QB_REFRESH_TOKEN!,
                process.env.QB_REALM_ID!
            );

            const api = new QuickBooksAPI(config, tokens.accessToken, tokens.realmId);
            const companyInfo = await api.getCompanyInfo();

            console.log('✅ Connection successful!');
            console.log(`Company: ${companyInfo.CompanyName}`);
            console.log(`Legal Name: ${companyInfo.LegalName}`);
            console.log(`Country: ${companyInfo.Country}`);
            console.log(`Environment: ${config.environment}`);

        } catch (error) {
            const qbError = ErrorHandler.handle(error);
            console.error(ErrorHandler.formatForUser(qbError));
            process.exit(1);
        }
    });

// Help command
program
    .command('help-setup')
    .description('Show setup instructions')
    .action(() => {
        console.log(`
🚀 QuickBooks Migration Tool Setup Guide
========================================

1. QuickBooks Developer Account Setup:
   - Go to https://developer.intuit.com/
   - Create a developer account
   - Create a new app and get your Client ID and Client Secret

2. Environment Setup:
   - Copy env.example to .env
   - Fill in your QuickBooks credentials:
     QB_CLIENT_ID=your_client_id
     QB_CLIENT_SECRET=your_client_secret
     QB_ENVIRONMENT=sandbox  # or production

3. OAuth Authentication:
   npm run dev oauth
   # or
   node dist/index.js oauth

4. Test Connection:
   npm run dev test
   # or
   node dist/index.js test

5. Export Data:
   npm run dev export --all
   # or
   node dist/index.js export --all

Available Export Options:
  --customers     Export customer data
  --invoices      Export invoice data
  --items         Export item/product data
  --vendors       Export vendor data
  --company-info  Export company information
  --all           Export all data types

Export Formats:
  --format json   Export as JSON (default)
  --format csv    Export as CSV

Output:
  --output <dir>  Specify output directory (default: ./export)

For more help, run: npm run dev --help
`);
    });

// Parse command line arguments
program.parse();

// Show help if no command provided
if (!process.argv.slice(2).length) {
    program.outputHelp();
}
