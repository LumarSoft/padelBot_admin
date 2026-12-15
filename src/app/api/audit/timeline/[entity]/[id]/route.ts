import type { NextRequest } from "next/server";
import { proxyToApi } from "@/lib/api/proxy";

type Context = { params: Promise<{ entity: string; id: string }> };

export async function GET(_request: NextRequest, { params }: Context) {
  const { entity, id } = await params;
  return proxyToApi(`/audit/entity/${encodeURIComponent(entity)}/${encodeURIComponent(id)}`);
}
