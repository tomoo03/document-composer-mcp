#!/usr/bin/env node

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { composeDocument } from "./tools/composeDocument.js";
import { generateTable } from "./tools/generateTable.js";
import { composeCodeSnippet } from "./tools/composeCodeSnippet.js";

/**
 * Document Composer MCPサーバー
 */
const server = new Server(
  {
    name: "document-composer",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

/**
 * ツール一覧の定義
 */
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "compose_document",
        description:
          "構造化データ(JSON/Object)とテンプレートからMarkdown/HTML/CSVドキュメントを生成します",
        inputSchema: {
          type: "object",
          properties: {
            data: {
              type: "object",
              description: "ドキュメントに埋め込むデータ",
            },
            templatePath: {
              type: "string",
              description:
                "テンプレートファイルのパス(src/templates/配下のみ)。未指定の場合はbase.mdを使用",
            },
            format: {
              type: "string",
              enum: ["markdown", "html", "csv"],
              description: "出力フォーマット(デフォルト: markdown)",
            },
            metadata: {
              type: "object",
              description: "ドキュメントメタデータ(title, dateなど)",
            },
          },
          required: ["data"],
        },
      },
      {
        name: "generate_table",
        description:
          "構造化データ(配列)からMarkdown/HTML/CSV形式のテーブルを生成します",
        inputSchema: {
          type: "object",
          properties: {
            rows: {
              type: "array",
              items: {
                type: "object",
              },
              description: "テーブルの行データ(オブジェクトの配列)",
            },
            columns: {
              type: "array",
              items: {
                type: "string",
              },
              description:
                "テーブルの列名。未指定の場合は最初の行のキーを使用",
            },
            format: {
              type: "string",
              enum: ["markdown", "html", "csv"],
              description: "出力フォーマット(デフォルト: markdown)",
            },
          },
          required: ["rows"],
        },
      },
      {
        name: "compose_code_snippet",
        description:
          "構造化データをYAML/JSON/TypeScript/Pythonのコードスニペットとして生成します",
        inputSchema: {
          type: "object",
          properties: {
            data: {
              type: "object",
              description: "コードスニペットに変換するデータ",
            },
            language: {
              type: "string",
              enum: ["yaml", "json", "typescript", "python"],
              description: "出力言語(デフォルト: yaml)",
            },
          },
          required: ["data"],
        },
      },
    ],
  };
});

/**
 * ツール実行ハンドラー
 */
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  try {
    const { name, arguments: args } = request.params;

    switch (name) {
      case "compose_document": {
        const result = await composeDocument(args as any);
        return {
          content: [
            {
              type: "text",
              text: result,
            },
          ],
        };
      }

      case "generate_table": {
        const result = await generateTable(args as any);
        return {
          content: [
            {
              type: "text",
              text: result,
            },
          ],
        };
      }

      case "compose_code_snippet": {
        const result = await composeCodeSnippet(args as any);
        return {
          content: [
            {
              type: "text",
              text: result,
            },
          ],
        };
      }

      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : String(error);
    return {
      content: [
        {
          type: "text",
          text: `Error: ${errorMessage}`,
        },
      ],
      isError: true,
    };
  }
});

/**
 * サーバー起動
 */
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Document Composer MCP server running on stdio");
}

main().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});
