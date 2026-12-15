import { Suspense } from "react";
import { redirect } from "next/navigation";
import { requireSession } from "@/lib/session";
import { PageHeader } from "@/components/ui/page-header";
import { AuditScreen } from "@/features/auditoria/components/audit-screen";

export default async function AuditoriaPage() {
  const session = await requireSession();
  // The API refuses it to the staff on every request; this only spares them an empty screen.
  if (session.role !== "owner") redirect("/panel");

  return (
    <div className="stagger-children flex flex-col gap-8">
      <PageHeader
        title="Auditoría"
        description="Quién hizo cada cambio, cuándo, desde dónde y qué valor había antes. Solo lo ve el dueño."
      />
      <Suspense>
        <AuditScreen />
      </Suspense>
    </div>
  );
}
