import { describe, it, expect } from "vitest";
import { composeDocument } from "../src/tools/composeDocument";

describe("composeDocument", () => {
  const sampleData = {
    summary: "テストプロジェクトの概要",
    details: [
      { title: "機能1", description: "機能1の説明" },
      { title: "機能2", description: "機能2の説明" },
    ],
  };

  describe("Markdown形式", () => {
    it("テンプレートなしで生成（デフォルトロジック）", async () => {
      const result = await composeDocument({
        data: sampleData,
        metadata: {
          title: "テストドキュメント",
          date: "2025-01-01",
        },
      });

      expect(result).toContain("# テストドキュメント");
      expect(result).toContain("**作成日:** 2025-01-01");
      expect(result).toContain("## summary");
      expect(result).toContain("テストプロジェクトの概要");
      expect(result).toContain("## details");
    });

    it("メタデータ未指定時はデフォルト値を使用", async () => {
      const result = await composeDocument({
        data: sampleData,
      });

      expect(result).toContain("# Document");
      expect(result).toMatch(/\*\*作成日:\*\* \d{4}-\d{2}-\d{2}/);
    });
  });

  describe("HTML形式", () => {
    it("HTML形式で出力", async () => {
      const result = await composeDocument({
        data: sampleData,
        format: "html",
        metadata: {
          title: "HTMLドキュメント",
        },
      });

      expect(result).toContain("<!DOCTYPE html>");
      expect(result).toContain("<html");
      expect(result).toContain("<body>");
      expect(result).toContain("HTMLドキュメント");
    });
  });

  describe("CSV形式", () => {
    it("CSV形式で配列データを出力", async () => {
      const csvData = [
        { id: 1, name: "Alice", age: 25 },
        { id: 2, name: "Bob", age: 30 },
      ];
      const result = await composeDocument({
        data: csvData,
        format: "csv",
      });

      expect(result).toContain("id,name,age");
      expect(result).toContain("1,Alice,25");
      expect(result).toContain("2,Bob,30");
    });
  });

  describe("テンプレート指定", () => {
    it("存在しないテンプレートを指定した場合はエラーになる", async () => {
      await expect(
        composeDocument({
          data: sampleData,
          templatePath: "non_existent.md",
          metadata: {
            title: "フォールバックテスト",
          },
        })
      ).rejects.toThrow("Template file not found");
    });
  });

  describe("セキュリティ", () => {
    it("パストラバーサル攻撃を防ぐ", async () => {
      await expect(
        composeDocument({
          data: sampleData,
          templatePath: "../../etc/passwd",
        })
      ).rejects.toThrow("path traversal not allowed");
    });
  });

  describe("柔軟なデータ構造", () => {
    it("detailsがなくてもエラーにならない", async () => {
      const flexibleData = {
        title: "柔軟なドキュメント",
        content: "これはdetailsフィールドがないデータです",
      };
      const result = await composeDocument({
        data: flexibleData,
        metadata: { title: "柔軟性テスト" },
      });

      expect(result).toContain("# 柔軟性テスト");
      expect(result).toContain("title");
      expect(result).toContain("content");
    });

    it("空のオブジェクトでもエラーにならない", async () => {
      const result = await composeDocument({
        data: {},
        metadata: { title: "空のデータ" },
      });

      expect(result).toContain("# 空のデータ");
    });

    it("generic.mdテンプレートで任意のデータ構造を処理できる", async () => {
      const arbitraryData = {
        testCases: [
          { name: "Test 1", status: "pass" },
          { name: "Test 2", status: "fail" },
        ],
        config: {
          timeout: 5000,
          retries: 3,
        },
      };
      const result = await composeDocument({
        data: arbitraryData,
        templatePath: "generic.md",
        metadata: { title: "汎用ドキュメント" },
      });

      expect(result).toContain("# 汎用ドキュメント");
      expect(result).toContain("testCases");
      expect(result).toContain("config");
    });
  });

  describe("テンプレートなし（デフォルトロジック）", () => {
    it("テンプレート指定なしでMarkdownを生成できる", async () => {
      const testData = {
        projectName: "Test Project",
        features: ["認証", "データ同期", "通知"],
        settings: {
          timeout: 5000,
          retries: 3,
        },
      };
      const result = await composeDocument({
        data: testData,
        format: "markdown",
        metadata: { title: "プロジェクト情報", version: "1.0" },
      });

      expect(result).toContain("# プロジェクト情報");
      expect(result).toContain("**バージョン:** 1.0");
      expect(result).toContain("## projectName");
      expect(result).toContain("## features");
      expect(result).toContain("## settings");
    });

    it("テンプレート指定なしでHTMLを生成できる", async () => {
      const testData = {
        title: "HTML生成テスト",
        items: ["Item 1", "Item 2", "Item 3"],
      };
      const result = await composeDocument({
        data: testData,
        format: "html",
        metadata: { title: "HTMLドキュメント" },
      });

      expect(result).toContain("<!DOCTYPE html>");
      expect(result).toContain("<h1>HTMLドキュメント</h1>");
      expect(result).toContain("<h2>title</h2>");
      expect(result).toContain("<h2>items</h2>");
      expect(result).toContain("<ul>");
      expect(result).toContain("<li>Item 1</li>");
    });

    it("配列データをテーブルとして自動整形する（Markdown）", async () => {
      const testData = {
        users: [
          { id: 1, name: "Alice", role: "Admin" },
          { id: 2, name: "Bob", role: "User" },
        ],
      };
      const result = await composeDocument({
        data: testData,
        format: "markdown",
        metadata: { title: "ユーザー一覧" },
      });

      expect(result).toContain("## users");
      expect(result).toContain("| id | name | role |");
      expect(result).toContain("| 1 | Alice | Admin |");
      expect(result).toContain("| 2 | Bob | User |");
    });

    it("配列データをテーブルとして自動整形する（HTML）", async () => {
      const testData = {
        products: [
          { id: 1, name: "Product A", price: 100 },
          { id: 2, name: "Product B", price: 200 },
        ],
      };
      const result = await composeDocument({
        data: testData,
        format: "html",
        metadata: { title: "商品一覧" },
      });

      expect(result).toContain("<table>");
      expect(result).toContain("<th>id</th>");
      expect(result).toContain("<th>name</th>");
      expect(result).toContain("<th>price</th>");
      expect(result).toContain("<td>Product A</td>");
      expect(result).toContain("<td>100</td>");
    });
  });

  describe("sections配列の特別処理", () => {
    it("Markdownモードでsections配列を階層的な見出し構造として展開する", async () => {
      const testData = {
        sections: [
          { heading: "テストケース1", content: "ログイン機能のテスト" },
          { heading: "テストケース2", content: "データ保存機能のテスト" },
        ],
      };
      const result = await composeDocument({
        data: testData,
        format: "markdown",
        metadata: { title: "テスト仕様書" },
      });

      expect(result).toContain("# テスト仕様書");
      expect(result).toContain("## テストケース1");
      expect(result).toContain("ログイン機能のテスト");
      expect(result).toContain("## テストケース2");
      expect(result).toContain("データ保存機能のテスト");
      expect(result).toContain("---");
    });

    it("HTMLモードでsections配列をsection要素として展開する", async () => {
      const testData = {
        sections: [
          { heading: "概要", content: "このドキュメントの目的" },
          { heading: "詳細", content: "実装の詳細説明" },
        ],
      };
      const result = await composeDocument({
        data: testData,
        format: "html",
        metadata: { title: "設計ドキュメント" },
      });

      expect(result).toContain("<section>");
      expect(result).toContain("<h2>概要</h2>");
      expect(result).toContain("<p>このドキュメントの目的</p>");
      expect(result).toContain("</section>");
      expect(result).toContain("<hr>");
      expect(result).toContain("<h2>詳細</h2>");
      expect(result).toContain("<p>実装の詳細説明</p>");
    });

    it("sections配列とその他のフィールドが混在する場合の処理", async () => {
      const testData = {
        sections: [
          { heading: "セクション1", content: "内容1" },
        ],
        author: "テスト太郎",
        version: "1.0.0",
      };
      const result = await composeDocument({
        data: testData,
        format: "markdown",
        metadata: { title: "混在テスト" },
      });

      expect(result).toContain("## セクション1");
      expect(result).toContain("内容1");
      expect(result).toContain("## その他の情報");
      expect(result).toContain("### author");
      expect(result).toContain("テスト太郎");
      expect(result).toContain("### version");
      expect(result).toContain("1.0.0");
    });

    it("sections配列の要素にheadingまたはcontentがない場合でもエラーにならない", async () => {
      const testData = {
        sections: [
          { heading: "見出しのみ" },
          { content: "内容のみ" },
          {},
        ],
      };
      const result = await composeDocument({
        data: testData,
        format: "markdown",
        metadata: { title: "部分的データテスト" },
      });

      expect(result).toContain("# 部分的データテスト");
      expect(result).toContain("## 見出しのみ");
      expect(result).toContain("内容のみ");
    });
  });
});
