import { ArrowRight } from "lucide-react";
import { deviceOf, readableChanges, readableState, sourceLabel } from "@/features/auditoria/lib/labels";
import type { AuditEntry } from "@/types/api/audit";

/** What changed in one entry (original → new), or the full state of an alta or a baja. */
export function EntryDetail({ entry }: { entry: AuditEntry }) {
  const changes = readableChanges(entry.changes);
  const state = readableState(entry.action === "DELETE" ? entry.before : entry.after);

  if (changes.length > 0) {
    return (
      <table className="w-full text-xs">
        <thead className="text-muted-foreground">
          <tr>
            <th scope="col" className="py-1 pr-3 text-left font-medium">Dato</th>
            <th scope="col" className="py-1 pr-3 text-left font-medium">Valor original</th>
            <th scope="col" className="py-1 text-left font-medium">Valor nuevo</th>
          </tr>
        </thead>
        <tbody>
          {changes.map((change) => (
            <tr key={change.field} className="border-border/50 border-t align-top">
              <th scope="row" className="text-muted-foreground py-1.5 pr-3 text-left font-normal">
                {change.label}
              </th>
              <td className="py-1.5 pr-3 break-words">{change.from}</td>
              <td className="py-1.5 font-medium break-words">
                <ArrowRight className="text-muted-foreground mr-1 inline size-3" aria-hidden />
                {change.to}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  }

  if (state.length > 0 && (entry.action === "CREATE" || entry.action === "DELETE")) {
    return (
      <div>
        <p className="text-muted-foreground mb-1.5 text-xs font-medium">
          {entry.action === "CREATE" ? "Estado original" : "Estado al darse de baja"}
        </p>
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-xs">
          {state.map((item) => (
            <div key={item.field} className="contents">
              <dt className="text-muted-foreground">{item.label}</dt>
              <dd className="font-medium break-words">{item.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    );
  }

  return <p className="text-muted-foreground text-xs">Este movimiento no cambia ningún dato.</p>;
}

/** "Panel web · Chrome en Mac" */
export function entryOrigin(entry: AuditEntry): string {
  return [sourceLabel(entry.source), deviceOf(entry)].filter(Boolean).join(" · ");
}
