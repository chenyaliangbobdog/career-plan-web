# 英语三年规划 · 执行追踪网页

个人英语学习计划（3 年路线 + 当前季度每周执行）的追踪工具。当前只展开第一季度 12 周任务和第 13 周复盘，后续季度在复盘后再生成。
源文档：飞书 wiki《英语沟通能力3年提升规划》
https://my.feishu.cn/wiki/FqtDwhLywi4HtWkdDwTcEccMnHb （docx obj_token: UNkwd0dU0opM8Exfn1ncantSn8f）

## 线上地址

- 英语规划：https://chenyaliangbobdog.github.io/career-plan-web/
- My Plan 待办清单：https://chenyaliangbobdog.github.io/career-plan-web/my-plan/

GitHub Pages 从 main 分支根目录自动发布，push 后约 1～2 分钟生效。

### My Plan 待办清单

`my-plan/index.html` 是独立单文件应用，支持分类、今日/必须事项、日期时间、原地编辑、排序和删除撤销。数据保存在 localStorage，并使用固定个人标识自动备份到同一个 Supabase `plan_states` 表；云端 `state.app` 固定为 `my-plan`，与英语规划数据隔离。首次打开会迁移旧同步码数据，用户无需输入同步码。

## 技术结构

- 纯静态：React 19 + esbuild 打包，无后端。`index.html` 加载 `app.js`
- `src/data.ts`：**全部计划内容**。`weeks`（当前 13 周，索引 0～12）、`prepWeek`（准备阶段，独立用 idx=-1 表示，不打乱周索引）、`phrases`（会议救场句）
- `src/App.tsx`：页面与交互。周勾选/笔记通过 `useCanvasState` 存 localStorage（key 前缀 `career-plan:`）；学习通道包含精听六步法、笔记模板及示例图片
- `assets/listening-note-example.png`：精听笔记示例图，源文件在工作区的 `assets/listening-note-example.html`
- 打卡记录仍以 `周索引-任务索引` 为 key。周二、周四任务分别固定在索引 10、11，按星期排序展示，不要插入到原 0～9 中间，以免旧记录错位
- `src/sync.ts` + `src/config.ts`：Supabase 固定个人模式云端同步，标识为 `PERSONAL_SYNC_CODE`。表 `plan_states(sync_code PK, state jsonb, updated_at)`，整份状态 last-write-wins，改动后 800ms 防抖上传；首次打开会迁移旧同步码数据
- `src/advice.ts`：根据勾选完成率/复盘记录自动生成调整建议（📌 卡片）

## 重新打包与部署

```bash
npx esbuild src/main.tsx --bundle --jsx=automatic --charset=utf8 --outfile=app.js
git add -A && git commit -m "..." && git push origin main
```

注意：esbuild 默认把中文转义成 \uXXXX，验证内容时用 `--charset=utf8` 或检查功能标记而非中文。

## 读取用户执行记录（用于调整计划）

用 `src/config.ts` 中的 `PERSONAL_SYNC_CODE` 查询：

```bash
curl "https://qmjolontpalnvfyddrse.supabase.co/rest/v1/plan_states?sync_code=eq.<PERSONAL_SYNC_CODE>&select=state,updated_at" \
  -H "apikey: <config.ts 中的 anon key>" -H "Authorization: Bearer <同 anon key>"
```

返回 `state.done`（`"周索引-任务索引": true`，准备阶段周索引为 -1）、`state.notes`（周复盘笔记）、`state.week`。
分析完成率后如需调整计划：改 `src/data.ts` → 打包部署 → 必要时用飞书 MCP 同步更新源文档。

## 约定

- 调整原则遵循源文档：先调方法（材料/时段/频次），不轻易改三年目标；每季度复盘看数字再调
- 两个应用使用不同的固定个人标识；这是用户明确选择的免登录模式，不要混用或覆盖旧同步码数据
