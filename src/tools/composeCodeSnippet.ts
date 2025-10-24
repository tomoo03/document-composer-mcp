import * as yaml from "js-yaml";

interface ComposeCodeSnippetParams {
  data: Record<string, any>;
  language?: "yaml" | "json" | "typescript" | "python";
}

/**
 * TypeScriptコードスニペットを生成
 */
function generateTypeScriptSnippet(data: Record<string, any>): string {
  const lines: string[] = [];
  lines.push("// TypeScript Object");
  lines.push("const data = {");

  for (const [key, value] of Object.entries(data)) {
    const valueStr = JSON.stringify(value, null, 2)
      .split("\n")
      .map((line, idx) => (idx === 0 ? line : `  ${line}`))
      .join("\n");
    lines.push(`  ${key}: ${valueStr},`);
  }

  lines.push("};");
  return lines.join("\n");
}

/**
 * Pythonコードスニペットを生成
 */
function generatePythonSnippet(data: Record<string, any>): string {
  const lines: string[] = [];
  lines.push("# Python Dictionary");
  lines.push("data = {");

  for (const [key, value] of Object.entries(data)) {
    const valueStr = JSON.stringify(value, null, 2)
      .split("\n")
      .map((line, idx) => (idx === 0 ? line : `    ${line}`))
      .join("\n");
    lines.push(`    "${key}": ${valueStr},`);
  }

  lines.push("}");
  return lines.join("\n");
}

/**
 * コードスニペットを生成する
 */
export async function composeCodeSnippet({
  data,
  language = "yaml",
}: ComposeCodeSnippetParams): Promise<string> {
  let code: string;

  switch (language) {
    case "yaml":
      code = yaml.dump(data, {
        indent: 2,
        lineWidth: 120,
        noRefs: true,
      });
      break;

    case "json":
      code = JSON.stringify(data, null, 2);
      break;

    case "typescript":
      code = generateTypeScriptSnippet(data);
      break;

    case "python":
      code = generatePythonSnippet(data);
      break;

    default:
      throw new Error(`Unsupported language: ${language}`);
  }

  // Markdownコードブロック形式で返す
  return `\`\`\`${language}\n${code}\n\`\`\``;
}
