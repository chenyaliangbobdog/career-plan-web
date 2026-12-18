// 替代 cursor/canvas 的本地组件库：相同的 API，用普通 HTML + React 实现
import React, { CSSProperties, ReactNode } from "react";

export { useState } from "react";

const theme = {
  text: { primary: "#1f2329", secondary: "#646a73", link: "#3370ff" },
  stroke: { tertiary: "#dee0e3" },
};
export function useHostTheme() {
  return theme;
}

// 与 useCanvasState 相同的行为：状态自动持久化（存到浏览器 localStorage）
export function useCanvasState<T>(
  key: string,
  initial: T
): [T, (v: T | ((x: T) => T)) => void] {
  const [state, setState] = React.useState<T>(() => {
    try {
      const s = localStorage.getItem("career-plan:" + key);
      return s != null ? (JSON.parse(s) as T) : initial;
    } catch {
      return initial;
    }
  });
  const set = (v: T | ((x: T) => T)) =>
    setState((prev) => {
      const next = typeof v === "function" ? (v as (x: T) => T)(prev) : v;
      try {
        localStorage.setItem("career-plan:" + key, JSON.stringify(next));
      } catch {
        /* 存储满或隐私模式时静默失败 */
      }
      return next;
    });
  return [state, set];
}

type BaseProps = { children?: ReactNode; style?: CSSProperties };

export function Stack({ gap = 8, style, children }: BaseProps & { gap?: number }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap, ...style }}>{children}</div>
  );
}

export function Row({
  gap = 8,
  wrap,
  justify,
  style,
  children,
}: BaseProps & { gap?: number; wrap?: boolean; justify?: string }) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "row",
        alignItems: "center",
        gap,
        flexWrap: wrap ? "wrap" : "nowrap",
        justifyContent: justify,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

export function Grid({
  columns,
  gap = 8,
  style,
  children,
}: BaseProps & { columns: string; gap?: number }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: columns, gap, ...style }}>{children}</div>
  );
}

export function Text({
  size,
  tone,
  weight,
  style,
  children,
}: BaseProps & { size?: string; tone?: string; weight?: string }) {
  return (
    <div
      style={{
        fontSize: size === "small" ? 13 : 15,
        color: tone === "secondary" ? theme.text.secondary : theme.text.primary,
        fontWeight: weight === "semibold" ? 600 : weight === "medium" ? 500 : 400,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

export function H1({ children }: BaseProps) {
  return <h1 style={{ fontSize: 24, fontWeight: 700, margin: 0, lineHeight: 1.4 }}>{children}</h1>;
}
export function H2({ children }: BaseProps) {
  return <h2 style={{ fontSize: 19, fontWeight: 600, margin: 0, lineHeight: 1.4 }}>{children}</h2>;
}
export function H3({ children }: BaseProps) {
  return <h3 style={{ fontSize: 16, fontWeight: 600, margin: 0, lineHeight: 1.4 }}>{children}</h3>;
}

export function Pill({
  active,
  onClick,
  children,
}: BaseProps & { active?: boolean; onClick?: () => void }) {
  return (
    <button
      onClick={onClick}
      style={{
        border: `1px solid ${active ? theme.text.link : theme.stroke.tertiary}`,
        background: active ? theme.text.link : "#fff",
        color: active ? "#fff" : theme.text.primary,
        borderRadius: 999,
        padding: "5px 12px",
        fontSize: 13,
        cursor: "pointer",
        lineHeight: 1.5,
      }}
    >
      {children}
    </button>
  );
}

export function Button({
  disabled,
  variant,
  onClick,
  children,
}: BaseProps & { disabled?: boolean; variant?: string; onClick?: () => void }) {
  const ghost = variant === "ghost";
  return (
    <button
      disabled={disabled}
      onClick={onClick}
      style={{
        border: ghost ? "none" : `1px solid ${theme.stroke.tertiary}`,
        background: ghost ? "transparent" : "#fff",
        color: disabled ? "#bbb" : ghost ? theme.text.link : theme.text.primary,
        borderRadius: 8,
        padding: "6px 14px",
        fontSize: 14,
        cursor: disabled ? "default" : "pointer",
      }}
    >
      {children}
    </button>
  );
}

export function Select({
  value,
  options,
  onChange,
}: {
  value: string;
  options: { value: string; label: string }[];
  onChange: (v: string) => void;
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      style={{
        flex: "1 1 auto",
        minWidth: 0,
        padding: "6px 8px",
        fontSize: 14,
        borderRadius: 8,
        border: `1px solid ${theme.stroke.tertiary}`,
        background: "#fff",
        color: theme.text.primary,
      }}
    >
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

export function Checkbox({
  checked,
  onChange,
  label,
}: {
  checked?: boolean;
  onChange?: (v: boolean) => void;
  label?: ReactNode;
}) {
  return (
    <label
      style={{
        display: "flex",
        alignItems: "flex-start",
        gap: 8,
        cursor: "pointer",
        fontSize: 15,
        lineHeight: 1.65,
      }}
    >
      <input
        type="checkbox"
        checked={!!checked}
        onChange={(e) => onChange?.(e.target.checked)}
        style={{ marginTop: 5, width: 16, height: 16, accentColor: theme.text.link, flexShrink: 0 }}
      />
      <span>{label}</span>
    </label>
  );
}

export function TextArea({
  rows = 3,
  value,
  onChange,
  placeholder,
}: {
  rows?: number;
  value?: string;
  onChange?: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <textarea
      rows={rows}
      value={value}
      placeholder={placeholder}
      onChange={(e) => onChange?.(e.target.value)}
      style={{
        width: "100%",
        boxSizing: "border-box",
        padding: "8px 10px",
        fontSize: 14,
        lineHeight: 1.6,
        borderRadius: 8,
        border: `1px solid ${theme.stroke.tertiary}`,
        resize: "vertical",
        fontFamily: "inherit",
      }}
    />
  );
}

export function Card({ children }: BaseProps) {
  return (
    <div
      style={{
        border: `1px solid ${theme.stroke.tertiary}`,
        borderRadius: 12,
        background: "#fff",
        overflow: "hidden",
      }}
    >
      {children}
    </div>
  );
}
export function CardHeader({ children }: BaseProps) {
  return (
    <div
      style={{
        padding: "10px 14px",
        fontWeight: 600,
        fontSize: 14,
        borderBottom: `1px solid ${theme.stroke.tertiary}`,
        background: "#fafbfc",
      }}
    >
      {children}
    </div>
  );
}
export function CardBody({ children }: BaseProps) {
  return <div style={{ padding: 14 }}>{children}</div>;
}

export function Divider() {
  return <hr style={{ border: "none", borderTop: `1px solid ${theme.stroke.tertiary}`, margin: "4px 0" }} />;
}
