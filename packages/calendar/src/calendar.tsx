"use client";
import {
  DayPicker,
  labelDayButton,
  type DayPickerProps,
} from "@daypicker/react";
import "@daypicker/react/style.css";
export type { DateRange, DayPickerProps } from "@daypicker/react";
export function Calendar(props: DayPickerProps) {
  return (
    <div className="py-calendar">
      <DayPicker
        {...props}
        labels={{
          // Match the visible day number when the English default uses ordinals.
          labelDayButton: (...args) =>
            labelDayButton(...args).replace(/(\d)(?:st|nd|rd|th)\b/g, "$1"),
          ...props.labels,
        }}
      />
    </div>
  );
}
