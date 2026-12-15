"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query-keys";
import { auditService } from "@/services/audit.service";
import type { AuditFilters } from "@/types/api/audit";

export function useAuditList(filters: AuditFilters) {
  return useQuery({
    queryKey: queryKeys.audit.list(filters),
    queryFn: () => auditService.list(filters),
    // Changing the page or a filter keeps the rows on screen until the next ones arrive.
    placeholderData: keepPreviousData,
  });
}

export function useAuditSummary(from: string, to: string) {
  return useQuery({
    queryKey: queryKeys.audit.summary(from, to),
    queryFn: () => auditService.getSummary(from, to),
    placeholderData: keepPreviousData,
  });
}

/** Read when the history is opened, and always fresh: it has to include what was just done. */
export function useAuditTimeline(entity: string, id: string, enabled: boolean) {
  return useQuery({
    queryKey: queryKeys.audit.timeline(entity, id),
    queryFn: () => auditService.getTimeline(entity, id),
    enabled,
    staleTime: 0,
  });
}
