"use client";
import {
  ResponsiveContainer,
  ComposedChart,
  CartesianGrid,
  Bar,
  Line,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Table } from "@pyahu/react/server";

export type ChartPoint = { label: string; value: number };
export function TrendChart({
  data,
  label,
  category,
  series,
  tableLabel,
  emptyLabel,
  variant = "line",
  formatValue = String,
}: {
  data: readonly ChartPoint[];
  label: string;
  category: string;
  series: string;
  tableLabel: string;
  emptyLabel: string;
  variant?: "line" | "bar";
  formatValue?: (value: number) => string;
}) {
  if (!data.length) return <p role="status">{emptyLabel}</p>;
  return (
    <figure className="py-trend" aria-label={label}>
      <div className="py-trend-plot">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={data}
            title={label}
            aria-label={label}
            accessibilityLayer
            margin={{ top: 12, right: 16, left: 0, bottom: 0 }}
          >
            <CartesianGrid
              vertical={false}
              stroke="var(--py-line)"
              strokeDasharray="4 4"
            />
            <XAxis
              dataKey="label"
              axisLine={false}
              tickLine={false}
              stroke="var(--py-muted)"
              tickMargin={10}
              minTickGap={12}
            />
            <YAxis
              width="auto"
              axisLine={false}
              tickLine={false}
              stroke="var(--py-muted)"
              tickMargin={10}
              tickFormatter={formatValue}
            />
            <Tooltip
              isAnimationActive={false}
              cursor={{ stroke: "var(--py-outline)", fill: "var(--py-tint)" }}
              formatter={(value) => formatValue(Number(value))}
              contentStyle={{
                background: "var(--py-panel)",
                border: "1px solid var(--py-outline)",
                borderRadius: "var(--py-corner)",
                color: "var(--py-text)",
              }}
              itemStyle={{ color: "var(--py-highlight)" }}
            />
            {variant === "bar" ? (
              <Bar
                dataKey="value"
                name={series}
                fill="var(--py-indicator)"
                radius={[4, 4, 0, 0]}
                maxBarSize={52}
                isAnimationActive={false}
              />
            ) : (
              <Line
                dataKey="value"
                name={series}
                stroke="var(--py-indicator)"
                strokeWidth={2.5}
                dot={{ fill: "var(--py-panel)", r: 3.5, strokeWidth: 2 }}
                type="linear"
                isAnimationActive={false}
              />
            )}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
      <details className="py-disclosure">
        <summary>{tableLabel}</summary>
        <Table caption={label}>
          <thead>
            <tr>
              <th scope="col">{category}</th>
              <th scope="col">{series}</th>
            </tr>
          </thead>
          <tbody>
            {data.map(({ label, value }, index) => (
              <tr key={index}>
                <th scope="row">{label}</th>
                <td>{formatValue(value)}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      </details>
    </figure>
  );
}
