/**
 * Where the ops console goes after its login: the console page that was asked for (kept by
 * the proxy as `/ops/login?next=…`), so a link to `/ops/negocio` lands there instead of on
 * Leads. Only a path inside the console is accepted, never another site or the login itself.
 */
export function opsNextPath(next: string | null | undefined): string {
  if (!next || !/^\/ops\/[\w\-/]*$/.test(next) || next.startsWith("/ops/login"))
    return "/ops";
  return next;
}
