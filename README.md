# QuickBooks Online API Migration Tool

A TypeScript-based tool for migrating data from QuickBooks Online to your new CRM system. This tool provides a comprehensive solution for extracting customers, invoices, items, vendors, and company information from QuickBooks Online via their REST API.

## Features

- 🔐 **OAuth 2.0 Authentication** - Secure authentication with QuickBooks Online
- 📊 **Comprehensive Data Export** - Export customers, invoices, items, vendors, and company info
- 📁 **Multiple Export Formats** - Support for JSON and CSV formats
- 🔄 **Automatic Pagination** - Handles large datasets with automatic pagination
- 🛡️ **Error Handling** - Robust error handling with retry logic
- 📝 **Detailed Logging** - Comprehensive logging for debugging and monitoring
- 🚀 **CLI Interface** - Easy-to-use command-line interface

## Prerequisites

- Node.js 16+ and npm/pnpm
- QuickBooks Online Developer Account
- QuickBooks Online company with API access

## Installation

1. Clone or download this repository
2. Install dependencies:

```bash
pnpm install
# or
npm install
```

3. Build the project:

```bash
pnpm run build
# or
npm run build
```

4. Run the interactive setup (optional):

```bash
pnpm run setup
# or
npm run setup
```

## QuickBooks Developer Setup

1. Go to [Intuit Developer](https://developer.intuit.com/)
2. Create a developer account
3. Create a new app and note down:
   - Client ID
   - Client Secret
   - Redirect URI (use `http://localhost:3000/callback` for testing)

## Configuration

1. Copy the example environment file:

```bash
cp env.example .env
```

2. Edit `.env` with your QuickBooks credentials:

```env
QB_CLIENT_ID=your_client_id_here
QB_CLIENT_SECRET=your_client_secret_here
QB_REDIRECT_URI=http://localhost:3000/callback
QB_ENVIRONMENT=sandbox
```

## Usage

### 1. OAuth Authentication

First, you need to authenticate with QuickBooks Online:

```bash
# Using pnpm
pnpm run dev oauth

# Using npm
npm run dev oauth

# Or after building
node dist/index.js oauth
```

This will:
- Open a browser window for QuickBooks authentication
- Guide you through the OAuth flow
- Save your access tokens to the `.env` file

### 2. Test Connection

Verify your connection works:

```bash
pnpm run dev test
```

### 3. Export Data

Export all data:

```bash
pnpm run dev export --all
```

Export specific data types:

```bash
# Export only customers and invoices
pnpm run dev export --customers --invoices

# Export in CSV format
pnpm run dev export --all --format csv

# Export to custom directory
pnpm run dev export --all --output ./my-export
```

## Command Reference

### OAuth Command

```bash
pnpm run dev oauth [options]
```

Options:
- `--client-id <id>` - QuickBooks client ID
- `--client-secret <secret>` - QuickBooks client secret
- `--redirect-uri <uri>` - OAuth redirect URI (default: http://localhost:3000/callback)
- `--environment <env>` - Environment: sandbox or production (default: sandbox)

### Export Command

```bash
pnpm run dev export [options]
```

Options:
- `-o, --output <dir>` - Output directory (default: ./export)
- `--format <format>` - Export format: json or csv (default: json)
- `--customers` - Export customers
- `--invoices` - Export invoices
- `--items` - Export items
- `--vendors` - Export vendors
- `--company-info` - Export company information
- `--all` - Export all data types

### Test Command

```bash
pnpm run dev test
```

### Help Command

```bash
pnpm run dev help-setup
```

## Output Structure

The tool creates the following files in your output directory:

```
export/
├── company-info.json    # Company information
├── customers.json       # Customer data
├── invoices.json        # Invoice data
├── items.json          # Item/product data
└── vendors.json        # Vendor data
```

## Data Models

### Customer Data
- Basic information (name, email, phone)
- Billing and shipping addresses
- Account balance and payment terms
- Custom fields and notes

### Invoice Data
- Invoice details (number, date, amount)
- Customer information
- Line items with descriptions and amounts
- Tax information
- Payment status

### Item Data
- Product/service information
- Pricing and inventory details
- Account mappings
- Tax settings

### Vendor Data
- Vendor contact information
- Billing addresses
- Account balances
- Payment terms

## Error Handling

The tool includes comprehensive error handling:

- **Authentication Errors** - Automatic token refresh
- **Rate Limiting** - Automatic retry with exponential backoff
- **Network Errors** - Retry logic for transient failures
- **Validation Errors** - Clear error messages for configuration issues

## Logging

Logs are automatically created in the `./logs` directory with timestamps. Log levels:

- `DEBUG` - Detailed debugging information
- `INFO` - General information
- `WARN` - Warning messages
- `ERROR` - Error messages

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `QB_CLIENT_ID` | QuickBooks app client ID | Yes |
| `QB_CLIENT_SECRET` | QuickBooks app client secret | Yes |
| `QB_REDIRECT_URI` | OAuth redirect URI | Yes |
| `QB_ENVIRONMENT` | Environment (sandbox/production) | Yes |
| `QB_REALM_ID` | Company ID (set after OAuth) | Yes |
| `QB_ACCESS_TOKEN` | Access token (set after OAuth) | Yes |
| `QB_REFRESH_TOKEN` | Refresh token (set after OAuth) | Yes |

## Troubleshooting

### Common Issues

1. **Authentication Failed**
   - Verify your Client ID and Secret
   - Ensure your redirect URI matches exactly
   - Check that your app is approved for production (if using production environment)

2. **Rate Limiting**
   - The tool automatically handles rate limits with retry logic
   - For large datasets, consider running exports during off-peak hours

3. **Token Expired**
   - Run the OAuth flow again to get fresh tokens
   - The tool will attempt to refresh tokens automatically

4. **Network Issues**
   - Check your internet connection
   - Verify QuickBooks API status
   - Try again after a few minutes

### Getting Help

Run the help command for setup instructions:

```bash
pnpm run dev help-setup
```

## Development

### Project Structure

```
src/
├── index.ts              # Main CLI entry point
├── types/
│   └── quickbooks.ts     # TypeScript type definitions
├── services/
│   ├── quickbooks-api.ts # QuickBooks API client
│   └── data-exporter.ts  # Data export functionality
└── utils/
    ├── oauth-helper.ts   # OAuth authentication helper
    ├── logger.ts         # Logging utility
    └── error-handler.ts  # Error handling utilities
```

### Building

```bash
pnpm run build
```

### Development Mode

```bash
pnpm run dev [command]
```

## License

ISC License

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## Support

For issues and questions:
1. Check the troubleshooting section
2. Review the logs in the `./logs` directory
3. Create an issue with detailed error information
