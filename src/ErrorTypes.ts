/**
 * 自定义错误类型定义
 */
export class MsEdgeTTSError extends Error {
    constructor(message: string, public code: string, public originalError?: Error) {
        super(message);
        this.name = 'MsEdgeTTSError';
    }
}

export class ConnectionError extends MsEdgeTTSError {
    constructor(message: string, originalError?: Error) {
        super(message, 'CONNECTION_ERROR', originalError);
        this.name = 'ConnectionError';
    }
}

export class AuthenticationError extends MsEdgeTTSError {
    constructor(message: string, originalError?: Error) {
        super(message, 'AUTHENTICATION_ERROR', originalError);
        this.name = 'AuthenticationError';
    }
}

export class ValidationError extends MsEdgeTTSError {
    constructor(message: string, originalError?: Error) {
        super(message, 'VALIDATION_ERROR', originalError);
        this.name = 'ValidationError';
    }
}

export class StreamError extends MsEdgeTTSError {
    constructor(message: string, originalError?: Error) {
        super(message, 'STREAM_ERROR', originalError);
        this.name = 'StreamError';
    }
}
