import { describe, it, expect } from "vitest";
import { generateTable } from "../src/tools/generateTable";

describe("generateTable", () => {
  const sampleRows = [
    { step: 1, action: "click", target: "button" },
    { step: 2, action: "input", target: "textfield" },
    { step: 3, action: "submit", target: "form" },
  ];

  describe("Markdown形式", () => {
    it("正しくMarkdownテーブルを生成する", async () => {
      const result = await generateTable({ rows: sampleRows });
      expect(result).toContain("| step | action | target |");
      expect(result).toContain("| --- | --- | --- |");
      expect(result).toContain("| 1 | click | button |");
    });

    it("columns指定時は指定した列のみ出力", async () => {
      const result = await generateTable({
        rows: sampleRows,
        columns: ["step", "action"],
      });
      expect(result).toContain("| step | action |");
      expect(result).not.toContain("| target |");
    });

    it("空配列の場合は空文字列を返す", async () => {
      const result = await generateTable({ rows: [] });
      expect(result).toBe("");
    });
  });

  describe("HTML形式", () => {
    it("正しくHTMLテーブルを生成する", async () => {
      const result = await generateTable({
        rows: sampleRows,
        format: "html",
      });
      expect(result).toContain("<table>");
      expect(result).toContain("<thead>");
      expect(result).toContain("<tbody>");
      expect(result).toContain("<th>step</th>");
      expect(result).toContain("<td>1</td>");
    });

    it("HTMLエスケープが正しく行われる", async () => {
      const dangerousRows = [{ text: "<script>alert('XSS')</script>" }];
      const result = await generateTable({
        rows: dangerousRows,
        format: "html",
      });
      expect(result).toContain("&lt;script&gt;");
      expect(result).not.toContain("<script>");
    });
  });

  describe("CSV形式", () => {
    it("正しくCSVを生成する", async () => {
      const result = await generateTable({ rows: sampleRows, format: "csv" });
      expect(result).toContain("step,action,target");
      expect(result).toContain("1,click,button");
    });

    it("カンマを含む値を正しくエスケープする", async () => {
      const csvRows = [{ name: "John, Doe", age: 30 }];
      const result = await generateTable({ rows: csvRows, format: "csv" });
      expect(result).toContain('"John, Doe"');
    });

    it("ダブルクォートを含む値を正しくエスケープする", async () => {
      const csvRows = [{ text: 'He said "Hello"' }];
      const result = await generateTable({ rows: csvRows, format: "csv" });
      expect(result).toContain('He said ""Hello""');
    });
  });
});
