import { Button, Card, CardBody, CardHeader, Checkbox, Divider, Grid, H1, H2, H3, Pill, Row, Select, Stack, Text, TextArea, useCanvasState, useHostTheme, useState } from "./shim";
import { useEffect, useRef } from "react";
import { weeks, phrases, prepWeek } from "./data";
import { syncReady, newSyncCode, pullState, pushState } from "./sync";
import { getAdvice } from "./advice";

const labels = ["本周执行", "52 周计划", "三年路线", "学习通道", "会议救场句"];

const roadmap: [string, string, string][] = [
  ["第 1 年", "打基础、敢开口", "词汇量约 3700 → 5000+（听力词汇 3200 → 4500+，缩小与阅读的差距）；听懂常速材料主旨；第 6 个月末通过外教试听检验，外教课 20 节以上（第 7 个月起）；能进行 10 分钟简单对话；2027 年下半年起安排 TOEIC 考试，目标听读 600+。"],
  ["第 2 年", "会议实战", "词汇量 7000；能主持 30 分钟英文会议；真实会议不再依赖翻译软件；独立对接海外客户日常沟通；TOEIC 730+。"],
  ["第 3 年", "变成职场筹码", "独立负责海外项目全流程沟通，成为公司海外项目的首选项目经理。带着可量化的成绩（考试分数 + 海外项目案例）谈薪资调整，或作为转换赛道的核心资本。"],
];

const channels: [string, string[]][] = [
  ["单词（每天 15 分钟）", [
    "四级核心共 1878 词，已学 75、剩 1803；每天新词 10 个加复习，约 181 天完成，再换商务/IT 词库。每季度用扇贝测词汇量，年底用 test-your-vocab 交叉验证。",
    "基线（2026/12/18）：扇贝阅读词汇量 3710，听力词汇量 3203；test-your-vocab 3598。",
  ]],
  ["听力（主任务日 15 分钟）", [
    "「每日英语听力」App 精听。栏目路线：BBC 6 Minute English → ESL Pod → Business English Pod → 真实会议录像。",
  ]],
  ["口语（周末为主）", [
    "第 1～6 个月以 AI 为主：豆包/ChatGPT 语音对话练开口（免费、不限次），跟读 shadowing，配 ELSA Speak 纠发音（AI 不纠音，必须补这一环）。",
    "第 6 个月末约一节外教试听课检验：能撑住 10 分钟对话，第 7 个月起每周 1 节外教一对一；跟不上则纯 AI 再练 1～2 个月重试。",
    "外教平台候选：italki（按次付费、老师多）、Cambly（随时连线）、Preply（可筛商务方向）、阿卡索/51Talk（价格低、菲教为主），试 2～3 位后固定一位，月支出 300～800 元。",
  ]],
  ["实战（免费）", [
    "用 AI 语音对话（如豆包、ChatGPT 语音模式）随时模拟海外客户会议，免费且不限次数；HelloTalk 或 Tandem 语言交换；把真实周报翻译成英文练手。工作中若遇到真实海外会议，就当作检验场，会后把听不懂的地方记下来反馈，再针对性调整。",
  ]],
  ["检验（年末）", [
    "TOEIC 听读考试（约 600 元/次）。2027 年下半年起逐步安排：先做模拟题自测，再报名正式考试，拿到可写进简历和谈薪材料的量化成绩。",
  ]],
];

const daily = [
  "早晨或通勤 15 分钟：背单词（App 自动安排复习，只管完成当天任务）。",
  "主任务日晚上 15 分钟：精听、跟读或当周其他任务。",
  "每天 15 分钟单词；周一、三、五、六、日另加 15 分钟主任务。第 7 个月起周末其中一天上 1 节外教一对一。",
];

const quarterly = [
  "词汇量：用扇贝自带测试每季度测一次，阅读和听力两个数字都记（固定同一个测试才好对比），目标第 1 年末阅读 5000+、听力 4500+。",
  "听懂比例：同一段 3 分钟常速材料，每季度重听一次，估计听懂几成。",
  "外教课节数：第 7 个月起累计，第 1 年末目标 25 节以上。",
  "翻译软件依赖度：AI 模拟或真实会议中需要开翻译的时间占比，目标从 100% 降到 30% 以下。",
];

