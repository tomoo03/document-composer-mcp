import { composeDocument } from "./dist/tools/composeDocument.js";

const testData = {
  sections: [
    {
      heading: "テストケース1: ログイン機能",
      content: "正常なログイン処理が実行できることを確認する。",
    },
    {
      heading: "テストケース2: データ保存機能",
      content: "入力されたデータが正しく保存されることを確認する。",
    },
    {
      heading: "テストケース3: エラーハンドリング",
      content: "不正な入力に対して適切なエラーメッセージが表示されることを確認する。",
    },
  ],
  version: "1.0.0",
  author: "テスト担当者",
};

console.log("=== Markdown形式でのsections出力 ===");
const markdown = await composeDocument({
  data: testData,
  format: "markdown",
  metadata: {
    title: "テスト仕様書",
    date: "2025-10-25",
    version: "1.0",
  },
});
console.log(markdown);

console.log("\n\n=== HTML形式でのsections出力 ===");
const html = await composeDocument({
  data: testData,
  format: "html",
  metadata: {
    title: "テスト仕様書",
    date: "2025-10-25",
  },
});
console.log(html);
