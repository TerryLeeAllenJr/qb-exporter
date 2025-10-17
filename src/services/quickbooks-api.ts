import axios, { AxiosInstance, AxiosResponse } from 'axios';
import {
    QBOAuthConfig,
    QBAccessToken,
    QBCompanyInfo,
    QBCustomer,
    QBInvoice,
    QBItem,
    QBVendor,
    QBQueryResponse,
    QBError
} from '../types/quickbooks';

export class QuickBooksAPI {
    private client: AxiosInstance;
    private config: QBOAuthConfig;
    private accessToken: string;
    private realmId: string;
    private baseUrl: string;

    constructor(config: QBOAuthConfig, accessToken: string, realmId: string) {
        this.config = config;
        this.accessToken = accessToken;
        this.realmId = realmId;
        this.baseUrl = config.environment === 'production'
            ? 'https://quickbooks.api.intuit.com'
            : 'https://sandbox-quickbooks.api.intuit.com';

        this.client = axios.create({
            baseURL: `${this.baseUrl}/v3/company/${this.realmId}`,
            headers: {
                'Authorization': `Bearer ${this.accessToken}`,
                'Accept': 'application/json',
                'Content-Type': 'application/json'
            }
        });

        // Add request interceptor for logging
        this.client.interceptors.request.use(
            (config) => {
                console.log(`Making request to: ${config.method?.toUpperCase()} ${config.url}`);
                return config;
            },
            (error) => {
                console.error('Request error:', error);
                return Promise.reject(error);
            }
        );

        // Add response interceptor for error handling
        this.client.interceptors.response.use(
            (response) => response,
            (error) => {
                console.error('Response error:', error.response?.data || error.message);
                return Promise.reject(error);
            }
        );
    }

    /**
     * Get company information
     */
    async getCompanyInfo(): Promise<QBCompanyInfo> {
        try {
            const response: AxiosResponse<{ CompanyInfo: QBCompanyInfo }> =
                await this.client.get('/companyinfo/1');
            return response.data.CompanyInfo;
        } catch (error) {
            throw new Error(`Failed to get company info: ${this.getErrorMessage(error)}`);
        }
    }

    /**
     * Get all customers with pagination
     */
    async getCustomers(startPosition: number = 1, maxResults: number = 500): Promise<QBCustomer[]> {
        try {
            const response: AxiosResponse<QBQueryResponse<QBCustomer>> =
                await this.client.get('/customers', {
                    params: {
                        startPosition,
                        maxResults
                    }
                });
            return response.data.QueryResponse.Customer || [];
        } catch (error) {
            throw new Error(`Failed to get customers: ${this.getErrorMessage(error)}`);
        }
    }

    /**
     * Get all customers (handles pagination automatically)
     */
    async getAllCustomers(): Promise<QBCustomer[]> {
        const allCustomers: QBCustomer[] = [];
        let startPosition = 1;
        const maxResults = 500;
        let hasMore = true;

        while (hasMore) {
            const customers = await this.getCustomers(startPosition, maxResults);
            allCustomers.push(...customers);

            hasMore = customers.length === maxResults;
            startPosition += maxResults;
        }

        return allCustomers;
    }

    /**
     * Get all invoices with pagination
     */
    async getInvoices(startPosition: number = 1, maxResults: number = 500): Promise<QBInvoice[]> {
        try {
            const response: AxiosResponse<QBQueryResponse<QBInvoice>> =
                await this.client.get('/invoices', {
                    params: {
                        startPosition,
                        maxResults
                    }
                });
            return response.data.QueryResponse.Invoice || [];
        } catch (error) {
            throw new Error(`Failed to get invoices: ${this.getErrorMessage(error)}`);
        }
    }

    /**
     * Get all invoices (handles pagination automatically)
     */
    async getAllInvoices(): Promise<QBInvoice[]> {
        const allInvoices: QBInvoice[] = [];
        let startPosition = 1;
        const maxResults = 500;
        let hasMore = true;

        while (hasMore) {
            const invoices = await this.getInvoices(startPosition, maxResults);
            allInvoices.push(...invoices);

            hasMore = invoices.length === maxResults;
            startPosition += maxResults;
        }

        return allInvoices;
    }

    /**
     * Get all items with pagination
     */
    async getItems(startPosition: number = 1, maxResults: number = 500): Promise<QBItem[]> {
        try {
            const response: AxiosResponse<QBQueryResponse<QBItem>> =
                await this.client.get('/items', {
                    params: {
                        startPosition,
                        maxResults
                    }
                });
            return response.data.QueryResponse.Item || [];
        } catch (error) {
            throw new Error(`Failed to get items: ${this.getErrorMessage(error)}`);
        }
    }

    /**
     * Get all items (handles pagination automatically)
     */
    async getAllItems(): Promise<QBItem[]> {
        const allItems: QBItem[] = [];
        let startPosition = 1;
        const maxResults = 500;
        let hasMore = true;

        while (hasMore) {
            const items = await this.getItems(startPosition, maxResults);
            allItems.push(...items);

            hasMore = items.length === maxResults;
            startPosition += maxResults;
        }

        return allItems;
    }

