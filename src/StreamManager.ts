/**
 * 流管理器 - 优化流处理和内存管理
 */
import { Readable } from "stream";
import { StreamError } from "./ErrorTypes";

export interface StreamInfo {
    audio: Readable;
    metadata: Readable | null;
    requestId: string;
    startTime: number;
    bytesReceived: number;
}

export class StreamManager {
    private _streams: Map<string, StreamInfo> = new Map();
    private _maxConcurrentStreams = 10;
    private _cleanupInterval: NodeJS.Timeout | null = null;

    constructor(maxConcurrentStreams = 10) {
        this._maxConcurrentStreams = maxConcurrentStreams;
        this._startCleanupTimer();
    }

    createStream(requestId: string, hasMetadata: boolean): StreamInfo {
        if (this._streams.size >= this._maxConcurrentStreams) {
            throw new StreamError('Maximum concurrent streams exceeded');
        }

        const audioStream = new Readable({
            read() {},
            destroy(error: Error | null, callback: (error: Error | null) => void) {
                callback(error);
            }
        });

        const metadataStream = hasMetadata ? new Readable({
            read() {}
        }) : null;

        const streamInfo: StreamInfo = {
            audio: audioStream,
            metadata: metadataStream,
            requestId,
            startTime: Date.now(),
            bytesReceived: 0
        };

        this._streams.set(requestId, streamInfo);
        return streamInfo;
    }

    pushAudioData(requestId: string, data: Uint8Array): void {
        const streamInfo = this._streams.get(requestId);
        if (!streamInfo) {
            throw new StreamError(`Stream not found: ${requestId}`);
        }

        streamInfo.bytesReceived += data.length;
        streamInfo.audio.push(data);
    }

    pushMetadata(requestId: string, data: Uint8Array): void {
        const streamInfo = this._streams.get(requestId);
        if (!streamInfo) {
            throw new StreamError(`Stream not found: ${requestId}`);
        }

        if (streamInfo.metadata) {
            streamInfo.metadata.push(data);
        }
    }

    closeStream(requestId: string): void {
        const streamInfo = this._streams.get(requestId);
        if (streamInfo) {
            streamInfo.audio.push(null);
            streamInfo.metadata?.push(null);
            this._streams.delete(requestId);
        }
    }

    getStream(requestId: string): StreamInfo | undefined {
        return this._streams.get(requestId);
    }

    getAllStreams(): StreamInfo[] {
        return Array.from(this._streams.values());
    }

    getActiveStreamCount(): number {
        return this._streams.size;
    }

    private _startCleanupTimer(): void {
        this._cleanupInterval = setInterval(() => {
            this._cleanupStaleStreams();
        }, 30000); // 每30秒清理一次
    }

    private _cleanupStaleStreams(): void {
        const now = Date.now();
        const staleThreshold = 5 * 60 * 1000; // 5分钟

        for (const [requestId, streamInfo] of this._streams.entries()) {
            if (now - streamInfo.startTime > staleThreshold) {
                console.warn(`Cleaning up stale stream: ${requestId}`);
                this.closeStream(requestId);
            }
        }
    }

    destroy(): void {
        if (this._cleanupInterval) {
            clearInterval(this._cleanupInterval);
            this._cleanupInterval = null;
        }

        // 关闭所有流
        for (const [requestId] of this._streams.entries()) {
            this.closeStream(requestId);
        }
    }
}
