"use client";

import { useState, useSyncExternalStore } from "react";
import type { SearchResult } from "@/lib/queries";
import styles from "@/components/ui/fields.module.css";
import { FilterScrollArea } from "@/components/FilterScrollArea";

const subscribe = () => () => {};

export function CompanyOptions({ options, selected }: { options: SearchResult["facets"]["company"]; selected: string[] }) {
  const [query, setQuery] = useState("");
  const enhanced = useSyncExternalStore(subscribe, () => true, () => false);
  const needle = query.toLocaleLowerCase();
  return <>
    {enhanced && options.length > 6 && <input type="search" aria-label="Find a company" placeholder="Find a company" value={query} onChange={(event) => setQuery(event.target.value)} className="mt-3 w-full rounded-lg border border-line bg-raised px-3 py-2 text-sm text-ink placeholder:text-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink" />}
    <div className={enhanced && options.length > 6 ? "mt-2" : "mt-3"}><FilterScrollArea label="Company options"><ul className="space-y-1">{options.map(({ value, label, count }) => <li key={value} hidden={!`${label} ${value}`.toLocaleLowerCase().includes(needle)}>
      <label className="flex cursor-pointer items-center gap-3 rounded-md py-1 text-sm text-ink-2 hover:text-ink">
        <input type="checkbox" name="company" value={value} defaultChecked={selected.includes(value)} className={styles.checkbox} />
        <span className="min-w-0 flex-1 truncate">{label}</span>
        <span className={`min-w-7 rounded-md px-1.5 text-center text-xs leading-5 tabular-nums ${selected.includes(value) ? "bg-raised font-medium text-ink-2" : "bg-chip text-muted"}`}>{count}</span>
      </label>
    </li>)}</ul></FilterScrollArea></div>
  </>;
}
