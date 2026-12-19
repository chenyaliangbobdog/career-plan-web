import type { WeekData } from "./data";

// 根据勾选完成率和复盘记录，给出下一步调整建议（规则来自规划文档的理念）
export function getAdvice(
  idx: number,
  weeks: WeekData[],
  done: Record<string, boolean>,
  notes: Record<string, string>
): string[] {
  const out: string[] = [];
  if (idx < 0) return out;

  const rate = (i: number): number | null => {
    const w = weeks[i];
    if (!w || w.todos.length === 0) return null;
    const c = w.todos.filter((_, j) => done[`${i}-${j}`]).length;
    return c / w.todos.length;
  };

  const title = weeks[idx]?.title || "";
  if (/复盘|留白/.test(title) && !(notes[idx] || "").trim()) {
    out.push("本周是复盘/留白周：记得填「词汇量 + 听懂比例 + 回放次数」，再根据记录生成下一季度计划。");
  }

  const p1 = rate(idx - 1);
  const p2 = rate(idx - 2);

  if (p1 !== null && p2 !== null && p1 < 0.3 && p2 < 0.3) {
    out.push("连续两周完成率偏低：先调整学习时段（把 30 分钟绑在通勤或午饭后），仍困难就把精听材料降回上一档难度。先调方法，不要怀疑自己。");
  } else if (p1 !== null && p1 < 0.5) {
    out.push("上周完成率不足一半：本周守住底线即可——每天 15 分钟单词不断线，主任务量力而行，不需要周末补课。");
  }

  if (p1 === 1 && p2 === 1) {
    out.push("连续两周全部完成，节奏很好：可以提前学后面的内容，或把常听栏目调到 1.25 倍速给自己加点挑战。");
  }

  return out;
}
