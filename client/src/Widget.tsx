import { useQuery } from "@tanstack/react-query";
import { api } from "./api";
import { widgetId, widgetSize } from "./spaceTarget";

export function Widget() {
  const leadsQuery = useQuery({
    queryKey: ["leads"],
    queryFn: () => api.listLeads({}),
  });

  const leads = leadsQuery.data?.leads ?? [];
  const needs = leads.filter((l) => l.status === "new");
  const hot = needs.filter((l) => l.heat === "HOT");
  const waiting = leads.filter((l) => l.status === "waiting").length;
  const large = widgetSize === "large";

  return (
    <div
      className="flex h-screen w-screen flex-col justify-center bg-[var(--bg)] p-4 text-[var(--text)]"
      data-widget={widgetId ?? "default"}
      data-widget-size={widgetSize ?? "small"}
    >
      {leadsQuery.isPending ? (
        <p className="text-center text-sm text-[var(--dim)]">Loading leads…</p>
      ) : leadsQuery.error ? (
        <p className="text-center text-sm text-[var(--dim)]">Leads didn't load.</p>
      ) : (
        <>
          <p className="text-xs font-semibold uppercase tracking-widest text-[var(--dim)]">
            Needs you now
          </p>
          <p className="mt-1 text-5xl font-black tabular-nums leading-none">
            {needs.length}
          </p>
          <p className="mt-2 text-sm leading-snug text-[var(--dim)]">
            {hot.length > 0
              ? `HOT: ${hot.map((l) => l.name).join(", ")}`
              : "Nothing HOT untouched."}
            {waiting > 0 ? ` · ${waiting} waiting` : ""}
          </p>
          {large && needs.length > 0 ? (
            <ul className="mt-3 w-full space-y-1.5 overflow-hidden">
              {needs.slice(0, 4).map((l) => (
                <li key={l.id} className="w-full overflow-hidden text-sm leading-snug">
                  <span className="font-bold">{l.name}</span>
                  <span className="text-[var(--dim)]">
                    {" — "}
                    {l.want.length > 52 ? `${l.want.slice(0, 52)}…` : l.want}
                  </span>
                </li>
              ))}
            </ul>
          ) : null}
          {needs.length === 0 && leads.length > 0 ? (
            <p className="mt-1 text-sm font-semibold text-[var(--accent)]">
              Board's clear. Everything's been touched.
            </p>
          ) : null}
        </>
      )}
    </div>
  );
}
