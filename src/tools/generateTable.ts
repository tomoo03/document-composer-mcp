interface GenerateTableParams {
  rows: Record<string, any>[];
  columns?: string[];
  format?: "markdown" | "html" | "csv";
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
 * Markdownテーブルを生成
 */
function generateMarkdownTable(rows: Record<string, any>[], columns: string[]): string {
  if (rows.length === 0 || columns.length === 0) {
    return "";
  }

  // ヘッダー行
  const header = `| ${columns.join(" | ")} |`;
  // 区切り行
  const separator = `| ${columns.map(() => "---").join(" | ")} |`;
  // データ行
  const dataRows = rows.map((row) => {
    const cells = columns.map((col) => String(row[col] ?? ""));
    return `| ${cells.join(" | ")} |`;
  });

  return [header, separator, ...dataRows].join("\n");
}

/**
 * HTMLテーブルを生成
 */
function generateHtmlTable(rows: Record<string, any>[], columns: string[]): string {
  if (rows.length === 0 || columns.length === 0) {
    return "<table></table>";
  }

  const theadRows = columns.map((col) => `<th>${escapeHtml(col)}</th>`).join("");
  const thead = `<thead><tr>${theadRows}</tr></thead>`;

  const tbodyRows = rows
    .map((row) => {
      const cells = columns
        .map((col) => `<td>${escapeHtml(String(row[col] ?? ""))}</td>`)
        .join("");
      return `<tr>${cells}</tr>`;
    })
    .join("");
  const tbody = `<tbody>${tbodyRows}</tbody>`;

  return `<table>\n${thead}\n${tbody}\n</table>`;
}

/**
 * CSVテーブルを生成
 */
function generateCsvTable(rows: Record<string, any>[], columns: string[]): string {
  if (rows.length === 0 || columns.length === 0) {
    return "";
  }

  // CSVエスケープ関数
  const escapeCsv = (value: string): string => {
    if (value.includes(",") || value.includes('"') || value.includes("\n")) {
      return `"${value.replace(/"/g, '""')}"`;
    }
    return value;
  };

  // ヘッダー行
  const header = columns.map(escapeCsv).join(",");
  // データ行
  const dataRows = rows.map((row) => {
    const cells = columns.map((col) => escapeCsv(String(row[col] ?? "")));
    return cells.join(",");
  });

  return [header, ...dataRows].join("\n");
}

/**
 * テーブルを生成する
 */
export async function generateTable({
  rows,
  columns,
  format = "markdown",
}: GenerateTableParams): Promise<string> {
  // rowsが空の場合
  if (!rows || rows.length === 0) {
    return "";
  }

  // columnsが未指定の場合、最初の行のキーを使用
  const finalColumns = columns ?? Object.keys(rows[0]);

  // フォーマットに応じて生成
  switch (format) {
    case "markdown":
      return generateMarkdownTable(rows, finalColumns);
    case "html":
      return generateHtmlTable(rows, finalColumns);
    case "csv":
      return generateCsvTable(rows, finalColumns);
    default:
      throw new Error(`Unsupported format: ${format}`);
  }
}
