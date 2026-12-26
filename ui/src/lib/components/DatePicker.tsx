import { useState } from "react";

export interface DatePickerProps {
  value?: string;
  onValueChange: (isoDate: string) => void;
  initialYear?: number;
  initialMonth?: number;
}

const DAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

function pad(n: number) {
  return String(n).padStart(2, "0");
}

export function DatePicker({
  value,
  onValueChange,
  initialYear = 2026,
  initialMonth = 11
}: DatePickerProps) {
  const [year, setYear] = useState(initialYear);
  const [month, setMonth] = useState(initialMonth);

  const firstDayJs = new Date(year, month, 1).getDay();
  const offset = (firstDayJs + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const todayIso = new Date().toISOString().slice(0, 10);

  const prevMonth = () => {
    if (month === 0) {
      setMonth(11);
      setYear((y) => y - 1);
    } else {
      setMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (month === 11) {
      setMonth(0);
      setYear((y) => y + 1);
    } else {
      setMonth((m) => m + 1);
    }
  };

  return (
    <div className="gui-calendar" role="group" aria-label="Date picker">
      <div className="gui-calendar-head">
        <button
          type="button"
          className="gui-page-btn"
          aria-label="Previous month"
          onClick={prevMonth}
        >
          ←
        </button>
        <span>
          {MONTHS[month]} {year}
        </span>
        <button
          type="button"
          className="gui-page-btn"
          aria-label="Next month"
          onClick={nextMonth}
        >
          →
        </button>
      </div>

      <div className="gui-calendar-grid">
        {DAYS.map((d) => (
          <span key={d} className="gui-calendar-dow">
            {d}
          </span>
        ))}
        {Array.from({ length: offset }, (_, i) => (
          <span key={`empty-${i}`} />
        ))}
        {Array.from({ length: daysInMonth }, (_, idx) => {
          const day = idx + 1;
          const iso = `${year}-${pad(month + 1)}-${pad(day)}`;
          const selected = value === iso;
          const isToday = todayIso === iso;
          return (
            <button
              key={iso}
              type="button"
              aria-label={iso}
              aria-pressed={selected}
              className={`gui-calendar-day ${
                isToday ? "gui-calendar-day--today" : ""
              }`.trim()}
              onClick={() => onValueChange(iso)}
            >
              {day}
            </button>
          );
        })}
      </div>
    </div>
  );
}
