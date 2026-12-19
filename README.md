# 英语三年规划 · 执行追踪网页

个人英语学习计划（3 年路线 + 第一年 52 周执行）的追踪工具。
源文档：飞书 wiki《英语沟通能力3年提升规划》
https://my.feishu.cn/wiki/FqtDwhLywi4HtWkdDwTcEccMnHb （docx obj_token: UNkwd0dU0opM8Exfn1ncantSn8f）

## 线上地址

https://chenyaliangbobdog.github.io/career-plan-web/
GitHub Pages 从 main 分支根目录自动发布，push 后约 1～2 分钟生效。

## 技术结构

- 纯静态：React 19 + esbuild 打包，无后端。`index.html` 加载 `app.js`
- `src/data.ts`：**全部计划内容**。`weeks`（52 周，索引 0～51）、`prepWeek`（准备阶段，独立用 idx=-1 表示，不打乱周索引）、`phrases`（会议救场句）
- `src/App.tsx`：页面与交互。周勾选/笔记通过 `useCanvasState` 存 localStorage（key 前缀 `career-plan:`）
- `src/sync.ts` + `src/config.ts`：Supabase 云端同步。表 `plan_states(sync_code PK, state jsonb, updated_at)`，整份状态 last-write-wins，改动后 800ms 防抖上传；开启同步时云端为空会立即上传本机记录
- `src/advice.ts`：根据勾选完成率/复盘记录自动生成调整建议（📌 卡片）

## 重新打包与部署

```bash
npx esbuild src/main.tsx --bundle --jsx=automatic --charset=utf8 --outfile=app.js
git add -A && git commit -m "..." && git push origin main
```

注意：esbuild 默认把中文转义成 \uXXXX，验证内容时用 `--charset=utf8` 或检查功能标记而非中文。

## 读取用户执行记录（用于调整计划）

用户告知同步码后（sync_code，形如 XXXXX-XXXXX），用 REST 查询：

```bash
curl "https://qmjolontpalnvfyddrse.supabase.co/rest/v1/plan_states?sync_code=eq.<同步码>&select=state,updated_at" \
  -H "apikey: <config.ts 中的 anon key>" -H "Authorization: Bearer <同 anon key>"
```

返回 `state.done`（`"周索引-任务索引": true`，准备阶段周索引为 -1）、`state.notes`（周复盘笔记）、`state.week`。
分析完成率后如需调整计划：改 `src/data.ts` → 打包部署 → 必要时用飞书 MCP 同步更新源文档。

## 约定

- 调整原则遵循源文档：先调方法（材料/时段/频次），不轻易改三年目标；每季度复盘看数字再调
- 同步码是用户的个人凭证，不要写入本仓库或公开位置
