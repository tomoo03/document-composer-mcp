# 📘 Document Composer MCP

> Structured data → formatted document generator for Claude MCP
> JSONやオブジェクトデータから、Markdown・HTML・CSV・コードスニペットを自動生成するMCPサーバー。

---

## 🚀 概要

**Document Composer MCP** は、Claude Desktop / Claude Code で利用できる **汎用ドキュメント生成サーバー** です。

Claudeが出力する構造化データ（例：テストケース、API定義、分析結果など）をもとに、テンプレートに従ってMarkdown・HTML・CSV形式のドキュメントを生成します。

これにより、LLMが「内容の設計」に集中し、「整形・表生成・テンプレート統一」といった繰り返し作業をMCP側で肩代わりします。

---

## ✨ 主な特徴

| 機能                | 説明                                     |
| ----------------- | -------------------------------------- |
| 🧾 **Markdown生成** | JSONデータから表や仕様書を自動生成                    |
| 🌐 **HTML出力**     | ドキュメントをWebプレビュー可能に整形                   |
| 📊 **CSV出力**      | テーブルデータをスプレッドシートにエクスポート                |
| 💻 **コードスニペット生成** | JSON → YAML / TypeScript / Pythonなどに変換 |
| ⚙️ **テンプレート対応**   | `eta` テンプレートエンジンによる柔軟な整形               |
| 🔒 **安全実行**       | サンドボックス内でテンプレートをレンダリング                 |

---

## 📦 インストール

### 方法1: npm経由での実行（推奨）

```bash
npx @document-composer/mcp@latest
```

### 方法2: Claude Desktop から追加

Claude Desktop の設定ファイル（`claude_desktop_config.json`）に以下を追加：

```json
{
  "mcpServers": {
    "document-composer": {
      "command": "npx",
      "args": ["-y", "@document-composer/mcp@latest"]
    }
  }
}
```

### 方法3: ローカル開発

```bash
git clone https://github.com/yourname/document-composer-mcp.git
cd document-composer-mcp
npm install
npm run build
node dist/server.js
```

---

## 🧩 提供ツール

### 1️⃣ `compose_document` - ドキュメント生成

構造化データとテンプレートからドキュメントを生成します。

**パラメータ:**
- `data` (必須): ドキュメントに埋め込むデータ
- `templatePath` (オプション): テンプレートファイルパス（src/templates/配下）
- `format` (オプション): 出力フォーマット（`markdown`, `html`, `csv`）
- `metadata` (オプション): メタデータ（title, dateなど）

**使用例:**
```typescript
// Claude内でMCPツールとして使用
{
  "data": {
    "summary": "プロジェクト概要",
    "details": [
      {"title": "機能1", "description": "機能1の説明"}
    ]
  },
  "metadata": {
    "title": "プロジェクト仕様書",
    "date": "2025-01-01"
  },
  "format": "markdown"
}
```

---

### 2️⃣ `generate_table` - テーブル生成

配列データからテーブルを生成します。

**パラメータ:**
- `rows` (必須): テーブルの行データ（オブジェクトの配列）
- `columns` (オプション): 列名の配列（未指定時は最初の行から自動抽出）
- `format` (オプション): 出力フォーマット（`markdown`, `html`, `csv`）

**使用例:**
```typescript
{
  "rows": [
    {"step": 1, "action": "click", "target": "button"},
    {"step": 2, "action": "input", "target": "textfield"}
  ],
  "format": "markdown"
}
```

**出力:**
```markdown
| step | action | target |
| --- | --- | --- |
| 1 | click | button |
| 2 | input | textfield |
```

---

### 3️⃣ `compose_code_snippet` - コードスニペット生成

データをYAML/JSON/TypeScript/Pythonコードとして出力します。

**パラメータ:**
- `data` (必須): 変換するデータ
- `language` (オプション): 出力言語（`yaml`, `json`, `typescript`, `python`）

**使用例:**
```typescript
{
  "data": {
    "name": "my-project",
    "version": "1.0.0",
    "dependencies": ["vitest", "typescript"]
  },
  "language": "yaml"
}
```

**出力:**
````markdown
```yaml
name: my-project
version: 1.0.0
dependencies:
  - vitest
  - typescript
```
````

---

## 💡 実際のユースケース

### テスト仕様書の作成

Playwright MCPで画面を解析したデータから、テスト仕様書を生成：

