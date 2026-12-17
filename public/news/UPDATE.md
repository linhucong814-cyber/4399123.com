# 每日资讯更新方式

线上地址: https://4399123.com/news/

## 每天要改的文件
- 主数据文件: `/root/4399123/ai/news/data.js`
- 格式: `window.DAILY_NEWS_DAYS = [ ... ];`
- 数组按日期倒序（新的在前）。每天在数组最前面追加一个对象:

```js
{
  "date": "YYYY-MM-DD",
  "label": "M 月 D 日",
  "items": [
    { "title": "...", "detail": "...", "source": "https://..." }
  ],
  "trends": ["...", "..."]
}
```

## 更新步骤
1. 写好新的 `data.js`（或先改 JSON 再生成 JS）
2. 覆盖上传到服务器 `/root/4399123/ai/news/data.js`
3. **不需要** rebuild frontend，也**不需要**重启容器（Caddy 只读 bind mount `./news:/srv/news:ro`）
4. 浏览器强刷 https://4399123.com/news/ 即可看到新内容

## 一般不用动
- `/root/4399123/ai/news/index.html`（页面壳：筛选、搜索、导航）
- Vue 导航 `frontend/src/data/site.js`（已含「每日资讯」→ `/news/`）
- Caddyfile / docker-compose（已配置 `/news/` 静态服务）
