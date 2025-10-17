/**
 * 配置管理器 - 统一管理配置和环境检测
 */
export interface TTSConfig {
    // 连接配置
    connection: {
        maxRetries: number;
        retryDelay: number;
        connectionTimeout: number;
        heartbeatInterval: number;
    };
    
    // 流配置
    stream: {
        maxConcurrentStreams: number;
        streamTimeout: number;
        bufferSize: number;
    };
    
    // 安全配置
    security: {
        maxInputLength: number;
        maxSSMLLength: number;
        enableXmlEscape: boolean;
    };
    
    // 日志配置
    logging: {
        enableLogger: boolean;
        logLevel: 'debug' | 'info' | 'warn' | 'error';
        logFormat: 'json' | 'text';
    };
}

export class ConfigManager {
    private static _defaultConfig: TTSConfig = {
        connection: {
            maxRetries: 3,
            retryDelay: 1000,
            connectionTimeout: 10000,
            heartbeatInterval: 30000
        },
        stream: {
            maxConcurrentStreams: 10,
            streamTimeout: 300000, // 5分钟
            bufferSize: 64 * 1024 // 64KB
        },
        security: {
            maxInputLength: 10000,
            maxSSMLLength: 50000,
            enableXmlEscape: true
        },
        logging: {
            enableLogger: false,
            logLevel: 'info',
            logFormat: 'text'
        }
    };

    static getDefaultConfig(): TTSConfig {
        return { ...this._defaultConfig };
    }

    static mergeConfig(userConfig: Partial<TTSConfig>): TTSConfig {
        const merged = this.getDefaultConfig();
        
        if (userConfig.connection) {
            Object.assign(merged.connection, userConfig.connection);
        }
        
        if (userConfig.stream) {
            Object.assign(merged.stream, userConfig.stream);
        }
        
        if (userConfig.security) {
            Object.assign(merged.security, userConfig.security);
        }
        
        if (userConfig.logging) {
            Object.assign(merged.logging, userConfig.logging);
        }
        
        return merged;
    }

    static detectEnvironment(): 'browser' | 'node' {
        if (typeof window !== 'undefined' && typeof window.document !== 'undefined') {
            return 'browser';
        }
        return 'node';
    }

    static getOptimalConfig(environment: 'browser' | 'node'): Partial<TTSConfig> {
        if (environment === 'browser') {
            return {
                stream: {
                    maxConcurrentStreams: 3, // 浏览器中减少并发
                    streamTimeout: 300000,
                    bufferSize: 32 * 1024 // 减少缓冲区大小
                },
                connection: {
                    maxRetries: 3,
                    retryDelay: 1000,
                    connectionTimeout: 10000,
                    heartbeatInterval: 15000 // 更频繁的心跳
                }
            };
        }
        
        return {
            stream: {
                maxConcurrentStreams: 20, // Node.js中可以更多并发
                streamTimeout: 300000,
                bufferSize: 128 * 1024 // 更大的缓冲区
            }
        };
    }
}