```typescript
// 1. テストケースデータを準備
{
  "data": {
    "testCases": [
      {
        "name": "ヘルプページの表示確認",
        "purpose": "ヘルプページが正しく表示されることを確認",
        "preconditions": ["ログイン済み", "ブラウザ起動済み"],
        "steps": [
          { "action": "ページを開く", "expected": "ヘルプページが表示される" },
          { "action": "タイトルを検証", "expected": "「ヘルプ」と表示される" }
        ]
      }
    ],
    "summary": "ヘルプページの単体テスト"
  },
  "metadata": {
    "title": "ヘルプページ テスト仕様書",
    "version": "1.0",
    "date": "2025-01-25"
  },
  "templatePath": "test_spec.md"
}
```

### 任意のデータ構造の文書化

`generic.md`テンプレートを使用すれば、どんなデータ構造でも自動的にMarkdown化：

```typescript
{
  "data": {
    "title": "プロジェクト情報",
    "settings": {
      "timeout": 5000,
      "retries": 3
    },
    "features": ["認証", "データ同期", "通知"]
  },
  "metadata": {
    "title": "設定ドキュメント"
  },
  "templatePath": "generic.md"
}
```

自動的に適切な形式（テーブル、リスト、JSON）で整形されます。

### テーブルデータの効率的な生成

大量のテストステップを一度にテーブル化：

```typescript
{
  "rows": [
    { "ステップ": "1", "操作": "ページを開く", "対象": "/help", "期待結果": "正常表示" },
    { "ステップ": "2", "操作": "検証", "対象": "タイトル", "期待結果": "「ヘルプ」表示" },
    // ... 12件のテストステップ
  ],
  "format": "markdown"
}
```

**評価:** ⭐⭐⭐⭐⭐ 5/5 - 完璧に動作、非常に便利

---

## 🧠 仕組み

```
Claude Desktop/Code → 構造化データ(JSON)
        ↓
Document Composer MCP
        ↓
Markdown / HTML / CSV / Code Snippet
```

* テンプレートエンジン: [eta](https://eta.js.org/)
* MCP SDK: [`@modelcontextprotocol/sdk`](https://www.npmjs.com/package/@modelcontextprotocol/sdk)
* ビルド: TypeScript → Node.js
* 依存パッケージ: `eta`, `js-yaml`, `typescript`

---

## 📐 テンプレートとデータ柔軟性

### 利用可能なテンプレート

| テンプレート | 用途 | 必須フィールド |
|------------|------|----------------|
| `base.md` | 汎用ドキュメント | なし（柔軟に対応） |
| `generic.md` | 任意のデータ構造 | なし |
| `test_spec.md` | テスト仕様書 | `testCases`配列（オプション） |
| `api_doc.html` | API ドキュメント | `endpoints`配列（オプション） |

### 防御的プログラミング

すべてのテンプレートは**防御的プログラミング**で実装されており、以下の特徴があります：

✅ **必須フィールドなし** - どのフィールドが欠けていてもエラーになりません
✅ **柔軟なデータ構造** - 任意のJSONオブジェクトを受け入れます
✅ **自動フォールバック** - 未定義の値には適切なデフォルト値を使用
✅ **詳細なエラーメッセージ** - 問題発生時は具体的なヒントを提供

**修正前の問題:**
```javascript
// これはエラーになっていました
it.data.details.forEach(...)  // detailsがないとクラッシュ
```

**修正後:**
```javascript
// 現在は安全に動作
<% if (it.data?.details && Array.isArray(it.data.details)) { %>
  <% it.data.details.forEach(...) %>
<% } %>
```

---

## ⚙️ 開発環境

```bash
# 開発セットアップ
git clone https://github.com/yourname/document-composer-mcp.git
cd document-composer-mcp
npm install

# 開発ビルド
npm run build

# ローカル実行
npm start
```

---

## 🧪 テスト

本MCPは [Vitest](https://vitest.dev/) に対応しています。

```bash
npm run test
```

サンプルテスト（抜粋）:

```ts
import { generateTable } from "../src/tools/generateTable";
import { describe, it, expect } from "vitest";

describe("generateTable", () => {
  it("should generate markdown table", async () => {
    const rows = [{ step: 1, action: "click", target: "button" }];
    const result = await generateTable({ rows });
    expect(result).toContain("| step | action | target |");
  });
});
```

---

## 🔒 セキュリティ

* テンプレート読込は `src/templates/` 以下に限定
* 外部スクリプト・eval禁止
* HTML出力はエスケープ済みレンダリング
* ファイル出力機能を持たせない（標準出力のみ）

---

## 📄 ライセンス

MIT License

---

## 🤝 コントリビューション

Issue・PRを歓迎します！

```bash
# テストを実行してから送信
npm run test
npm run build
```

---

## 📚 関連リンク

- [MCP Documentation](https://modelcontextprotocol.io/)
- [Eta Template Engine](https://eta.js.org/)
- [Claude Desktop](https://claude.ai/download)
