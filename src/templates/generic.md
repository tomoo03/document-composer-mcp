# <%= it.metadata?.title || 'Document' %>

<% if (it.metadata?.date) { %>
**作成日:** <%= it.metadata.date %>
<% } %>

<% if (it.metadata?.version) { %>
**バージョン:** <%= it.metadata.version %>
<% } %>

<% if (it.metadata?.author) { %>
**作成者:** <%= it.metadata.author %>
<% } %>

---

<% if (it.data && typeof it.data === 'object') { %>
<% Object.keys(it.data).forEach(function(key) { %>
## <%= key %>

<% const value = it.data[key]; %>
<% if (Array.isArray(value)) { %>
<% if (value.length > 0 && typeof value[0] === 'object' && !Array.isArray(value[0])) { %>
<% // オブジェクトの配列の場合はテーブル化を試みる %>
<% const cols = Object.keys(value[0]); %>
| <%= cols.join(' | ') %> |
| <%= cols.map(() => '---').join(' | ') %> |
<% value.forEach(function(row) { %>
| <%= cols.map(c => row[c] || '').join(' | ') %> |
<% }) %>
<% } else { %>
<% // シンプルな配列の場合はリスト化 %>
<% value.forEach(function(item) { %>
- <%= typeof item === 'object' ? JSON.stringify(item) : item %>
<% }) %>
<% } %>
<% } else if (typeof value === 'object' && value !== null) { %>
```json
<%= JSON.stringify(value, null, 2) %>
```
<% } else { %>
<%= value %>
<% } %>

<% }) %>
<% } else { %>
データがありません。
<% } %>
