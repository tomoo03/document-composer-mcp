# <%= it.metadata?.title || 'Document' %>

<% if (it.metadata?.date) { %>
**作成日:** <%= it.metadata.date %>
<% } %>

<% if (it.data?.summary) { %>
## 概要
<%= it.data.summary %>
<% } %>

<% if (it.table_section) { %>
## テーブル
<%= it.table_section %>
<% } %>

<% if (it.data?.details && Array.isArray(it.data.details) && it.data.details.length > 0) { %>
## 詳細
<% it.data.details.forEach(function(item) { %>
### <%= item.title || 'タイトルなし' %>
<% if (item.description) { %>
- 内容: <%= item.description %>
<% } %>
<% }) %>
<% } %>

<% if (it.data && Object.keys(it.data).length > 0) { %>
<% const knownKeys = ['summary', 'details']; %>
<% const otherKeys = Object.keys(it.data).filter(k => !knownKeys.includes(k)); %>
<% if (otherKeys.length > 0) { %>
## その他の情報
<% otherKeys.forEach(function(key) { %>
### <%= key %>
<% if (typeof it.data[key] === 'object') { %>
```json
<%= JSON.stringify(it.data[key], null, 2) %>
```
<% } else { %>
<%= it.data[key] %>
<% } %>
<% }) %>
<% } %>
<% } %>
