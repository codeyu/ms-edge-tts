/**
 * 测试工具类
 */
import { existsSync, mkdirSync, rmSync } from "fs";
import { join } from "path";
import { tmpdir } from "os";

export class TestUtils {
    private static _testDirs: string[] = [];

    /**
     * 创建临时测试目录
     */
    static createTempDir(prefix = "msetts-test"): string {
        const tempDir = join(tmpdir(), `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`);
        mkdirSync(tempDir, { recursive: true });
        this._testDirs.push(tempDir);
        return tempDir;
    }

    /**
     * 清理所有测试目录
     */
    static cleanup(): void {
        for (const dir of this._testDirs) {
            if (existsSync(dir)) {
                try {
                    rmSync(dir, { recursive: true, force: true });
                } catch (error) {
                    console.warn(`Failed to clean up test directory: ${dir}`, error);
                }
            }
        }
        this._testDirs = [];
    }

    /**
     * 等待指定时间
     */
    static async wait(ms: number): Promise<void> {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    /**
     * 等待条件满足
     */
    static async waitFor(condition: () => boolean, timeout = 5000, interval = 100): Promise<boolean> {
        const start = Date.now();
        while (Date.now() - start < timeout) {
            if (condition()) {
                return true;
            }
            await this.wait(interval);
        }
        return false;
    }
}
