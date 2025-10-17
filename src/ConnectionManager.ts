/**
 * 连接管理器 - 处理WebSocket连接的生命周期
 */
import WebSocket from "isomorphic-ws";
import { ConnectionError } from "./ErrorTypes";

export interface ConnectionConfig {
    maxRetries: number;
    retryDelay: number;
    connectionTimeout: number;
    heartbeatInterval: number;
}

export class ConnectionManager {
    private _ws: WebSocket | null = null;
    private _config: ConnectionConfig;
    private _retryCount = 0;
    private _heartbeatTimer: NodeJS.Timeout | null = null;
    private _connectionTimer: NodeJS.Timeout | null = null;

    constructor(config: Partial<ConnectionConfig> = {}) {
        this._config = {
            maxRetries: 3,
            retryDelay: 1000,
            connectionTimeout: 10000,
            heartbeatInterval: 30000,
            ...config
        };
    }

    async connect(url: string, agent?: any): Promise<WebSocket> {
        return new Promise((resolve, reject) => {
            try {
                this._ws = new WebSocket(url, { agent });
                this._ws.binaryType = "arraybuffer";

                // 设置连接超时
                this._connectionTimer = setTimeout(() => {
                    this._ws?.close();
                    reject(new ConnectionError('Connection timeout'));
                }, this._config.connectionTimeout);

                this._ws.onopen = () => {
                    if (this._connectionTimer) {
                        clearTimeout(this._connectionTimer);
                        this._connectionTimer = null;
                    }
                    this._retryCount = 0;
                    this._startHeartbeat();
                    resolve(this._ws!);
                };

                this._ws.onerror = (error) => {
                    if (this._connectionTimer) {
                        clearTimeout(this._connectionTimer);
                        this._connectionTimer = null;
                    }
                    const errorObj = error instanceof Error ? error : new Error('WebSocket error');
                    reject(new ConnectionError('WebSocket connection failed', errorObj));
                };

                this._ws.onclose = (event) => {
                    this._stopHeartbeat();
                    if (event.code !== 1000 && this._retryCount < this._config.maxRetries) {
                        this._retryWithBackoff(url, agent, resolve, reject);
                    }
                };

            } catch (error) {
                reject(new ConnectionError('Failed to create WebSocket', error as Error));
            }
        });
    }

    private async _retryWithBackoff(
        url: string, 
        agent: any, 
        resolve: (ws: WebSocket) => void, 
        reject: (error: Error) => void
    ) {
        this._retryCount++;
        const delay = this._config.retryDelay * Math.pow(2, this._retryCount - 1);
        
        setTimeout(async () => {
            try {
                const ws = await this.connect(url, agent);
                resolve(ws);
            } catch (error) {
                reject(error as Error);
            }
        }, delay);
    }

    private _startHeartbeat() {
        this._heartbeatTimer = setInterval(() => {
            if (this._ws?.readyState === WebSocket.OPEN) {
                this._ws.ping();
            }
        }, this._config.heartbeatInterval);
    }

    private _stopHeartbeat() {
        if (this._heartbeatTimer) {
            clearInterval(this._heartbeatTimer);
            this._heartbeatTimer = null;
        }
    }

    close() {
        this._stopHeartbeat();
        if (this._connectionTimer) {
            clearTimeout(this._connectionTimer);
            this._connectionTimer = null;
        }
        this._ws?.close();
        this._ws = null;
    }

    get isConnected(): boolean {
        return this._ws?.readyState === WebSocket.OPEN;
    }

    get retryCount(): number {
        return this._retryCount;
    }
}
