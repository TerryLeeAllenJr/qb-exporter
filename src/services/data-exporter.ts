import { QuickBooksAPI } from './quickbooks-api';
import { QBCustomer, QBInvoice, QBItem, QBVendor, QBCompanyInfo } from '../types/quickbooks';
import * as fs from 'fs';
import * as path from 'path';

export interface ExportOptions {
    outputDir: string;
    includeCustomers: boolean;
    includeInvoices: boolean;
    includeItems: boolean;
    includeVendors: boolean;
    includeCompanyInfo: boolean;
    format: 'json' | 'csv';
}

export interface ExportResult {
    success: boolean;
    files: string[];
    errors: string[];
    summary: {
        customers?: number;
        invoices?: number;
        items?: number;
        vendors?: number;
        companyInfo?: boolean;
    };
}

export class DataExporter {
    private api: QuickBooksAPI;
    private options: ExportOptions;

    constructor(api: QuickBooksAPI, options: ExportOptions) {
        this.api = api;
        this.options = options;
    }

    /**
     * Export all selected data from QuickBooks
     */
    async exportAll(): Promise<ExportResult> {
        const result: ExportResult = {
            success: true,
            files: [],
            errors: [],
            summary: {}
        };

        console.log('🚀 Starting QuickBooks data export...\n');

        // Ensure output directory exists
        if (!fs.existsSync(this.options.outputDir)) {
            fs.mkdirSync(this.options.outputDir, { recursive: true });
        }

        try {
            // Export company info
            if (this.options.includeCompanyInfo) {
                console.log('📊 Exporting company information...');
                const companyInfo = await this.exportCompanyInfo();
                if (companyInfo) {
                    result.files.push(companyInfo);
                    result.summary.companyInfo = true;
                }
            }

            // Export customers
            if (this.options.includeCustomers) {
                console.log('👥 Exporting customers...');
                const customerFile = await this.exportCustomers();
                if (customerFile) {
                    result.files.push(customerFile);
                    result.summary.customers = await this.getRecordCount(customerFile);
                }
            }

            // Export invoices
            if (this.options.includeInvoices) {
                console.log('📄 Exporting invoices...');
                const invoiceFile = await this.exportInvoices();
                if (invoiceFile) {
                    result.files.push(invoiceFile);
                    result.summary.invoices = await this.getRecordCount(invoiceFile);
                }
            }

            // Export items
            if (this.options.includeItems) {
                console.log('📦 Exporting items...');
                const itemFile = await this.exportItems();
                if (itemFile) {
                    result.files.push(itemFile);
                    result.summary.items = await this.getRecordCount(itemFile);
                }
            }

            // Export vendors
            if (this.options.includeVendors) {
                console.log('🏢 Exporting vendors...');
                const vendorFile = await this.exportVendors();
                if (vendorFile) {
                    result.files.push(vendorFile);
                    result.summary.vendors = await this.getRecordCount(vendorFile);
                }
            }

            console.log('\n✅ Export completed successfully!');
            this.printSummary(result.summary);

        } catch (error) {
            result.success = false;
            result.errors.push(error instanceof Error ? error.message : String(error));
            console.error('\n❌ Export failed:', error);
        }

        return result;
    }

    /**
     * Export company information
     */
    private async exportCompanyInfo(): Promise<string | null> {
        try {
            const companyInfo = await this.api.getCompanyInfo();
            const filename = `company-info.${this.options.format}`;
            const filepath = path.join(this.options.outputDir, filename);

            await this.writeToFile(filepath, [companyInfo]);
            console.log(`   ✅ Company info exported to ${filename}`);
            return filepath;
        } catch (error) {
            console.error(`   ❌ Failed to export company info: ${error}`);
            return null;
        }
    }

    /**
     * Export all customers
     */
    private async exportCustomers(): Promise<string | null> {
        try {
            const customers = await this.api.getAllCustomers();
            const filename = `customers.${this.options.format}`;
            const filepath = path.join(this.options.outputDir, filename);

            await this.writeToFile(filepath, customers);
            console.log(`   ✅ ${customers.length} customers exported to ${filename}`);
            return filepath;
        } catch (error) {
            console.error(`   ❌ Failed to export customers: ${error}`);
            return null;
        }
    }

    /**
     * Export all invoices
     */
    private async exportInvoices(): Promise<string | null> {
        try {
            const invoices = await this.api.getAllInvoices();
            const filename = `invoices.${this.options.format}`;
            const filepath = path.join(this.options.outputDir, filename);

            await this.writeToFile(filepath, invoices);
            console.log(`   ✅ ${invoices.length} invoices exported to ${filename}`);
            return filepath;
        } catch (error) {
            console.error(`   ❌ Failed to export invoices: ${error}`);
            return null;
        }
    }

