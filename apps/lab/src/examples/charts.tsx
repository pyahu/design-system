import { useState } from "react";
import { Button } from "@pyahu/react";
import { TrendChart } from "@pyahu/react/charts";
import { ChartColumn, ChartLine } from "lucide-react";
const points = [18, 32, 28, 47, 38, 51, 60, 44, 55, 72, 48, 66, 79, 91].map(
  (value, index) => ({ value, label: "May " + (index + 1) }),
);
export default function Charts() {
  const [variant, setVariant] = useState<"line" | "bar">("line");
  return (
    <>
      <div className="example-controls">
        <div>
          <h2>Daily builds</h2>
          <p>May 1–14 · Sample data</p>
        </div>
        <div role="group" aria-label="Chart type" className="example-buttons">
          <Button
            variant="secondary"
            aria-pressed={variant === "line"}
            onClick={() => setVariant("line")}
          >
            <ChartLine /> Line
          </Button>
          <Button
            variant="secondary"
            aria-pressed={variant === "bar"}
            onClick={() => setVariant("bar")}
          >
            <ChartColumn /> Bars
          </Button>
        </div>
      </div>
      <TrendChart
        label="Builds completed per day"
        series="Builds"
        category="Date"
        data={points}
        variant={variant}
        tableLabel="View data table"
        emptyLabel="No builds recorded."
      />
    </>
  );
}
