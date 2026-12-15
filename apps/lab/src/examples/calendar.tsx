import { useState } from "react";
import { Button } from "@pyahu/react";
import { Calendar, type DateRange } from "@pyahu/react/calendar";
const date = new Intl.DateTimeFormat("en", { dateStyle: "medium" });
export default function CalendarDemo() {
  const [range, setRange] = useState<DateRange>();
  return (
    <>
      <div>
        <h2>Reporting period</h2>
        <p>Select the first and last day to include in a report.</p>
      </div>
      <div className="calendar-example">
        <Calendar
          mode="range"
          min={1}
          selected={range}
          onSelect={setRange}
          weekStartsOn={1}
          aria-label="Reporting dates"
        />
        <div className="period">
          <div role="status">
            <p>From</p>
            <strong>
              {range?.from ? date.format(range.from) : "Choose a start date"}
            </strong>
            <p>Through</p>
            <strong>
              {range?.to ? date.format(range.to) : "Choose an end date"}
            </strong>
          </div>
          <Button
            variant="secondary"
            disabled={!range?.from}
            onClick={() => setRange(undefined)}
          >
            Clear dates
          </Button>
        </div>
      </div>
    </>
  );
}