    /**
     * Export all items
     */
    private async exportItems(): Promise<string | null> {
        try {
            const items = await this.api.getAllItems();
            const filename = `items.${this.options.format}`;
            const filepath = path.join(this.options.outputDir, filename);

            await this.writeToFile(filepath, items);
            console.log(`   ✅ ${items.length} items exported to ${filename}`);
            return filepath;
        } catch (error) {
            console.error(`   ❌ Failed to export items: ${error}`);
            return null;
        }
    }

    /**
     * Export all vendors
     */
    private async exportVendors(): Promise<string | null> {
        try {
            const vendors = await this.api.getAllVendors();
            const filename = `vendors.${this.options.format}`;
            const filepath = path.join(this.options.outputDir, filename);

            await this.writeToFile(filepath, vendors);
            console.log(`   ✅ ${vendors.length} vendors exported to ${filename}`);
            return filepath;
        } catch (error) {
            console.error(`   ❌ Failed to export vendors: ${error}`);
            return null;
        }
    }

    /**
     * Write data to file in specified format
     */
    private async writeToFile(filepath: string, data: any[]): Promise<void> {
        if (this.options.format === 'json') {
            const jsonData = JSON.stringify(data, null, 2);
            fs.writeFileSync(filepath, jsonData, 'utf8');
        } else if (this.options.format === 'csv') {
            const csvData = this.convertToCSV(data);
            fs.writeFileSync(filepath, csvData, 'utf8');
        }
    }

    /**
     * Convert data to CSV format
     */
    private convertToCSV(data: any[]): string {
        if (data.length === 0) return '';

        // Get all unique keys from all objects
        const allKeys = new Set<string>();
        data.forEach(item => {
            this.extractKeys(item, '', allKeys);
        });

        const headers = Array.from(allKeys).sort();
        const csvRows = [headers.join(',')];

        data.forEach(item => {
            const row = headers.map(header => {
                const value = this.getNestedValue(item, header);
                return this.escapeCSVValue(value);
            });
            csvRows.push(row.join(','));
        });

        return csvRows.join('\n');
    }

    /**
     * Extract all keys from nested objects
     */
    private extractKeys(obj: any, prefix: string, keys: Set<string>): void {
        if (obj === null || obj === undefined) return;

        if (typeof obj === 'object' && !Array.isArray(obj)) {
            Object.keys(obj).forEach(key => {
                const fullKey = prefix ? `${prefix}.${key}` : key;
                if (typeof obj[key] === 'object' && obj[key] !== null && !Array.isArray(obj[key])) {
                    this.extractKeys(obj[key], fullKey, keys);
                } else {
                    keys.add(fullKey);
                }
            });
        } else {
            keys.add(prefix);
        }
    }

    /**
     * Get nested value from object using dot notation
     */
    private getNestedValue(obj: any, path: string): any {
        return path.split('.').reduce((current, key) => {
            return current && current[key] !== undefined ? current[key] : '';
        }, obj);
    }

    /**
     * Escape CSV value
     */
    private escapeCSVValue(value: any): string {
        if (value === null || value === undefined) return '';

        const stringValue = String(value);
        if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
            return `"${stringValue.replace(/"/g, '""')}"`;
        }
        return stringValue;
    }

    /**
     * Get record count from exported file
     */
    private async getRecordCount(filepath: string): Promise<number> {
        try {
            const content = fs.readFileSync(filepath, 'utf8');
            if (this.options.format === 'json') {
                const data = JSON.parse(content);
                return Array.isArray(data) ? data.length : 1;
            } else if (this.options.format === 'csv') {
                const lines = content.split('\n').filter(line => line.trim());
                return Math.max(0, lines.length - 1); // Subtract header row
            }
        } catch (error) {
            console.error(`Failed to count records in ${filepath}:`, error);
        }
        return 0;
    }

    /**
     * Print export summary
     */
    private printSummary(summary: ExportResult['summary']): void {
        console.log('\n📊 Export Summary:');
        console.log('==================');

        if (summary.companyInfo) {
            console.log('✅ Company Information: Exported');
        }

        if (summary.customers !== undefined) {
            console.log(`✅ Customers: ${summary.customers} records`);
        }

        if (summary.invoices !== undefined) {
            console.log(`✅ Invoices: ${summary.invoices} records`);
        }

        if (summary.items !== undefined) {
            console.log(`✅ Items: ${summary.items} records`);
        }

        if (summary.vendors !== undefined) {
            console.log(`✅ Vendors: ${summary.vendors} records`);
        }

        console.log(`\n📁 Files saved to: ${this.options.outputDir}`);
    }
}