    /**
     * Get all vendors with pagination
     */
    async getVendors(startPosition: number = 1, maxResults: number = 500): Promise<QBVendor[]> {
        try {
            const response: AxiosResponse<QBQueryResponse<QBVendor>> =
                await this.client.get('/vendors', {
                    params: {
                        startPosition,
                        maxResults
                    }
                });
            return response.data.QueryResponse.Vendor || [];
        } catch (error) {
            throw new Error(`Failed to get vendors: ${this.getErrorMessage(error)}`);
        }
    }

    /**
     * Get all vendors (handles pagination automatically)
     */
    async getAllVendors(): Promise<QBVendor[]> {
        const allVendors: QBVendor[] = [];
        let startPosition = 1;
        const maxResults = 500;
        let hasMore = true;

        while (hasMore) {
            const vendors = await this.getVendors(startPosition, maxResults);
            allVendors.push(...vendors);

            hasMore = vendors.length === maxResults;
            startPosition += maxResults;
        }

        return allVendors;
    }

    /**
     * Get a specific customer by ID
     */
    async getCustomer(customerId: string): Promise<QBCustomer> {
        try {
            const response: AxiosResponse<{ Customer: QBCustomer }> =
                await this.client.get(`/customers/${customerId}`);
            return response.data.Customer;
        } catch (error) {
            throw new Error(`Failed to get customer ${customerId}: ${this.getErrorMessage(error)}`);
        }
    }

    /**
     * Get a specific invoice by ID
     */
    async getInvoice(invoiceId: string): Promise<QBInvoice> {
        try {
            const response: AxiosResponse<{ Invoice: QBInvoice }> =
                await this.client.get(`/invoices/${invoiceId}`);
            return response.data.Invoice;
        } catch (error) {
            throw new Error(`Failed to get invoice ${invoiceId}: ${this.getErrorMessage(error)}`);
        }
    }

    /**
     * Get a specific item by ID
     */
    async getItem(itemId: string): Promise<QBItem> {
        try {
            const response: AxiosResponse<{ Item: QBItem }> =
                await this.client.get(`/items/${itemId}`);
            return response.data.Item;
        } catch (error) {
            throw new Error(`Failed to get item ${itemId}: ${this.getErrorMessage(error)}`);
        }
    }

    /**
     * Get a specific vendor by ID
     */
    async getVendor(vendorId: string): Promise<QBVendor> {
        try {
            const response: AxiosResponse<{ Vendor: QBVendor }> =
                await this.client.get(`/vendors/${vendorId}`);
            return response.data.Vendor;
        } catch (error) {
            throw new Error(`Failed to get vendor ${vendorId}: ${this.getErrorMessage(error)}`);
        }
    }

    /**
     * Refresh access token using refresh token
     */
    async refreshAccessToken(refreshToken: string): Promise<QBAccessToken> {
        try {
            const response: AxiosResponse<QBAccessToken> = await axios.post(
                'https://oauth.platform.intuit.com/oauth2/v1/tokens/bearer',
                new URLSearchParams({
                    grant_type: 'refresh_token',
                    refresh_token: refreshToken
                }),
                {
                    headers: {
                        'Content-Type': 'application/x-www-form-urlencoded',
                        'Authorization': `Basic ${Buffer.from(`${this.config.clientId}:${this.config.clientSecret}`).toString('base64')}`
                    }
                }
            );
            return response.data;
        } catch (error) {
            throw new Error(`Failed to refresh access token: ${this.getErrorMessage(error)}`);
        }
    }

    /**
     * Get OAuth authorization URL
     */
    getAuthorizationUrl(state?: string): string {
        const params = new URLSearchParams({
            client_id: this.config.clientId,
            scope: 'com.intuit.quickbooks.accounting',
            redirect_uri: this.config.redirectUri,
            response_type: 'code',
            access_type: 'offline'
        });

        if (state) {
            params.append('state', state);
        }

        return `https://appcenter.intuit.com/connect/oauth2?${params.toString()}`;
    }

    /**
     * Exchange authorization code for access token
     */
    async exchangeCodeForToken(authorizationCode: string): Promise<QBAccessToken> {
        try {
            const response: AxiosResponse<QBAccessToken> = await axios.post(
                'https://oauth.platform.intuit.com/oauth2/v1/tokens/bearer',
                new URLSearchParams({
                    grant_type: 'authorization_code',
                    code: authorizationCode,
                    redirect_uri: this.config.redirectUri
                }),
                {
                    headers: {
                        'Content-Type': 'application/x-www-form-urlencoded',
                        'Authorization': `Basic ${Buffer.from(`${this.config.clientId}:${this.config.clientSecret}`).toString('base64')}`
                    }
                }
            );
            return response.data;
        } catch (error) {
            throw new Error(`Failed to exchange code for token: ${this.getErrorMessage(error)}`);
        }
    }

    /**
     * Helper method to extract error message from API response
     */
    private getErrorMessage(error: any): string {
        if (error.response?.data?.Fault?.Error) {
            const errors = error.response.data.Fault.Error;
            return errors.map((err: any) => `${err.code}: ${err.Detail}`).join(', ');
        }
        return error.message || 'Unknown error occurred';
    }
}
