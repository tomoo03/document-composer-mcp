import { describe, it, expect } from "vitest";
import { composeCodeSnippet } from "../src/tools/composeCodeSnippet";

describe("composeCodeSnippet", () => {
  const sampleData = {
    name: "Test Project",
    version: "1.0.0",
    dependencies: ["vitest", "typescript"],
  };

  describe("YAML形式", () => {
    it("正しくYAMLコードブロックを生成する", async () => {
      const result = await composeCodeSnippet({ data: sampleData });
      expect(result).toContain("```yaml");
      expect(result).toContain("name: Test Project");
      expect(result).toContain("version: 1.0.0");
      expect(result).toContain("dependencies:");
    });
  });

  describe("JSON形式", () => {
    it("正しくJSONコードブロックを生成する", async () => {
      const result = await composeCodeSnippet({
        data: sampleData,
        language: "json",
      });
      expect(result).toContain("```json");
      expect(result).toContain('"name": "Test Project"');
      expect(result).toContain('"version": "1.0.0"');
    });

    it("整形されたJSON(2スペースインデント)を出力する", async () => {
      const result = await composeCodeSnippet({
        data: { nested: { key: "value" } },
        language: "json",
      });
      expect(result).toContain('  "nested": {');
      expect(result).toContain('    "key": "value"');
    });
  });

  describe("TypeScript形式", () => {
    it("正しくTypeScriptコードブロックを生成する", async () => {
      const result = await composeCodeSnippet({
        data: sampleData,
        language: "typescript",
      });
      expect(result).toContain("```typescript");
      expect(result).toContain("// TypeScript Object");
      expect(result).toContain("const data = {");
      expect(result).toContain('name: "Test Project"');
    });
  });

  describe("Python形式", () => {
    it("正しくPythonコードブロックを生成する", async () => {
      const result = await composeCodeSnippet({
        data: sampleData,
        language: "python",
      });
      expect(result).toContain("```python");
      expect(result).toContain("# Python Dictionary");
      expect(result).toContain("data = {");
      expect(result).toContain('"name": "Test Project"');
    });
  });

  describe("エラーハンドリング", () => {
    it("サポートされていない言語の場合はエラーを投げる", async () => {
      await expect(
        composeCodeSnippet({
          data: sampleData,
          language: "ruby" as any,
        })
      ).rejects.toThrow("Unsupported language");
    });
  });
});