const currentSituation = [
  "当前水平：约三级到四级。基线（2026/12 扇贝）：阅读 3710、听力 3203，听力弱约 500；每季度复测。",
  "核心卡点：听不懂常速——不是词汇问题，而是连读弱读不熟＋习惯脑内翻译。12/19 实测：3 分钟常速听懂约 60%。对策：第 1 周起逐句精听＋关键词复述，每周记「暂停回放次数」。",
  "当前方式：依赖实时翻译软件，能完成简单交流。",
  "节奏：前 3 个月精听跟读 → 第 4 个月会议场景 → 第 7 个月外教一对一 → 第 10 个月脱离翻译软件。",
];

export default function EnglishPlan() {
  const theme = useHostTheme();
  const [tab, setTab] = useState(0);
  const [idx, setIdx] = useCanvasState("week", 0);
  const [done, setDone] = useCanvasState<Record<string, boolean>>("done", {});
  const [notes, setNotes] = useCanvasState<Record<string, string>>("notes", {});
  const [syncCode, setSyncCode] = useCanvasState<string>("syncCode", "");
  const [localUpdated, setLocalUpdated] = useCanvasState<number>("updatedAt", 0);
  const [syncStatus, setSyncStatus] = useState("");
  const [codeInput, setCodeInput] = useState("");
  const hydrated = useRef(false);
  const pushTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const w = idx < 0 ? prepWeek : weeks[idx];
  const go = (n: number) => { setIdx(n); setTab(0); };
  const line = `1px solid ${theme.stroke.tertiary}`;
  const isBuffer = w.todos.length === 0;
  const completed = w.todos.filter((_, i) => done[`${idx}-${i}`]).length;
  const weekDays = ["周一", "周二", "周三", "周四", "周五", "周六", "周日"];
  // 新增任务追加在数据末尾以保护旧勾选编号，显示时仍按星期排序
  const displayedTodos = w.todos.map((text, index) => ({ text, index })).sort((a, b) => {
    const rank = (text: string) => {
      const i = weekDays.findIndex(day => text.startsWith(day));
      return i < 0 ? 99 : i;
    };
    return rank(a.text) - rank(b.text) || a.index - b.index;
  });
  const quarterOf = (i: number) => Math.floor(i / 13);
  const advice = getAdvice(idx, weeks, done, notes);

  // 开启/更换同步码后：拉取云端记录，云端较新则覆盖本机
  useEffect(() => {
    hydrated.current = false;
    if (!syncReady || !syncCode) { hydrated.current = true; return; }
    setSyncStatus("同步中…");
    pullState(syncCode).then(cloud => {
      if (cloud && cloud.updated_at > localUpdated) {
        setDone(cloud.state.done || {});
        setNotes(cloud.state.notes || {});
        if (typeof cloud.state.week === "number") setIdx(cloud.state.week);
        setLocalUpdated(cloud.updated_at);
      } else if (!cloud) {
        // 云端还没有这个同步码的数据：立即把本机已有记录上传
        const t = Date.now();
        setLocalUpdated(t);
        pushState(syncCode, { done, notes, week: idx }, t).catch(() => {});
      }
      setSyncStatus("已同步");
      hydrated.current = true;
    }).catch(() => {
      setSyncStatus("同步失败，记录已保存在本机");
      hydrated.current = true;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [syncCode]);

  // 勾选/笔记/周进度变化后：防抖推送到云端
  useEffect(() => {
    if (!syncReady || !syncCode || !hydrated.current) return;
    const t = Date.now();
    setLocalUpdated(t);
    if (pushTimer.current) clearTimeout(pushTimer.current);
    pushTimer.current = setTimeout(() => {
      setSyncStatus("同步中…");
      pushState(syncCode, { done, notes, week: idx }, t)
        .then(() => setSyncStatus("已同步 " + new Date().toTimeString().slice(0, 5)))
        .catch(() => setSyncStatus("同步失败，记录已保存在本机"));
    }, 800);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done, notes, idx]);

  return <Stack gap={18} style={{ maxWidth: 880, margin: "0 auto", padding: "16px 12px 32px", lineHeight: 1.65 }}>
    <Stack gap={5}>
      <Text size="small" tone="secondary">软件项目经理兼技术经理 · 用英语听说能力打造差异化优势</Text>
      <H1>英语三年规划 · 第一年 52 周执行</H1>
      <Text tone="secondary">每天 15 分钟单词；周一、三、五、六、日另加 15 分钟主任务。第 7 个月起周末加一节外教课。累了就停，周末不补课。</Text>
    </Stack>
    <Row wrap gap={6}>{labels.map((l, i) => <Pill key={l} active={tab === i} onClick={() => setTab(i)}>{l}</Pill>)}</Row>

    {syncReady && <Row wrap gap={8} style={{ alignItems: "center" }}>
      {!syncCode ? <>
        <input
          value={codeInput}
          onChange={e => setCodeInput(e.target.value)}
          placeholder="输入同步码，多设备共享记录"
          style={{ fontSize: 13, padding: "6px 10px", border: `1px solid ${theme.stroke.tertiary}`, borderRadius: 6, flex: "1 1 200px" }}
        />
        <Button disabled={!codeInput.trim()} onClick={() => setSyncCode(codeInput.trim().toUpperCase())}>开启同步</Button>
        <Button variant="ghost" onClick={() => setSyncCode(newSyncCode())}>生成新同步码</Button>
      </> : <Text size="small" tone="secondary">同步码 {syncCode} · {syncStatus || "已开启"}。其他设备输入同一同步码即可共享记录；同步码即密码，请勿外传。</Text>}
    </Row>}

    {tab === 0 && <>
      <Row wrap gap={8}>
        <Button disabled={idx === -1} onClick={() => go(idx - 1)}>上周</Button>
        <Select value={String(idx)} options={[{ value: "-1", label: prepWeek.title }, ...weeks.map((x, i) => ({ value: String(i), label: x.title }))]} onChange={v => go(Number(v))} />
        <Button disabled={idx === weeks.length - 1} onClick={() => go(idx + 1)}>下周</Button>
      </Row>
      <Stack gap={4}>
        <Text size="small" style={{ color: theme.text.link }}>{idx < 0 ? "准备阶段 · 起步动作" : `第 ${quarterOf(idx) + 1} 季度`}</Text>
        <H2>{w.title}</H2>
        {!isBuffer && idx >= 0 && <Text tone="secondary">每天单词 15 分钟；主任务日再加 15 分钟。已完成 {completed} / {w.todos.length}</Text>}
        {!isBuffer && idx < 0 && <Text tone="secondary">起步动作共 {w.todos.length} 项，已完成 {completed} 项。完成后 12/21 直接进入第 1 周节奏。</Text>}
      </Stack>
      {advice.length > 0 && <Card><CardBody><Stack gap={4}>
        {advice.map((a, i) => <Text key={i} size="small">📌 {a}</Text>)}
      </Stack></CardBody></Card>}
      {isBuffer ?
        <Card><CardBody><Stack gap={6}>
          {w.notes.map((n, i) => <Text key={i}>{n}</Text>)}
        </Stack></CardBody></Card>        : <Stack gap={0}>{displayedTodos.map(({ text, index }) => {
          const id = `${idx}-${index}`;
          return <Stack key={id} gap={0} style={{ padding: "8px 0", borderTop: line }}>
            <Checkbox checked={!!done[id]} onChange={v => setDone(x => ({ ...x, [id]: v }))} label={<span style={{ color: done[id] ? theme.text.secondary : theme.text.primary }}>{text}</span>} />
          </Stack>;
        })}</Stack>}
      {w.notes.length > 0 && !isBuffer && <Stack gap={4}>{w.notes.map((n, i) => <Text key={i} tone="secondary" size="small">{n}</Text>)}</Stack>}
      <Card>
        <CardHeader>{w.record || "✎ 本周记录"}</CardHeader>
        <CardBody><Stack gap={8}>
          <TextArea rows={3} value={notes[idx] || ""} onChange={v => setNotes(x => ({ ...x, [idx]: v }))} placeholder="词汇量 / 听懂比例 / 回放次数 / 上课节数 / 实战。只记数字和一句感受即可。" />
          <Text size="small" tone="secondary">记录在浏览器本地保存，全年记录在「52 周计划」页底部汇总。</Text>
        </Stack></CardBody>
      </Card>
      <Text size="small" tone="secondary">语言学习拼的是不断线，不是单日强度。整周超负荷时允许只做单词、甚至零任务。</Text>
    </>}

    {tab === 1 && <>
      <H2>第一年 · 52 周执行计划</H2>
      <Text tone="secondary">2026/12/21 起正式执行。每天 15 分钟单词，每周 5 天主任务；每 13 周一个季度，季度末留白只保持单词不断线。</Text>
      <Stack gap={4}>
        <Text weight="semibold" style={{ color: theme.text.link }}>准备阶段 · 12/18 – 12/20</Text>
        <Row wrap justify="space-between">
          <H3>{prepWeek.title}</H3>
          <Button onClick={() => go(-1)}>打开</Button>
        </Row>
        {prepWeek.notes.map((n, j) => <Text key={j} tone="secondary" size="small">{n}</Text>)}
      </Stack>
      <Divider />
      {weeks.map((x, i) => <Stack key={i} gap={4}>
        {i % 13 === 0 && <>
          {i > 0 && <Divider />}
          <Text weight="semibold" style={{ color: theme.text.link }}>{["第一季度 · 精听跟读打基础", "第二季度 · 转向会议场景", "第三季度 · 外教一对一上场", "第四季度 · 脱离翻译软件实战"][i / 13]}</Text>
        </>}
        <Row wrap justify="space-between">
          <H3>{x.title}</H3>
          <Button onClick={() => go(i)}>打开这周</Button>
        </Row>
        {x.notes.map((n, j) => <Text key={j} tone="secondary" size="small">{n}</Text>)}
      </Stack>)}
      {Object.values(notes).some(v => v.trim()) && <Stack gap={9}>
        <Divider />
        <H2>我的年度记录</H2>
        {weeks.map((x, i) => notes[i]?.trim() ? <Stack gap={3} key={i}>
          <Row><Button variant="ghost" onClick={() => go(i)}>{x.title}</Button></Row>
          <Text style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{notes[i]}</Text>
        </Stack> : null)}
      </Stack>}
    </>}

    {tab === 2 && <>
      <H2>三年路线</H2>
      <Text>目标定位：大项目丰富经验 + 多项目执行能力 + 顺畅的海外项目沟通，三者叠加成为公司里稀缺的能力组合，作为薪资提升或转换赛道的最直接通道。</Text>
      {roadmap.map(([y, title, body]) => <Grid key={y} columns="66px minmax(0,1fr)" gap={10} style={{ paddingTop: 12, borderTop: line }}>
        <Text style={{ color: theme.text.link }} weight="medium">{y}</Text>
        <Stack gap={4}><H3>{title}</H3><Text>{body}</Text></Stack>
      </Grid>)}
      <Text tone="secondary">三年累计意愿：把英语从「借助工具能应付」提升到「独立负责海外项目沟通」，并以此作为谈薪或转赛道的筹码。这是努力方向，不是承诺。</Text>
      <Divider />
      <H3>现状与卡点</H3>
      {currentSituation.map((s, i) => <Text key={i}>· {s}</Text>)}
      <Divider />
      <H3>每季度自查四个数字</H3>
      {quarterly.map((q, i) => <Text key={i}>· {q}</Text>)}
      <Text tone="secondary">连续两个季度数字没有变化时，先调整方法（换材料、换老师、加频次），不要先怀疑自己不擅长。</Text>
    </>}

    {tab === 3 && <>
      <H2>学习通道</H2>
      {channels.map(([title, items]) => <Stack key={title} gap={5}>
        <Divider />
        <H3>{title}</H3>
        {items.map((t, i) => <Text key={i}>{t}</Text>)}
      </Stack>)}
      <Divider />
      <H3>每天时间怎么花</H3>
      {daily.map((d, i) => <Text key={i}>· {d}</Text>)}
    </>}

    {tab === 4 && <>
      <H2>会议英语救场句</H2>
      <Text tone="secondary">先练熟这 8 组，覆盖开会 80% 的应急场景。没听懂时不要慌，用澄清句和争取时间句兜底。</Text>
      {phrases.map(([title, body]) => <Stack key={title} gap={6}>
        <Divider />
        <H3>{title}</H3>
        <Text>{body}</Text>
      </Stack>)}
      <Text tone="secondary">每天 15 分钟单词，主任务日再加 15 分钟。其他的事情，慢慢来。</Text>
    </>}
  </Stack>;
}
