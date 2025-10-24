# テスト仕様書: <%= it.metadata?.title || 'タイトル未設定' %>

<% if (it.metadata?.version) { %>
**バージョン:** <%= it.metadata.version %>
<% } %>
<% if (it.metadata?.date) { %>
**最終更新:** <%= it.metadata.date %>
<% } %>

<% if (it.data?.summary) { %>
## 概要
<%= it.data.summary %>
<% } %>

<% if (it.data?.testCases && Array.isArray(it.data.testCases) && it.data.testCases.length > 0) { %>
## テストケース

<% it.data.testCases.forEach(function(testCase, index) { %>
### <%= index + 1 %>. <%= testCase.name || 'テストケース名未設定' %>

<% if (testCase.purpose) { %>
**目的:** <%= testCase.purpose %>
<% } %>

<% if (testCase.preconditions && Array.isArray(testCase.preconditions) && testCase.preconditions.length > 0) { %>
**前提条件:**
<% testCase.preconditions.forEach(function(precondition) { %>
- <%= precondition %>
<% }) %>
<% } %>

<% if (testCase.steps && Array.isArray(testCase.steps) && testCase.steps.length > 0) { %>
**手順:**
<% testCase.steps.forEach(function(step, stepIndex) { %>
<%= stepIndex + 1 %>. <%= step.action || 'アクション未定義' %>
<% if (step.expected) { %>
   - 期待結果: <%= step.expected %>
<% } %>
<% }) %>
<% } %>

<% if (testCase.result) { %>
**結果:** <%= testCase.result %>
<% } %>

---
<% }) %>
<% } else { %>
## テストケース

テストケースが定義されていません。
<% } %>

<% if (it.data?.notes) { %>
## 備考
<%= it.data.notes %>
<% } %>
