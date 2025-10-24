# 🧭 Claude Code 実装指示書：Document Composer MCP（Node版）

## 🎯 目的

Claudeに、以下の仕様に基づいて **Document Composer MCP** を新規実装させる。
このMCPは、構造化データ（JSONやObject）から、Markdown・HTML・CSV・コードスニペットなどのドキュメントを自動生成する汎用MCPである。

---

## 🏗️ プロジェクト要件

| 項目         | 内容                                                                                                           |
| ---------- | ------------------------------------------------------------------------------------------------------------ |
| プロジェクト名    | document-composer-mcp                                                                                        |
| 開発言語       | TypeScript                                                                                                   |
| ランタイム      | Node.js 18+                                                                                                  |
| フレームワーク    | `@claude-ai/mcp`（MCP SDK）                                                                                    |
| テンプレートエンジン | [eta](https://eta.js.org/)                                                                                   |
| ビルド        | `tsc`                                                                                                        |
| 公開         | npm（MITライセンス）                                                                                                |
| 導入方法       | `npx @document-composer/mcp@latest` または `claude mcp add document-composer npx @document-composer/mcp@latest` |

---

## 📦 ディレクトリ構成

Claudeにこの構成を作成させる：

```
document-composer-mcp/
├── package.json
├── tsconfig.json
├── README.md
├── src/
│   ├── server.ts
│   ├── tools/
│   │   ├── composeDocument.ts
│   │   ├── generateTable.ts
│   │   └── composeCodeSnippet.ts
│   └── templates/
│       ├── base.md
│       ├── test_spec.md
│       └── api_doc.html
└── test/
    ├── composeDocument.test.ts
    ├── generateTable.test.ts
    └── composeCodeSnippet.test.ts
```

---

## ⚙️ 実装対象ツール

### 1️⃣ `compose_document`

```ts
interface ComposeDocumentParams {
  data: Record<string, any>;
  templatePath?: string;
  format?: "markdown" | "html" | "csv";
  metadata?: Record<string, any>;
}

export async function composeDocument({
  data,
  templatePath,
  format = "markdown",
  metadata = {},
}: ComposeDocumentParams): Promise<string> {
  // 1. テンプレートを読み込み（etaを使用）
  // 2. metadataをitオブジェクトにマージ
  // 3. eta.render()で整形
  // 4. formatに応じて出力（markdown/html/csv）
  // 5. 結果文字列をreturn
}
```

✅ **機能要件**

* `eta`を用いてテンプレートを描画
* `metadata`は`it.metadata`として参照可能
* 出力はフォーマットごとに切り替え
* 存在しないテンプレート指定時はデフォルト `base.md` を使用

---

### 2️⃣ `generate_table`

```ts
interface GenerateTableParams {
  rows: Record<string, any>[];
  columns?: string[];
  format?: "markdown" | "html" | "csv";
}

export async function generateTable({
  rows,
  columns,
  format = "markdown",
}: GenerateTableParams): Promise<string> {
  // 1. columnsが未指定の場合、rows[0]のキーを使用
  // 2. formatごとに出力を分岐
  // 3. Markdown: パイプ区切り表
  // 4. HTML: <table><tr><td>構文
  // 5. CSV: カンマ区切り文字列
}
```

✅ **機能要件**

* Markdown表生成はパイプ区切り
* HTML生成ではthead+tbody構成
* CSVはUTF-8 BOM無し
* ヘッダー列は自動抽出可能

---

### 3️⃣ `compose_code_snippet`

```ts
interface ComposeCodeSnippetParams {
  data: Record<string, any>;
  language?: "yaml" | "json" | "typescript" | "python";
}

export async function composeCodeSnippet({
  data,
  language = "yaml",
}: ComposeCodeSnippetParams): Promise<string> {
  // 1. language別に整形
  // 2. yaml: js-yaml.dump()
  // 3. json: JSON.stringify(data, null, 2)
  // 4. typescript/python: コメント付き出力
  // 5. コードブロック形式で返す
}
```

✅ **機能要件**

* 出力をMarkdownコードブロックとして返す（例：`yaml ... `）
* `js-yaml`を利用してYAML化
* JSONは整形出力（2spaceインデント）

---

## 🧩 MCPエントリーポイント実装

`src/server.ts`

```ts
import { createServer } from "@claude-ai/mcp";
import { composeDocument } from "./tools/composeDocument";
import { generateTable } from "./tools/generateTable";
import { composeCodeSnippet } from "./tools/composeCodeSnippet";

const server = createServer({
  name: "document-composer",
  description: "構造化データからMarkdownやHTMLを生成するMCPサーバー",
  version: "1.0.0",
});

server.tool("compose_document", composeDocument);
server.tool("generate_table", generateTable);
server.tool("compose_code_snippet", composeCodeSnippet);

server.listen();
```

---

## 🧠 テンプレート仕様（eta構文）

例：`src/templates/base.md`

```eta
# {{= it.metadata.title }}

**作成日:** {{= it.metadata.date }}

## 概要
{{= it.data.summary }}

## テーブル
{{= it.table_section }}

## 詳細
{{~it.data.details :item}}
### {{= item.title }}
- 内容: {{= item.description }}
{{~}}
```

---

## 📦 package.json（Claudeに生成させる）

```json
{
  "name": "@document-composer/mcp",
  "version": "1.0.0",
  "type": "module",
  "description": "Structured data → formatted document generator MCP",
  "bin": {
    "document-composer-mcp": "dist/server.js"
  },
  "scripts": {
    "build": "tsc",
    "start": "node dist/server.js",
    "test": "vitest"
  },
  "dependencies": {
    "@claude-ai/mcp": "^1.0.0",
    "eta": "^3.1.0",
    "js-yaml": "^4.1.0"
  },
  "devDependencies": {
    "typescript": "^5.5.0",
    "vitest": "^2.0.0"
  },
  "license": "MIT"
}
```

---

## 🧪 テスト仕様

Claudeに次のような基本テストを作らせる：

```ts
import { describe, it, expect } from "vitest";
import { generateTable } from "../src/tools/generateTable";

describe("generateTable", () => {
  it("should generate markdown table", async () => {
    const rows = [{ step: 1, action: "click", target: "button" }];
    const result = await generateTable({ rows });
    expect(result).toContain("| step | action | target |");
  });
});
```

---

## 🔧 ビルド＆実行確認

Claudeに以下を自動実行させる：

```bash
npm install
npm run build
npx document-composer-mcp
```

確認後、ClaudeにローカルMCPとして追加：

```bash
claude mcp add document-composer ./dist/server.js
```

---

## 🌐 公開設定（npm公開）

Claudeに以下を実行させる：

```bash
npm login
npm publish --access public
```

その後、以下コマンドで導入確認：

```bash
npx @document-composer/mcp@latest
claude mcp add document-composer npx @document-composer/mcp@latest
```

---

## 🚨 セキュリティ・安全性要件

* テンプレート読込は `src/templates/` 配下限定
* 外部スクリプト実行を禁止
* HTML出力時は自動エスケープ
* ファイル出力機能を持たせない（標準出力のみ）

---

## 📄 Claudeへの明示指示（冒頭文テンプレート）

Claudeに貼り付ける冒頭文として：

---

**指示書タイトル**: Document Composer MCP（Node.js実装）

以下の仕様に従って、新規にMCPサーバーを実装してください。

* Node.js + TypeScriptで開発
* MCP SDKは `@claude-ai/mcp`
* テンプレートエンジンに `eta` を使用
* 上記のディレクトリ構成・関数仕様・package.json・テンプレートをすべて実装
* テストコード（vitest）も作成
* ビルド・npm公開が可能な状態まで構築
* 出力はすべてコピー可能なファイル構成で提示する
* 最後に「npx @document-composer/mcp@latest」で実行できる構成にする

---

## ✅ まとめ

この指示書をClaude Codeにそのまま与えることで：

* Claudeが **全ファイル構成・テンプレート・コード** を生成し
* `npm run build` → `npx @document-composer/mcp@latest` の流れまで自動構築
* さらに、Claude SkillsやPlaywright MCPと連携可能な汎用MCPとして動作可能
