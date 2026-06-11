"use client";

import { useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
} from "recharts";

export interface ChartPoint {
  date: string; // YYYY-MM-DD
  fav: number;
  gp: number;
  imp: number;
  hyoka: number;
  wu: number | null;
}

const METRICS = [
  { key: "fav", label: "ブックマーク" },
  { key: "gp", label: "総合ポイント" },
  { key: "imp", label: "感想数" },
  { key: "hyoka", label: "評価者数" },
  { key: "wu", label: "週間UU" },
] as const;

type MetricKey = (typeof METRICS)[number]["key"];

export default function TrendChart({
  data,
  updateDates,
}: {
  data: ChartPoint[];
  /** 新話投稿のあった日（F4: グラフ上に縦線表示） */
  updateDates?: string[];
}) {
  const [metric, setMetric] = useState<MetricKey>("fav");

  if (data.length < 2) {
    return (
      <p className="notice">
        グラフは2日分以上のデータが貯まると表示されます。明日また見に来てください。
      </p>
    );
  }

  return (
    <div>
      <div className="metric-tabs">
        {METRICS.map((m) => (
          <button
            key={m.key}
            type="button"
            className={metric === m.key ? "active" : ""}
            onClick={() => setMetric(m.key)}
          >
            {m.label}
          </button>
        ))}
      </div>
      <ResponsiveContainer width="100%" height={260}>
        <LineChart data={data} margin={{ top: 8, right: 16, bottom: 0, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e3e6ec" />
          <XAxis dataKey="date" tick={{ fontSize: 11 }} tickFormatter={(d: string) => d.slice(5)} />
          <YAxis tick={{ fontSize: 11 }} domain={["auto", "auto"]} allowDecimals={false} />
          <Tooltip />
          {(updateDates ?? []).map((d) => (
            <ReferenceLine
              key={d}
              x={d}
              stroke="#d04545"
              strokeDasharray="4 2"
              label={{ value: "更新", fontSize: 10, fill: "#d04545", position: "top" }}
            />
          ))}
          <Line
            type="monotone"
            dataKey={metric}
            stroke="#3b6ef5"
            strokeWidth={2}
            dot={{ r: 2.5 }}
            connectNulls
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
