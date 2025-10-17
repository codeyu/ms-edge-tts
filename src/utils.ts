/**
 * 改进的工具函数
 */

/**
 * 安全的路径拼接
 */
export const joinPath = (...parts: (string | undefined | null)[]): string => {
    return parts
        .filter(Boolean)
        .join("/")
        .replace(/\/{2,}/g, "/");
};

/**
 * 生成唯一ID
 */
export const generateId = (length = 16): string => {
    const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
};

/**
 * 安全的JSON解析
 */
export const safeJsonParse = <T>(json: string, defaultValue: T): T => {
    try {
        return JSON.parse(json);
    } catch {
        return defaultValue;
    }
};

/**
 * 延迟函数
 */
export const delay = (ms: number): Promise<void> => {
    return new Promise(resolve => setTimeout(resolve, ms));
};

/**
 * 重试函数
 */
export const retry = async <T>(
    fn: () => Promise<T>,
    maxRetries: number = 3,
    delayMs: number = 1000
): Promise<T> => {
    let lastError: Error;
    
    for (let i = 0; i <= maxRetries; i++) {
        try {
            return await fn();
        } catch (error) {
            lastError = error as Error;
            if (i < maxRetries) {
                await delay(delayMs * Math.pow(2, i)); // 指数退避
            }
        }
    }
    
    throw lastError!;
};

/**
 * 检查是否为有效的URL
 */
export const isValidUrl = (url: string): boolean => {
    try {
        new URL(url);
        return true;
    } catch {
        return false;
    }
};

/**
 * 格式化文件大小
 */
export const formatFileSize = (bytes: number): string => {
    const units = ['B', 'KB', 'MB', 'GB'];
    let size = bytes;
    let unitIndex = 0;
    
    while (size >= 1024 && unitIndex < units.length - 1) {
        size /= 1024;
        unitIndex++;
    }
    
    return `${size.toFixed(1)} ${units[unitIndex]}`;
};