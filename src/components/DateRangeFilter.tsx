"use client";

import { CalendarDays } from "lucide-react";

type DateRangeFilterProps = {
  startDate: string;
  endDate: string;
  onStartDateChange: (value: string) => void;
  onEndDateChange: (value: string) => void;
};

export function DateRangeFilter({
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
}: DateRangeFilterProps) {
  return (
    <div className="flex flex-wrap items-end gap-3">
      <div className="flex items-center gap-2 pb-2 text-sm font-medium text-muted">
        <CalendarDays size={17} aria-hidden="true" />
        <span>Date range</span>
      </div>
      <label className="grid gap-1 text-xs font-medium text-muted">
        From
        <input
          aria-label="Start date"
          className="input-control"
          type="date"
          value={startDate}
          onChange={(event) => onStartDateChange(event.target.value)}
        />
      </label>
      <label className="grid gap-1 text-xs font-medium text-muted">
        To
        <input
          aria-label="End date"
          className="input-control"
          type="date"
          value={endDate}
          onChange={(event) => onEndDateChange(event.target.value)}
        />
      </label>
    </div>
  );
}
