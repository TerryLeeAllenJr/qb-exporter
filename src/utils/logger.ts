import * as fs from 'fs';
import * as path from 'path';

export enum LogLevel {
    DEBUG = 0,
    INFO = 1,
    WARN = 2,
    ERROR = 3
}

export class Logger {
    private logLevel: LogLevel;
    private logFile?: string;
    private logDir: string;

    constructor(logLevel: LogLevel = LogLevel.INFO, logDir: string = './logs') {
        this.logLevel = logLevel;
        this.logDir = logDir;

        // Ensure log directory exists
        if (!fs.existsSync(this.logDir)) {
            fs.mkdirSync(this.logDir, { recursive: true });
        }

        // Create log file with timestamp
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        this.logFile = path.join(this.logDir, `qb-migration-${timestamp}.log`);
    }

    /**
     * Log debug message
     */
    debug(message: string, data?: any): void {
        this.log(LogLevel.DEBUG, 'DEBUG', message, data);
    }

    /**
     * Log info message
     */
    info(message: string, data?: any): void {
        this.log(LogLevel.INFO, 'INFO', message, data);
    }

    /**
     * Log warning message
     */
    warn(message: string, data?: any): void {
        this.log(LogLevel.WARN, 'WARN', message, data);
    }

    /**
     * Log error message
     */
    error(message: string, error?: Error | any): void {
        this.log(LogLevel.ERROR, 'ERROR', message, error);
    }

    /**
     * Internal log method
     */
    private log(level: LogLevel, levelName: string, message: string, data?: any): void {
        if (level < this.logLevel) return;

        const timestamp = new Date().toISOString();
        const logEntry = {
            timestamp,
            level: levelName,
            message,
            data: data || null
        };

        const logLine = `[${timestamp}] ${levelName}: ${message}${data ? ` | Data: ${JSON.stringify(data)}` : ''}`;

        // Console output
        switch (level) {
            case LogLevel.DEBUG:
                console.debug(logLine);
                break;
            case LogLevel.INFO:
                console.info(logLine);
                break;
            case LogLevel.WARN:
                console.warn(logLine);
                break;
            case LogLevel.ERROR:
                console.error(logLine);
                break;
        }

        // File output
        if (this.logFile) {
            try {
                fs.appendFileSync(this.logFile, logLine + '\n', 'utf8');
            } catch (error) {
                console.error('Failed to write to log file:', error);
            }
        }
    }

    /**
     * Set log level
     */
    setLogLevel(level: LogLevel): void {
        this.logLevel = level;
    }

    /**
     * Get current log file path
     */
    getLogFile(): string | undefined {
        return this.logFile;
    }

    /**
     * Create a child logger with additional context
     */
    child(context: string): Logger {
        const childLogger = new Logger(this.logLevel, this.logDir);
        const originalLog = childLogger.log.bind(childLogger);

        childLogger.log = (level: LogLevel, levelName: string, message: string, data?: any) => {
            originalLog(level, levelName, `[${context}] ${message}`, data);
        };

        return childLogger;
    }
}

// Global logger instance
export const logger = new Logger();
