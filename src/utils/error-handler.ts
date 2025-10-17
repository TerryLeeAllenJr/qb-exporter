import { logger } from './logger';

export class QBError extends Error {
    public readonly code: string;
    public readonly statusCode?: number;
    public readonly details?: any;

    constructor(message: string, code: string, statusCode?: number, details?: any) {
        super(message);
        this.name = 'QBError';
        this.code = code;
        this.statusCode = statusCode;
        this.details = details;
    }
}

export class AuthenticationError extends QBError {
    constructor(message: string = 'Authentication failed', details?: any) {
        super(message, 'AUTH_ERROR', 401, details);
        this.name = 'AuthenticationError';
    }
}

export class RateLimitError extends QBError {
    constructor(message: string = 'Rate limit exceeded', details?: any) {
        super(message, 'RATE_LIMIT_ERROR', 429, details);
        this.name = 'RateLimitError';
    }
}

export class APIError extends QBError {
    constructor(message: string, statusCode: number, details?: any) {
        super(message, 'API_ERROR', statusCode, details);
        this.name = 'APIError';
    }
}

export class ValidationError extends QBError {
    constructor(message: string, details?: any) {
        super(message, 'VALIDATION_ERROR', 400, details);
        this.name = 'ValidationError';
    }
}

export class NetworkError extends QBError {
    constructor(message: string, details?: any) {
        super(message, 'NETWORK_ERROR', 0, details);
        this.name = 'NetworkError';
    }
}

export class ErrorHandler {
    /**
     * Handle and log errors with appropriate responses
     */
    static handle(error: any): QBError {
        logger.error('Error occurred', error);

        // QuickBooks API specific errors
        if (error.response?.data?.Fault?.Error) {
            const qbErrors = error.response.data.Fault.Error;
            const errorMessages = qbErrors.map((err: any) => `${err.code}: ${err.Detail}`).join(', ');

            if (error.response.status === 401) {
                return new AuthenticationError(`QuickBooks authentication failed: ${errorMessages}`, qbErrors);
            } else if (error.response.status === 429) {
                return new RateLimitError(`QuickBooks rate limit exceeded: ${errorMessages}`, qbErrors);
            } else {
                return new APIError(`QuickBooks API error: ${errorMessages}`, error.response.status, qbErrors);
            }
        }

        // HTTP errors
        if (error.response) {
            const statusCode = error.response.status;
            const message = error.response.data?.message || error.message || 'HTTP request failed';

            if (statusCode === 401) {
                return new AuthenticationError(message, error.response.data);
            } else if (statusCode === 429) {
                return new RateLimitError(message, error.response.data);
            } else {
                return new APIError(message, statusCode, error.response.data);
            }
        }

        // Network errors
        if (error.code === 'ENOTFOUND' || error.code === 'ECONNREFUSED' || error.code === 'ETIMEDOUT') {
            return new NetworkError(`Network error: ${error.message}`, { code: error.code });
        }

        // Validation errors
        if (error.name === 'ValidationError' || error.message?.includes('validation')) {
            return new ValidationError(error.message, error.details);
        }

        // Generic error
        return new QBError(error.message || 'Unknown error occurred', 'UNKNOWN_ERROR', 0, error);
    }

    /**
     * Retry logic for transient errors
     */
    static async withRetry<T>(
        operation: () => Promise<T>,
        maxRetries: number = 3,
        delay: number = 1000
    ): Promise<T> {
        let lastError: any;

        for (let attempt = 1; attempt <= maxRetries; attempt++) {
            try {
                return await operation();
            } catch (error) {
                lastError = error;
                const qbError = this.handle(error);

                // Don't retry on authentication or validation errors
                if (qbError instanceof AuthenticationError || qbError instanceof ValidationError) {
                    throw qbError;
                }

                // Don't retry on last attempt
                if (attempt === maxRetries) {
                    throw qbError;
                }

                // Calculate delay with exponential backoff
                const retryDelay = delay * Math.pow(2, attempt - 1);
                logger.warn(`Attempt ${attempt} failed, retrying in ${retryDelay}ms...`, {
                    error: qbError.message,
                    attempt,
                    maxRetries
                });

                await this.sleep(retryDelay);
            }
        }

        throw this.handle(lastError);
    }

    /**
     * Sleep utility for delays
     */
    private static sleep(ms: number): Promise<void> {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    /**
     * Validate required environment variables
     */
    static validateEnvironment(): void {
        const requiredVars = [
            'QB_CLIENT_ID',
            'QB_CLIENT_SECRET',
            'QB_REALM_ID',
            'QB_ACCESS_TOKEN'
        ];

        const missing = requiredVars.filter(varName => !process.env[varName]);

        if (missing.length > 0) {
            throw new ValidationError(
                `Missing required environment variables: ${missing.join(', ')}`,
                { missing, required: requiredVars }
            );
        }
    }

    /**
     * Validate QuickBooks configuration
     */
    static validateQBConfig(config: any): void {
        if (!config.clientId || !config.clientSecret) {
            throw new ValidationError('QuickBooks client ID and secret are required');
        }

        if (!config.environment || !['sandbox', 'production'].includes(config.environment)) {
            throw new ValidationError('QuickBooks environment must be either "sandbox" or "production"');
        }

        if (!config.redirectUri) {
            throw new ValidationError('QuickBooks redirect URI is required');
        }
    }

    /**
     * Format error for user display
     */
    static formatForUser(error: QBError): string {
        switch (error.constructor) {
            case AuthenticationError:
                return `🔐 Authentication Error: ${error.message}\nPlease check your QuickBooks credentials and try re-authenticating.`;

            case RateLimitError:
                return `⏱️ Rate Limit Error: ${error.message}\nPlease wait a moment and try again.`;

            case APIError:
                return `🔌 API Error: ${error.message}\nThis might be a temporary issue with QuickBooks. Please try again later.`;

            case ValidationError:
                return `❌ Validation Error: ${error.message}\nPlease check your configuration and try again.`;

            case NetworkError:
                return `🌐 Network Error: ${error.message}\nPlease check your internet connection and try again.`;

            default:
                return `❌ Error: ${error.message}\nPlease check the logs for more details.`;
        }
    }
}
