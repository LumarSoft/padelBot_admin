"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { BarChart3, History, KeyRound } from "lucide-react";
import { Tabs, TabsIndicator, TabsList, TabsPanel, TabsTab } from "@/components/ui/tabs";
import { DateRangePicker } from "@/features/reportes/components/date-range-picker";
import { lastDays, type DateRange } from "@/features/reportes/lib/date-range";
import { AuditActivity } from "@/features/auditoria/components/audit-activity";
import { AuditReport } from "@/features/auditoria/components/audit-report";

const TABS = [
  { value: "actividad", label: "Actividad", icon: History },
  { value: "sesiones", label: "Sesiones", icon: KeyRound },
  { value: "reporte", label: "Reporte", icon: BarChart3 },
];

/** Auditoría: the trace of the bookings, the turnos fijos, the waitlist and the sessions. */
export function AuditScreen() {
  const router = useRouter();
  const requested = useSearchParams().get("tab");
  const tab = TABS.some((t) => t.value === requested) ? requested! : "actividad";
  const [range, setRange] = useState<DateRange>(() => lastDays(30));

  return (
    <Tabs
      value={tab}
      onValueChange={(value) => router.replace(`/panel/auditoria?tab=${value}`, { scroll: false })}
      className="gap-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <TabsList data-help="auditoria-solapas">
          <TabsIndicator />
          {TABS.map(({ value, label, icon: Icon }) => (
            <TabsTab key={value} value={value}>
              <Icon />
              {label}
            </TabsTab>
          ))}
        </TabsList>
        <DateRangePicker range={range} onChange={setRange} />
      </div>
      <TabsPanel value="actividad">
        <AuditActivity from={range.from} to={range.to} />
      </TabsPanel>
      <TabsPanel value="sesiones">
        <AuditActivity from={range.from} to={range.to} sessions />
      </TabsPanel>
      <TabsPanel value="reporte">
        <AuditReport from={range.from} to={range.to} />
      </TabsPanel>
    </Tabs>
  );
}
