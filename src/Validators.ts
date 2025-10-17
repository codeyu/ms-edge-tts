/**
 * 输入验证器
 */
import { ValidationError } from "./ErrorTypes";
import { OUTPUT_FORMAT } from "./Output";

export class InputValidator {
    /**
     * 验证语音名称格式
     */
    static validateVoiceName(voiceName: string): void {
        if (!voiceName || typeof voiceName !== 'string') {
            throw new ValidationError('Voice name must be a non-empty string');
        }
        
        if (voiceName.length > 100) {
            throw new ValidationError('Voice name is too long (max 100 characters)');
        }
        
        // 基本格式验证：应该包含语言代码-国家代码-语音名称
        if (!/^[a-z]{2}-[A-Z]{2}-[a-zA-Z]+$/.test(voiceName)) {
            throw new ValidationError('Invalid voice name format. Expected format: xx-XX-VoiceName');
        }
    }

    /**
     * 验证输出格式
     */
    static validateOutputFormat(format: any): void {
        if (!Object.values(OUTPUT_FORMAT).includes(format)) {
            throw new ValidationError(`Invalid output format: ${format}`);
        }
    }

    /**
     * 验证输入文本
     */
    static validateInputText(text: string): void {
        if (typeof text !== 'string') {
            throw new ValidationError('Input text must be a string');
        }
        
        if (text.length === 0) {
            throw new ValidationError('Input text cannot be empty');
        }
        
        if (text.length > 10000) {
            throw new ValidationError('Input text is too long (max 10000 characters)');
        }
    }

    /**
     * 验证文件路径
     */
    static validateFilePath(path: string): void {
        if (!path || typeof path !== 'string') {
            throw new ValidationError('File path must be a non-empty string');
        }
        
        // 检查路径是否包含非法字符
        const invalidChars = /[<>:"|?*]/;
        if (invalidChars.test(path)) {
            throw new ValidationError('File path contains invalid characters');
        }
    }

    /**
     * 验证SSML内容
     */
    static validateSSML(ssml: string): void {
        if (!ssml || typeof ssml !== 'string') {
            throw new ValidationError('SSML must be a non-empty string');
        }
        
        // 基本SSML结构验证
        if (!ssml.includes('<speak') || !ssml.includes('</speak>')) {
            throw new ValidationError('Invalid SSML: missing <speak> tags');
        }
        
        if (ssml.length > 50000) {
            throw new ValidationError('SSML content is too long (max 50000 characters)');
        }
    }
}
