export interface DateRange {
  from: string; // YYYY-MM-DD
  to: string;   // YYYY-MM-DD
}

/** The local day: `toISOString` would jump to tomorrow from 21:00 in Argentina. */
function toDateKey(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** The last N days, today included. */
export function lastDays(n: number): DateRange {
  const to = new Date();
  const from = new Date(to.getFullYear(), to.getMonth(), to.getDate() - (n - 1));
  return { from: toDateKey(from), to: toDateKey(to) };
}

/** Last N months as { label, from, to } objects. */
export function lastMonths(n: number) {
  const result: { label: string; from: string; to: string; key: string }[] = [];
  const now = new Date();
  for (let i = 0; i < n; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const from = toDateKey(d);
    const lastDay = new Date(d.getFullYear(), d.getMonth() + 1, 0);
    const to = toDateKey(lastDay);
    const label = d.toLocaleDateString("es-AR", { month: "long", year: "numeric" });
    result.push({ label: label.charAt(0).toUpperCase() + label.slice(1), from, to, key: from.slice(0, 7) });
  }
  return result;
}

export function formatShortDate(dateKey: string): string {
  const [, m, d] = dateKey.split("-");
  return `${d}/${m}`;
}
