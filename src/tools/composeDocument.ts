import { Eta } from "eta";
import * as fs from "fs/promises";
import * as path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface ComposeDocumentParams {
  data: Record<string, any>;
  templatePath?: string;
  format?: "markdown" | "html" | "csv";
  metadata?: Record<string, any>;
}

/**
 * HTMLエスケープ関数
 */
function escapeHtml(text: string): string {
  const map: Record<string, string> = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;",
  };
  return text.replace(/[&<>"']/g, (m) => map[m]);
}

/**
 * CSV形式に変換
 */
function convertToCSV(data: any): string {
  if (Array.isArray(data)) {
    if (data.length === 0) return "";
    const keys = Object.keys(data[0]);
    const header = keys.join(",");
    const rows = data.map((row) =>
      keys.map((key) => {
        const value = String(row[key] ?? "");
        // CSVエスケープ: ダブルクォートとカンマを含む場合は囲む
        if (value.includes(",") || value.includes('"') || value.includes("\n")) {
          return `"${value.replace(/"/g, '""')}"`;
        }
        return value;
      }).join(",")
    );
    return [header, ...rows].join("\n");
  }
  // オブジェクトの場合はkey,value形式
  const entries = Object.entries(data);
  return entries
    .map(([key, value]) => {
      const val = String(value ?? "");
      if (val.includes(",") || val.includes('"') || val.includes("\n")) {
        return `${key},"${val.replace(/"/g, '""')}"`;
      }
      return `${key},${val}`;
    })
    .join("\n");
}

/**
 * テンプレートなしでMarkdownを生成
 */
function renderMarkdownWithoutTemplate(
  data: Record<string, any>,
  metadata: Record<string, any>
): string {
  const lines: string[] = [];

  // タイトル
  lines.push(`# ${metadata.title || "Document"}`);
  lines.push("");

  // メタデータ
  if (metadata.date) {
    lines.push(`**作成日:** ${metadata.date}`);
  }
  if (metadata.version) {
    lines.push(`**バージョン:** ${metadata.version}`);
  }
  if (metadata.author) {
    lines.push(`**作成者:** ${metadata.author}`);
  }
  if (lines[lines.length - 1] !== "") {
    lines.push("");
  }
  lines.push("---");
  lines.push("");

  // sections配列の特別処理
  if (data.sections && Array.isArray(data.sections)) {
    data.sections.forEach((section: any) => {
      if (section.heading) {
        lines.push(`## ${section.heading}`);
        lines.push("");
      }
      if (section.content) {
        lines.push(String(section.content));
        lines.push("");
      }
      lines.push("---");
      lines.push("");
    });

    // sections以外のフィールドがあれば処理
    const otherKeys = Object.keys(data).filter(k => k !== "sections");
    if (otherKeys.length > 0) {
      lines.push("## その他の情報");
      lines.push("");
      otherKeys.forEach((key) => {
        renderValue(key, data[key], 3);
      });
    }

    return lines.join("\n");
  }

  // データを再帰的にMarkdown化
  function renderValue(key: string, value: any, level: number = 2): void {
    const heading = "#".repeat(level);
    lines.push(`${heading} ${key}`);
    lines.push("");

    if (Array.isArray(value)) {
      if (value.length > 0 && typeof value[0] === "object" && !Array.isArray(value[0])) {
        // オブジェクトの配列 → テーブル化
        const cols = Object.keys(value[0]);
        lines.push(`| ${cols.join(" | ")} |`);
        lines.push(`| ${cols.map(() => "---").join(" | ")} |`);
        value.forEach((row) => {
          const cells = cols.map((c) => String(row[c] ?? ""));
          lines.push(`| ${cells.join(" | ")} |`);
        });
      } else {
        // シンプルな配列 → リスト化
        value.forEach((item) => {
          lines.push(`- ${typeof item === "object" ? JSON.stringify(item) : item}`);
        });
      }
    } else if (typeof value === "object" && value !== null) {
      // ネストされたオブジェクト → JSON表示
      lines.push("```json");
      lines.push(JSON.stringify(value, null, 2));
      lines.push("```");
    } else {
      // プリミティブ値
      lines.push(String(value));
    }

    lines.push("");
  }

  // すべてのデータキーを処理
  Object.keys(data).forEach((key) => {
    renderValue(key, data[key]);
  });

  return lines.join("\n");
}

/**
 * テンプレートなしでHTMLを生成
 */
function renderHtmlWithoutTemplate(
  data: Record<string, any>,
  metadata: Record<string, any>
): string {
  const parts: string[] = [];

  parts.push("<!DOCTYPE html>");
  parts.push('<html lang="ja">');
  parts.push("<head>");
  parts.push('  <meta charset="UTF-8">');
  parts.push('  <meta name="viewport" content="width=device-width, initial-scale=1.0">');
  parts.push(`  <title>${escapeHtml(metadata.title || "Document")}</title>`);
  parts.push("  <style>");
  parts.push("    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 1000px; margin: 40px auto; padding: 0 20px; line-height: 1.6; }");
  parts.push("    h1 { color: #333; border-bottom: 3px solid #4CAF50; padding-bottom: 10px; }");
  parts.push("    h2 { color: #555; margin-top: 30px; border-bottom: 1px solid #ddd; padding-bottom: 5px; }");
  parts.push("    h3 { color: #666; }");
  parts.push("    table { width: 100%; border-collapse: collapse; margin: 20px 0; }");
  parts.push("    th, td { text-align: left; padding: 12px; border: 1px solid #ddd; }");
  parts.push("    th { background-color: #f8f8f8; font-weight: bold; }");
  parts.push("    pre { background: #f4f4f4; padding: 15px; border-radius: 5px; overflow-x: auto; }");
  parts.push("    code { background: #f4f4f4; padding: 2px 6px; border-radius: 3px; }");
  parts.push("    ul { margin: 10px 0; }");
  parts.push("  </style>");
  parts.push("</head>");
  parts.push("<body>");

  // タイトル
  parts.push(`  <h1>${escapeHtml(metadata.title || "Document")}</h1>`);

  // メタデータ
  if (metadata.date || metadata.version || metadata.author) {
    parts.push("  <div>");
    if (metadata.date) {
      parts.push(`    <p><strong>作成日:</strong> ${escapeHtml(metadata.date)}</p>`);
    }
    if (metadata.version) {
      parts.push(`    <p><strong>バージョン:</strong> ${escapeHtml(metadata.version)}</p>`);
    }
    if (metadata.author) {
      parts.push(`    <p><strong>作成者:</strong> ${escapeHtml(metadata.author)}</p>`);
    }
    parts.push("  </div>");
    parts.push("  <hr>");
  }

  // sections配列の特別処理
  if (data.sections && Array.isArray(data.sections)) {
    data.sections.forEach((section: any) => {
      parts.push("  <section>");
      if (section.heading) {
        parts.push(`    <h2>${escapeHtml(section.heading)}</h2>`);
      }
      if (section.content) {
        parts.push(`    <p>${escapeHtml(String(section.content))}</p>`);
      }
      parts.push("  </section>");
      parts.push("  <hr>");
    });

    // sections以外のフィールドがあれば処理
    const otherKeys = Object.keys(data).filter(k => k !== "sections");
    if (otherKeys.length > 0) {
      parts.push("  <h2>その他の情報</h2>");
      otherKeys.forEach((key) => {
        renderValue(key, data[key], 3);
      });
    }

    parts.push("</body>");
    parts.push("</html>");
    return parts.join("\n");
  }

  // データを再帰的にHTML化
  function renderValue(key: string, value: any, level: number = 2): void {
    const tag = `h${level}`;
    parts.push(`  <${tag}>${escapeHtml(key)}</${tag}>`);

    if (Array.isArray(value)) {
      if (value.length > 0 && typeof value[0] === "object" && !Array.isArray(value[0])) {
        // オブジェクトの配列 → テーブル化
        const cols = Object.keys(value[0]);
        parts.push("  <table>");
        parts.push("    <thead>");
        parts.push("      <tr>");
        cols.forEach((col) => parts.push(`        <th>${escapeHtml(col)}</th>`));
        parts.push("      </tr>");
        parts.push("    </thead>");
        parts.push("    <tbody>");
        value.forEach((row) => {
          parts.push("      <tr>");
          cols.forEach((col) => {
            parts.push(`        <td>${escapeHtml(String(row[col] ?? ""))}</td>`);
          });
          parts.push("      </tr>");
        });
        parts.push("    </tbody>");
        parts.push("  </table>");
      } else {
        // シンプルな配列 → リスト化
        parts.push("  <ul>");
        value.forEach((item) => {
          const itemStr = typeof item === "object" ? JSON.stringify(item) : String(item);
          parts.push(`    <li>${escapeHtml(itemStr)}</li>`);
        });
        parts.push("  </ul>");
      }
    } else if (typeof value === "object" && value !== null) {
      // ネストされたオブジェクト → JSON表示
      parts.push("  <pre><code>");
      parts.push(escapeHtml(JSON.stringify(value, null, 2)));
      parts.push("  </code></pre>");
    } else {
      // プリミティブ値
      parts.push(`  <p>${escapeHtml(String(value))}</p>`);
    }
  }

  // すべてのデータキーを処理
  Object.keys(data).forEach((key) => {
    renderValue(key, data[key]);
  });

  parts.push("</body>");
  parts.push("</html>");

  return parts.join("\n");
}

/**
 * テンプレートを使ってレンダリング
 */
async function renderWithTemplate(
  data: Record<string, any>,
  metadata: Record<string, any>,
  templatePath: string,
  format: "markdown" | "html"
): Promise<string> {
  const templatesDir = path.join(__dirname, "..", "templates");

  // セキュリティ: src/templates/ 配下のみ許可
  const normalizedPath = path.normalize(templatePath);
  if (normalizedPath.includes("..")) {
    throw new Error("Invalid template path: path traversal not allowed");
  }
  const finalTemplatePath = path.join(templatesDir, normalizedPath);

  // テンプレートファイルの存在確認
  try {
    await fs.access(finalTemplatePath);
  } catch {
    throw new Error(`Template file not found: ${templatePath}`);
  }

  // テンプレートを読み込み
  const templateContent = await fs.readFile(finalTemplatePath, "utf-8");

  // Etaインスタンスを作成
  const etaInstance = new Eta({
    views: templatesDir,
    cache: false,
    autoEscape: format === "html", // HTMLの場合は自動エスケープ
  });

  // データとメタデータをマージ
  const templateData = {
    data,
    metadata: {
      title: "Document",
      date: new Date().toISOString().split("T")[0],
      ...metadata,
    },
    table_section: "", // 必要に応じて外部から渡すことも可能
  };

  // Etaでレンダリング（エラーハンドリング強化）
  try {
    return etaInstance.renderString(templateContent, templateData) as string;
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    throw new Error(
      `Template rendering failed: ${errorMessage}\n` +
        `Template: ${path.basename(finalTemplatePath)}\n` +
        `Data keys: ${Object.keys(data).join(", ")}\n` +
        `Hint: Check if the template expects specific data structure that doesn't exist in the provided data.`
    );
  }
}

/**
 * ドキュメントを生成する
 * テンプレートを使うこともできるが、使わなくても動く設計
 */
export async function composeDocument({
  data,
  templatePath,
  format = "markdown",
  metadata = {},
}: ComposeDocumentParams): Promise<string> {
  // メタデータのデフォルト値設定
  const finalMetadata = {
    title: "Document",
    date: new Date().toISOString().split("T")[0],
    ...metadata,
  };

  // CSV形式の場合（テンプレート不要）
  if (format === "csv") {
    return convertToCSV(data);
  }

  // テンプレートが指定されている場合
  if (templatePath) {
    return renderWithTemplate(data, finalMetadata, templatePath, format);
  }

  // テンプレートなしでレンダリング（デフォルトロジック）
  if (format === "markdown") {
    return renderMarkdownWithoutTemplate(data, finalMetadata);
  } else if (format === "html") {
    return renderHtmlWithoutTemplate(data, finalMetadata);
  }

  // フォールバック（通常ここには到達しない）
  return renderMarkdownWithoutTemplate(data, finalMetadata);
}
