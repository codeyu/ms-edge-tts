import { XmlEscape } from './XmlEscape';

describe('XmlEscape', () => {
    describe('escape', () => {
        it('should escape basic XML characters', () => {
            expect(XmlEscape.escape('<script>alert("XSS")</script>'))
                .toBe('&lt;script&gt;alert(&quot;XSS&quot;)&lt;/script&gt;');
        });

        it('should escape ampersand first', () => {
            expect(XmlEscape.escape('A & B'))
                .toBe('A &amp; B');
        });

        it('should handle empty string', () => {
            expect(XmlEscape.escape('')).toBe('');
        });

        it('should handle null/undefined', () => {
            expect(XmlEscape.escape(null as any)).toBe('');
            expect(XmlEscape.escape(undefined as any)).toBe('');
        });
    });

    describe('needsEscape', () => {
        it('should detect characters that need escaping', () => {
            expect(XmlEscape.needsEscape('<script>')).toBe(true);
            expect(XmlEscape.needsEscape('A & B')).toBe(true);
            expect(XmlEscape.needsEscape('He said "Hello"')).toBe(true);
            expect(XmlEscape.needsEscape("He said 'Hello'")).toBe(true);
        });

        it('should return false for safe text', () => {
            expect(XmlEscape.needsEscape('Hello World')).toBe(false);
            expect(XmlEscape.needsEscape('123456')).toBe(false);
        });
    });

    describe('smartEscape', () => {
        it('should only escape when needed', () => {
            expect(XmlEscape.smartEscape('Hello World')).toBe('Hello World');
            expect(XmlEscape.smartEscape('<script>')).toBe('&lt;script&gt;');
        });
    });
});
