/**
 * XML转义工具类
 * 专门为SSML场景优化的XML转义功能
 */
export class XmlEscape {
    /**
     * 转义XML特殊字符
     * @param text 需要转义的文本
     * @returns 转义后的安全文本
     */
    static escape(text: string): string {
        if (!text || typeof text !== 'string') {
            return '';
        }
        
        return text
            .replace(/&/g, '&amp;')   // & 必须最先转义
            .replace(/</g, '&lt;')     // <
            .replace(/>/g, '&gt;')     // >
            .replace(/"/g, '&quot;')   // "
            .replace(/'/g, '&apos;');  // '
    }

    /**
     * 检查文本是否包含需要转义的字符
     * @param text 要检查的文本
     * @returns 如果包含需要转义的字符返回true
     */
    static needsEscape(text: string): boolean {
        if (!text || typeof text !== 'string') {
            return false;
        }
        
        return /[<>&"']/.test(text);
    }

    /**
     * 智能转义：只在需要时进行转义
     * @param text 需要处理的文本
     * @returns 转义后的文本
     */
    static smartEscape(text: string): string {
        if (!this.needsEscape(text)) {
            return text;
        }
        return this.escape(text);
    }
}
