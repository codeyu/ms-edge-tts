/**
 * 改进的日志系统
 */
import { TTSConfig } from "./ConfigManager";

export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

export interface LogEntry {
    timestamp: string;
    level: LogLevel;
    message: string;
    data?: any;
    requestId?: string;
}

export class Logger {
    private _config: TTSConfig['logging'];
    private _logs: LogEntry[] = [];
    private _maxLogs = 1000;

    constructor(config: TTSConfig['logging']) {
        this._config = config;
    }

    private _shouldLog(level: LogLevel): boolean {
        const levels: LogLevel[] = ['debug', 'info', 'warn', 'error'];
        const currentLevelIndex = levels.indexOf(this._config.logLevel);
        const messageLevelIndex = levels.indexOf(level);
        return messageLevelIndex >= currentLevelIndex;
    }

    private _formatLog(level: LogLevel, message: string, data?: any, requestId?: string): LogEntry {
        return {
            timestamp: new Date().toISOString(),
            level,
            message,
            data,
            requestId
        };
    }

    private _output(entry: LogEntry): void {
        if (!this._config.enableLogger) return;

        this._logs.push(entry);
        
        // 保持日志数量限制
        if (this._logs.length > this._maxLogs) {
            this._logs = this._logs.slice(-this._maxLogs);
        }

        if (this._config.logFormat === 'json') {
            console.log(JSON.stringify(entry));
        } else {
            const prefix = `[${entry.timestamp}] [${entry.level.toUpperCase()}]`;
            const requestPrefix = entry.requestId ? `[${entry.requestId}]` : '';
            console.log(`${prefix} ${requestPrefix} ${entry.message}`, entry.data || '');
        }
    }

    debug(message: string, data?: any, requestId?: string): void {
        if (this._shouldLog('debug')) {
            this._output(this._formatLog('debug', message, data, requestId));
        }
    }

    info(message: string, data?: any, requestId?: string): void {
        if (this._shouldLog('info')) {
            this._output(this._formatLog('info', message, data, requestId));
        }
    }

    warn(message: string, data?: any, requestId?: string): void {
        if (this._shouldLog('warn')) {
            this._output(this._formatLog('warn', message, data, requestId));
        }
    }

    error(message: string, data?: any, requestId?: string): void {
        if (this._shouldLog('error')) {
            this._output(this._formatLog('error', message, data, requestId));
        }
    }

    getLogs(): LogEntry[] {
        return [...this._logs];
    }

    clearLogs(): void {
        this._logs = [];
    }

    getLogStats(): { total: number; byLevel: Record<LogLevel, number> } {
        const byLevel: Record<LogLevel, number> = {
            debug: 0,
            info: 0,
            warn: 0,
            error: 0
        };

        this._logs.forEach(log => {
            byLevel[log.level]++;
        });

        return {
            total: this._logs.length,
            byLevel
        };
    }
}
