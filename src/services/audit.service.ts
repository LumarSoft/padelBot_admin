import { apiClient } from "@/lib/api/client";
import type { AuditFilters, AuditPage, AuditSummary, AuditTimeline } from "@/types/api/audit";

function queryOf(filters: AuditFilters): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value !== undefined && value !== "") params.set(key, String(value));
  }
  const qs = params.toString();
  return qs ? `?${qs}` : "";
}

export const auditService = {
  list(filters: AuditFilters): Promise<AuditPage> {
    return apiClient.get<AuditPage>(`/api/audit${queryOf(filters)}`);
  },
  getTimeline(entity: string, id: string): Promise<AuditTimeline> {
    return apiClient.get<AuditTimeline>(`/api/audit/timeline/${entity}/${encodeURIComponent(id)}`);
  },
  getSummary(from: string, to: string): Promise<AuditSummary> {
    return apiClient.get<AuditSummary>(`/api/audit/summary${queryOf({ from, to })}`);
  },
};
